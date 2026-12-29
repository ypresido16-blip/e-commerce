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
import nodemailer from "nodemailer";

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

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code"),
  newPassword: z
    .string()
    .min(6, "New password must be at least 6 characters")
    .max(128),
});

const addressItemSchema = z.object({
  id: z.string().trim().max(80).optional(),
  label: z.string().trim().min(1, "Address label is required").max(40),
  fullName: z.string().trim().min(1, "Recipient name is required").max(120),
  phone: z.string().trim().min(4, "Phone number is required").max(40),
  street: z.string().trim().min(3, "Street address is required").max(240),
  city: z.string().trim().min(1, "City is required").max(80),
  state: z.string().trim().max(80).optional().default(""),
  isDefault: z.boolean().optional().default(false),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be empty").max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  size: z.string().trim().max(40).optional(),
  city: z.string().trim().max(80).optional(),
  addresses: z.array(addressItemSchema).max(10).optional(),
});

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(160),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  description: z.string().trim().max(2000).optional().default(""),
  image: z.string().trim().min(1, "Product image is required"),
  images: z.array(z.string().trim().min(1)).max(4).optional().default([]),
  category: z.string().trim().min(1).max(60).optional().default("Others"),
  stock: z
    .union([z.coerce.number().int().min(0, "Stock cannot be negative"), z.null()])
    .optional(),
  fabric: z.string().trim().max(80).optional().default(""),
  colors: z.array(z.string().trim().min(1)).max(6).optional().default([]),
});

const updateProductSchema = createProductSchema.partial();

const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  comment: z.string().trim().min(3, "Please write a short review (at least 3 characters)").max(800),
});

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

const hashResetCode = (email: string, role: UserRole, code: string): string => {
  return crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(`${role}:${email}:${code}`)
    .digest("hex");
};

