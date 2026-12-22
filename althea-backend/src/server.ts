import crypto from "node:crypto";
import dns from "node:dns";
import "dotenv/config";

import argon2 from "argon2";
import { z } from "zod";
import mongoose from "mongoose";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import multer from "multer";

import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Environment variables
const PORT = Number(process.env.PORT) || 5000;

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing from environment variables");
}

const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  crypto.createHash("sha256").update(process.env.MONGODB_URI).digest("hex");

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

if (!process.env.AUTH_SECRET) {
  console.warn(
    "AUTH_SECRET is not set. Using a derived fallback secret; set AUTH_SECRET in production."
  );
}

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// Auth types & helpers (built-in node:crypto, zero extra deps)
type UserRole = "user" | "admin";

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}

interface AuthRequest extends Request {
  user?: TokenPayload;
}

// Validation schemas (Zod)
const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  phone: z.string().trim().max(40).optional().default(""),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required").max(128),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be empty").max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  size: z.string().trim().max(40).optional(),
  city: z.string().trim().max(80).optional(),
});

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(160),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  description: z.string().trim().max(2000).optional().default(""),
  image: z.string().trim().min(1, "Product image is required"),
  category: z.string().trim().min(1).max(60).optional().default("Others"),
});

const updateProductSchema = createProductSchema.partial();

const formatZodError = (error: z.ZodError): string => {
  const first = error.issues[0];
  return first?.message || "Invalid request data";
};

const hashPassword = async (password: string): Promise<string> => {
  return argon2.hash(password, {
    type: argon2.argon2id,
  });
};

const verifyLegacyScrypt = (password: string, stored: string): boolean => {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const key = Buffer.from(keyHex, "hex");
  if (derived.length !== key.length) return false;
  return crypto.timingSafeEqual(derived, key);
};

const verifyPassword = async (
  password: string,
  stored: string
): Promise<boolean> => {
  if (stored.startsWith("$argon2")) {
    try {
      return await argon2.verify(stored, password);
    } catch {
      return false;
    }
  }
  return verifyLegacyScrypt(password, stored);
};

const safeEqualString = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const signToken = (payload: Omit<TokenPayload, "exp">): string => {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
};

const verifyToken = (token: string): TokenPayload | null => {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expected = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(body)
    .digest("base64url");

  if (!safeEqualString(sig, expected)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as TokenPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
};

const extractToken = (req: Request): string | null => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.slice(7).trim() || null;
};

const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ message: "Invalid or expired session" });
  }

  req.user = payload;
  return next();
};

const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: "Admin sign-in required" });
  }

  const payload = verifyToken(token);
  if (!payload || payload.role !== "admin") {
    return res.status(403).json({ message: "Admin access denied" });
  }

  req.user = payload;
  return next();
};

// MongoDB product schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      default: "Others",
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

// MongoDB user schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    size: {
      type: String,
      default: "",
      trim: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

const sanitizeUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  phone?: string;
  size?: string;
  city?: string;
  createdAt?: Date;
}) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role as UserRole,
  phone: user.phone || "",
  size: user.size || "",
  city: user.city || "",
  createdAt: user.createdAt,
});

// Existing sample products (only used by the old cart route)
const products = [
  {
    id: 1,
    name: "Sneakers",
    price: 59,
    image: "sneakers.jpg",
  },
  {
    id: 2,
    name: "Leather Backpack",
    price: 89,
    image: "backpack.jpg",
  },
  {
    id: 3,
    name: "Denim Jacket",
    price: 75,
    image: "jacket.jpg",
  },
  {
    id: 4,
    name: "Classic Sneakers",
    price: 120,
    image: "classicsneakers.jpg",
  },
];

// Welcome route
app.get("/api", (_req, res) => {
  res.json({
    message: "Welcome to House of Althea API",
    status: "success",
  });
});

// ---------- USER AUTH ROUTES ----------

app.post("/api/auth/register", async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const { name, email, password, phone } = parsed.data;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const user = await User.create({
      name,
      email,
      phone,
      passwordHash: await hashPassword(password),
      role: "user",
    });

    const token = signToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: "user",
    });

    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Failed to create account" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const role: UserRole = user.role === "admin" ? "admin" : "user";
    const token = signToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role,
    });

    return res.status(200).json({
      message: "Signed in successfully",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Failed to sign in" });
  }
});