const sendResetCodeEmail = async ({
  to,
  code,
  role,
}: {
  to: string;
  code: string;
  role: UserRole;
}): Promise<void> => {
  const webhookUrl = (process.env.GMAIL_WEBHOOK_URL || "").trim();
  const gmailUser = (process.env.GMAIL_USER || "").trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");

  if (!webhookUrl && (!gmailUser || !gmailPass)) {
    const missing = [
      !gmailUser ? "GMAIL_USER" : null,
      !gmailPass ? "GMAIL_APP_PASSWORD" : null,
    ].filter(Boolean);
    throw new Error(
      `Gmail service is not configured (set GMAIL_WEBHOOK_URL, or ${missing.join(" and ")}).`
    );
  }

  const label = role === "admin" ? "Admin Portal" : "Account";
  const subject = `House of Althea ${label} Verification Code: ${code}`;
  const text = `Your House of Althea ${label} password reset code is: ${code}\n\nThis code expires in 15 minutes.`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0B0B0B; color: #F8EEDF; padding: 32px 24px; border-radius: 16px; max-width: 480px; margin: 0 auto;">
      <p style="font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #C9A227; margin: 0 0 8px;">House of Althea · ${label}</p>
      <h1 style="font-size: 24px; font-weight: 600; margin: 0 0 12px; color: #F8EEDF;">Password Reset Code</h1>
      <p style="font-size: 14px; line-height: 1.6; color: #D6D3CD; margin: 0 0 24px;">
        Use the 6-digit verification code below to reset your password. This code expires in 15 minutes.
      </p>
      <div style="background: #161618; border: 1px solid rgba(201,162,39,0.45); border-radius: 14px; padding: 18px; text-align: center; margin-bottom: 24px;">
        <span style="font-size: 32px; font-weight: 700; letter-spacing: 0.28em; color: #C9A227;">${code}</span>
      </div>
      <p style="font-size: 12px; color: #8C8881; margin: 0;">
        If you didn't request this reset, you can safely ignore this email.
      </p>
    </div>
  `;

  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, subject, html, text }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Gmail webhook error:", res.status, errText);
      throw new Error("Could not send verification email via Gmail webhook.");
    }
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  await transporter.sendMail({
    from: `House of Althea <${gmailUser}>`,
    to,
    subject,
    html,
    text,
  });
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

    images: {
      type: [String],
      default: [],
    },

    category: {
      type: String,
      default: "Others",
    },

    stock: {
      type: Number,
      default: null,
      min: 0,
    },

    fabric: {
      type: String,
      default: "",
      trim: true,
    },

    colors: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

// MongoDB user schema
const addressSubSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true },
    label: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, default: "", trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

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
    addresses: {
      type: [addressSubSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

// Product reviews schema
const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    verifiedBuyer: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

// Password reset code schema (auto-expires via TTL index)
const passwordResetSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      required: true,
    },
    codeHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  { timestamps: true }
);

passwordResetSchema.index({ email: 1, role: 1 }, { unique: true });

const PasswordReset = mongoose.model("PasswordReset", passwordResetSchema);

const sanitizeUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  phone?: string;
  size?: string;
  city?: string;
  addresses?: unknown[];
  createdAt?: Date;
}) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role as UserRole,
  phone: user.phone || "",
  size: user.size || "",
  city: user.city || "",
  addresses: Array.isArray(user.addresses) ? user.addresses : [],
  createdAt: user.createdAt,
});

// ---------- DELIVERY ZONES & ORDER SCHEMA ----------
const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];

const EXPRESS_STATES = new Set([
  "Ogun",
  "Oyo",
  "Osun",
  "Ondo",
  "Ekiti",
  "FCT (Abuja)",
]);

const DELIVERY_ZONES = [
  {
    id: "pickup",
    label: "Pickup - In-Store",
    states: [] as string[],
    fee: 0,
    estimate: "Ready in 1–2 business days",
  },
  {
    id: "lagos",
    label: "Lagos Dispatch",
    states: ["Lagos"],
    fee: 3500,
    estimate: "1–2 business days",
  },
  {
    id: "southwest-abuja",
    label: "Southwest & Abuja",
    states: Array.from(EXPRESS_STATES),
    fee: 5500,
    estimate: "2–4 business days",
  },
  {
    id: "nationwide",
    label: "Nationwide Delivery",
    states: [] as string[],
    fee: 7500,
    estimate: "3–6 business days",
  },
];

const calculateDeliveryFee = (
  state: string,
  fulfillment: "delivery" | "pickup"
): { fee: number; estimate: string; zone: string } => {
  if (fulfillment === "pickup") {
    return {
      fee: 0,
      estimate: "Ready in 1–2 business days",
      zone: "Pickup - In-Store",
    };
  }
  const normalized = state.trim();
  if (!normalized) {
    return {
      fee: 0,
      estimate: "Select state to calculate",
      zone: "Nationwide Delivery",
    };
  }
  if (normalized.toLowerCase() === "lagos") {
    return {
      fee: 3500,
      estimate: "1–2 business days",
      zone: "Lagos Dispatch",
    };
  }
  if (EXPRESS_STATES.has(normalized)) {
    return {
      fee: 5500,
      estimate: "2–4 business days",
      zone: "Southwest & Abuja",
    };
  }
  return {
    fee: 7500,
    estimate: "3–6 business days",
    zone: "Nationwide Delivery",
  };
};

const generateOrderNumber = (): string => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `HOA-${datePart}-${randPart}`;
};

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: "", index: true },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, default: "", trim: true, lowercase: true },
      address: { type: String, default: "", trim: true },
      city: { type: String, default: "", trim: true },
      state: { type: String, default: "", trim: true },
      postcode: { type: String, default: "", trim: true },
      note: { type: String, default: "", trim: true },
    },
    fulfillment: {
      type: String,
      enum: ["delivery", "pickup"],
      default: "delivery",
    },
    paymentMethod: {
      type: String,
      enum: ["whatsapp", "transfer"],
      default: "whatsapp",
    },
    isGift: { type: Boolean, default: false },
    giftMessage: { type: String, default: "", trim: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    deliveryZone: { type: String, default: "" },
    deliveryEstimate: { type: String, default: "" },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1, "Customer name is required").max(120),
    phone: z.string().trim().min(7, "Valid phone number is required").max(40),
    email: z.string().trim().max(160).optional().default(""),
    address: z.string().trim().max(400).optional().default(""),
    city: z.string().trim().max(100).optional().default(""),
    state: z.string().trim().max(80).optional().default(""),
    postcode: z.string().trim().max(30).optional().default(""),
    note: z.string().trim().max(500).optional().default(""),
  }),
  fulfillment: z.enum(["delivery", "pickup"]).optional().default("delivery"),
  paymentMethod: z.enum(["whatsapp", "transfer"]).optional().default("whatsapp"),
  isGift: z.boolean().optional().default(false),
  giftMessage: z.string().trim().max(400).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().trim().optional().default(""),
        name: z.string().trim().min(1).max(200),
        price: z.coerce.number().min(0),
        qty: z.coerce.number().int().min(1).max(100),
        image: z.string().trim().optional().default(""),
      })
    )
    .min(1, "At least one item is required"),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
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

    // 1. Check MongoDB admin user first (takes precedence after password reset)
    const adminUser = await User.findOne({ email, role: "admin" });
    if (adminUser) {
      if (await verifyPassword(password, adminUser.passwordHash)) {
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

      return res.status(401).json({
        message: "Invalid admin credentials",
      });
    }

    // 2. Fall back to env-configured admin credentials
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

// Shared handler to issue a 6-digit password reset code
const handleForgotPassword = async (
  req: Request,
  res: Response,
  role: UserRole
) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const { email } = parsed.data;
    const envAdminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

    const accountExists =
      role === "admin"
        ? Boolean(await User.exists({ email, role: "admin" })) ||
          (Boolean(envAdminEmail) && safeEqualString(email, envAdminEmail))
        : Boolean(await User.exists({ email }));

    if (!accountExists) {
      return res.status(200).json({
        message:
          "If an account exists for that email, a 6-digit verification code has been sent.",
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashResetCode(email, role, code);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await PasswordReset.findOneAndUpdate(
      { email, role },
      { codeHash, expiresAt, attempts: 0 },
      { upsert: true, new: true }
    );

    await sendResetCodeEmail({ to: email, code, role });

    return res.status(200).json({
      message:
        "If an account exists for that email, a 6-digit verification code has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    const msg =
      error instanceof Error && error.message.includes("GMAIL_")
        ? error.message
        : "Could not send verification code. Please try again.";
    return res.status(500).json({ message: msg });
  }
};

// Shared handler to verify 6-digit code and set a new password
const handleResetPassword = async (
  req: Request,
  res: Response,
  role: UserRole
) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: formatZodError(parsed.error),
      });
    }

    const { email, code, newPassword } = parsed.data;
    const record = await PasswordReset.findOne({ email, role });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        message: "Verification code is invalid or has expired.",
      });
    }

    if (record.attempts >= 5) {
      await PasswordReset.deleteOne({ _id: record._id });
      return res.status(429).json({
        message: "Too many incorrect attempts. Please request a new code.",
      });
    }

    const expectedHash = hashResetCode(email, role, code);
    if (!safeEqualString(record.codeHash, expectedHash)) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({
        message: "Incorrect verification code.",
      });
    }

    const passwordHash = await hashPassword(newPassword);

    if (role === "admin") {
      const existingAdmin = await User.findOne({ email });
      if (existingAdmin) {
        existingAdmin.passwordHash = passwordHash;
        existingAdmin.role = "admin";
        await existingAdmin.save();
      } else {
        await User.create({
          name: "Administrator",
          email,
          passwordHash,
          role: "admin",
        });
      }
    } else {
      const updated = await User.findOneAndUpdate(
        { email },
        { passwordHash },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ message: "Account not found." });
      }
    }

    await PasswordReset.deleteOne({ _id: record._id });

    return res.status(200).json({
      message: "Password updated successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: "Failed to reset password" });
  }
};

app.post("/api/auth/forgot-password", (req, res) =>
  handleForgotPassword(req, res, "user")
);
app.post("/api/auth/reset-password", (req, res) =>
  handleResetPassword(req, res, "user")
);
app.post("/api/auth/admin/forgot-password", (req, res) =>
  handleForgotPassword(req, res, "admin")
);
app.post("/api/auth/admin/reset-password", (req, res) =>
  handleResetPassword(req, res, "admin")
);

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

// ---------- DELIVERY ZONES & ORDERS ROUTES ----------

app.get("/api/delivery-zones", (_req, res) => {
  return res.status(200).json({ zones: DELIVERY_ZONES });
});

app.post("/api/orders", async (req, res) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: formatZodError(parsed.error) });
    }

    const { customer, fulfillment, paymentMethod, isGift, giftMessage, items } =
      parsed.data;

    const effectiveFulfillment = isGift ? "delivery" : fulfillment;
    if (
      effectiveFulfillment === "delivery" &&
      (!customer.address || !customer.city || !customer.state)
    ) {
      return res.status(400).json({
        message: "Address, city, and state are required for delivery orders",
      });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * item.qty,
      0
    );
    const { fee: deliveryFee, estimate: deliveryEstimate, zone: deliveryZone } =
      calculateDeliveryFee(customer.state, effectiveFulfillment);
    const total = subtotal + deliveryFee;

    const token = extractToken(req);
    const payload = token ? verifyToken(token) : null;
    const userId = payload && payload.sub !== "env-admin" ? payload.sub : "";

    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const exists = await Order.exists({ orderNumber });
      if (!exists) break;
      orderNumber = generateOrderNumber();
    }

    const order = await Order.create({
      orderNumber,
      userId,
      customer: {
        ...customer,
        email: customer.email || payload?.email || "",
      },
      fulfillment: effectiveFulfillment,
      paymentMethod,
      isGift,
      giftMessage: isGift ? giftMessage : "",
      items,
      subtotal,
      deliveryFee,
      deliveryZone,
      deliveryEstimate,
      total,
      status: "pending" as OrderStatus,
    });

    return res.status(201).json({
      message: "Order saved successfully",
      orderNumber: order.orderNumber,
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({ message: "Failed to save order" });
  }
});

app.get("/api/orders/mine", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.user || req.user.sub === "env-admin") {
      return res.status(200).json([]);
    }

    const orders = await Order.find({
      $or: [
        { userId: req.user.sub },
        ...(req.user.email ? [{ "customer.email": req.user.email.toLowerCase() }] : []),
      ],
    }).sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    console.error("Fetch user orders error:", error);
    return res.status(500).json({ message: "Failed to load orders" });
  }
});

app.get("/api/orders/track/:orderNumber", async (req, res) => {
  try {
    const code = String(req.params.orderNumber || "").trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ message: "Order number is required" });
    }

    const order = await Order.findOne({ orderNumber: code });
    if (!order) {
      return res.status(404).json({ message: "No order found with that tracking code" });
    }

    return res.status(200).json({
      orderNumber: order.orderNumber,
      status: order.status,
      fulfillment: order.fulfillment,
      paymentMethod: order.paymentMethod,
      isGift: order.isGift,
      city: order.customer?.city || "",
      state: order.customer?.state || "",
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      deliveryZone: order.deliveryZone,
      deliveryEstimate: order.deliveryEstimate,
      total: order.total,
      items: order.items,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  } catch (error) {
    console.error("Track order error:", error);
    return res.status(500).json({ message: "Failed to track order" });
  }
});

// ---------- ADMIN DASHBOARD ROUTES ----------

app.get("/api/admin/stats", requireAdmin, async (_req, res) => {
  try {
    const [allProducts, totalUsers, totalOrders, pendingOrders] =
      await Promise.all([
        Product.find(),
        User.countDocuments({ role: "user" }),
        Order.countDocuments(),
        Order.countDocuments({ status: "pending" }),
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
      totalOrders,
      pendingOrders,
      inventoryValue,
      categoryCounts,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return res.status(500).json({ message: "Failed to load admin stats" });
  }
});

app.get("/api/admin/orders", requireAdmin, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    console.error("Admin orders error:", error);
    return res.status(500).json({ message: "Failed to load orders" });
  }
});

app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const parsed = updateOrderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: formatZodError(parsed.error) });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status: parsed.data.status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({
      message: "Order status updated",
      order: updated,
    });
  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).json({ message: "Failed to update order status" });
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

    const gallery = Array.from(
      new Set([parsed.data.image, ...(parsed.data.images || [])].filter(Boolean))
    ).slice(0, 4);

    const newProduct = await Product.create({
      ...parsed.data,
      image: gallery[0] || parsed.data.image,
      images: gallery,
    });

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
    ) as Record<string, unknown>;

    if (Array.isArray(updates.images)) {
      const normalized = Array.from(
        new Set((updates.images as string[]).filter(Boolean))
      ).slice(0, 4);
      updates.images = normalized;
      if (!updates.image && normalized[0]) {
        updates.image = normalized[0];
      }
    }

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

// Get product reviews (public)
app.get("/api/products/:id/reviews", async (req, res) => {
  try {
    const productId = String(req.params.id || "");
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(200).json({ reviews: [], averageRating: 0, totalReviews: 0 });
    }

    const reviews = await Review.find({ productId }).sort({ createdAt: -1 });
    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
              totalReviews
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({ reviews, averageRating, totalReviews });
  } catch (error) {
    console.error("Fetch reviews error:", error);
    return res.status(500).json({ message: "Failed to load reviews" });
  }
});

// Submit or update a product review (signed-in users)
app.post("/api/products/:id/reviews", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.user || req.user.sub === "env-admin") {
      return res.status(403).json({ message: "Please sign in with a customer account to leave a review." });
    }

    const productId = String(req.params.id || "");
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const parsed = createReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: formatZodError(parsed.error) });
    }

    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check if an orders collection exists with a completed/delivered order for this user & product
    let verifiedBuyer = false;
    try {
      const ordersColl = mongoose.connection.db?.collection("orders");
      if (ordersColl) {
        const match = await ordersColl.findOne({
          $or: [
            { userId: req.user.sub },
            { userEmail: req.user.email },
            { email: req.user.email },
          ],
          status: { $in: ["delivered", "completed", "Delivered", "Completed"] },
          "items.productId": productId,
        });
        verifiedBuyer = Boolean(match);
      }
    } catch {
      verifiedBuyer = false;
    }

    const review = await Review.findOneAndUpdate(
      { productId, userId: req.user.sub },
      {
        userName: req.user.name || "Customer",
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        verifiedBuyer,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({
      message: "Review saved",
      review,
    });
  } catch (error) {
    console.error("Create review error:", error);
    return res.status(500).json({ message: "Failed to save review" });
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