app.post("/api/auth/admin/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    // Check env-configured admin credentials first
    const envAdminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const envAdminPassword = process.env.ADMIN_PASSWORD || "";

    if (envAdminEmail && envAdminPassword) {
      const emailMatches = safeEqualString(email, envAdminEmail);
      const passMatches = safeEqualString(password, envAdminPassword);
      if (emailMatches && passMatches) {
        const token = signToken({
          sub: "env-admin",
          email: envAdminEmail,
          name: "Administrator",
          role: "admin",
        });

        return res.status(200).json({
          message: "Admin signed in successfully",
          token,
          user: {
            id: "env-admin",
            name: "Administrator",
            email: envAdminEmail,
            role: "admin" as UserRole,
          },
        });
      }
    }

    // Also allow MongoDB users with role === "admin"
    const adminUser = await User.findOne({ email, role: "admin" });
    if (adminUser && (await verifyPassword(password, adminUser.passwordHash))) {
      const token = signToken({
        sub: String(adminUser._id),
        email: adminUser.email,
        name: adminUser.name,
        role: "admin",
      });

      return res.status(200).json({
        message: "Admin signed in successfully",
        token,
        user: sanitizeUser(adminUser),
      });
    }

    if (!envAdminEmail || !envAdminPassword) {
      return res.status(503).json({
        message:
          "Admin credentials are not configured on the server. Set ADMIN_EMAIL and ADMIN_PASSWORD in your backend environment.",
      });
    }

    return res.status(401).json({
      message: "Invalid admin credentials",
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ message: "Failed to sign in as admin" });
  }
});

app.get("/api/auth/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (req.user.sub === "env-admin") {
      return res.status(200).json({
        user: {
          id: "env-admin",
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
        },
      });
    }

    const user = await User.findById(req.user.sub).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error("Fetch current user error:", error);
    return res.status(500).json({ message: "Failed to load profile" });
  }
});

app.put("/api/auth/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.user || req.user.sub === "env-admin") {
      return res.status(400).json({ message: "Cannot update this account" });
    }

    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: formatZodError(parsed.error) });
    }

    const updates = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined)
    );

    const user = await User.findByIdAndUpdate(req.user.sub, updates, {
      new: true,
    }).select("-passwordHash");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Update current user error:", error);
    return res.status(500).json({ message: "Failed to update profile" });
  }
});

// ---------- ADMIN DASHBOARD ROUTES ----------

app.get("/api/admin/stats", requireAdmin, async (_req, res) => {
  try {
    const [allProducts, totalUsers] = await Promise.all([
      Product.find(),
      User.countDocuments({ role: "user" }),
    ]);

    const categoryCounts: Record<string, number> = {};
    let inventoryValue = 0;

    for (const item of allProducts) {
      const cat = item.category || "Others";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      inventoryValue += Number(item.price) || 0;
    }

    return res.status(200).json({
      totalProducts: allProducts.length,
      totalUsers,
      inventoryValue,
      categoryCounts,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return res.status(500).json({ message: "Failed to load admin stats" });
  }
});

app.get("/api/admin/users", requireAdmin, async (_req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    return res.status(200).json(users.map((u) => sanitizeUser(u)));
  } catch (error) {
    console.error("Admin users error:", error);
    return res.status(500).json({ message: "Failed to load customers" });
  }
});

// ---------- PRODUCT ROUTES ----------

// Get all products (public)
app.get("/api/products", async (_req, res) => {
  try {
    const allProducts = await Product.find().sort({ createdAt: -1 });

    return res.status(200).json(allProducts);
  } catch (error) {
    console.error("Fetch products error:", error);

    return res.status(500).json({
      message: "Failed to fetch products",
    });
  }
});

// Cart route
app.post("/api/cart", async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = products.find(
      (item) => item.id === Number(productId)
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product added to cart",
      product,
      quantity,
    });
  } catch (error) {
    console.error("Cart error:", error);

    return res.status(500).json({
      message: "Failed to add product to cart",
    });
  }
});

// Create a product (admin only)
app.post("/api/products", requireAdmin, async (req, res) => {
  try {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const newProduct = await Product.create(parsed.data);

    return res.status(201).json(newProduct);
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(400).json({
      message: "Failed to create product",
    });
  }
});

// Update a product (admin only)
app.put("/api/products/:id", requireAdmin, async (req, res) => {
  try {
    const parsed = updateProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const updates = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined)
    );

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(400).json({
      message: "Failed to update product",
    });
  }
});

// Delete a product (admin only)
app.delete("/api/products/:id", requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      message: "Failed to delete product",
    });
  }
});

// Upload image to Cloudinary (admin only)
app.post(
  "/api/upload",
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "No image uploaded. Use the field name 'image'.",
        });
      }

      const fileBuffer = req.file.buffer;

      const result = await new Promise<UploadApiResponse>(
        (resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "house-of-althea",
              resource_type: "image",
            },
            (error, uploadResult) => {
              if (error) {
                reject(error);
              } else if (uploadResult) {
                resolve(uploadResult);
              } else {
                reject(
                  new Error("Cloudinary returned no upload result")
                );
              }
            }
          );

          stream.end(fileBuffer);
        }
      );

      return res.status(200).json({
        message: "Image uploaded successfully",
        imageUrl: result.secure_url,
      });
    } catch (error) {
      console.error("Image upload error:", error);

      return res.status(500).json({
        message: "Image upload failed",
      });
    }
  }
);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });