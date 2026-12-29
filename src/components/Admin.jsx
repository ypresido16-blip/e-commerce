import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  API_URL,
  clearAdminSession,
  getStoredAdmin,
  getStoredAdminToken,
  saveAdminSession,
} from "../lib/auth";
import { ORDER_STATUS_META } from "../lib/orders";
import hoaLogo from "../assets/hoa aunty tawa.jpg";
import AdminLogin from "./AdminLogin";

const CATEGORIES = ["Clothes", "Shoes", "Bags", "Others"];
const CUSTOMERS_PER_PAGE = 8;
const serif = { fontFamily: "Cormorant Garamond, serif" };

const formatNaira = (value) => `₦${Number(value || 0).toLocaleString("en-NG")}`;

const AVATAR_TONES = [
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-800",
  "bg-sky-100 text-sky-800",
  "bg-rose-100 text-rose-800",
  "bg-violet-100 text-violet-800",
  "bg-stone-200 text-stone-700",
];

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getAvatarTone = (seed = "") => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash + seed.charCodeAt(i) * (i + 1)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[hash];
};

const downloadCsv = (filename, headers, rows) => {
  const escapeCell = (cell) => {
    const str = String(cell ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const EMPTY_PRODUCT = {
  name: "",
  price: "",
  description: "",
  category: "",
  stock: "",
  fabric: "",
  colors: "",
};

const parseColors = (raw = "") =>
  String(raw)
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 6);

const Admin = () => {
  const [adminToken, setAdminToken] = useState(() => getStoredAdminToken());
  const [adminUser, setAdminUser] = useState(() => getStoredAdmin());

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Dashboard navigation state
  const [activeTab, setActiveTab] = useState("overview"); // overview | products | add | customers
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data state
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [productSort, setProductSort] = useState("newest"); // newest | price_desc | price_asc | name_asc
  const [customerFilter, setCustomerFilter] = useState("All");
  const [customerPage, setCustomerPage] = useState(1);
  const [orderFilter, setOrderFilter] = useState("All");
  const [updatingOrderId, setUpdatingOrderId] = useState("");

  // Add product state (up to 4 gallery photos)
  const [product, setProduct] = useState(EMPTY_PRODUCT);
  const [galleryImages, setGalleryImages] = useState([]);
  const [saving, setSaving] = useState(false);

  // Edit product modal state
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_PRODUCT);
  const [updating, setUpdating] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast notification state
  const [message, setMessage] = useState({ text: "", type: "" });
  const timerRef = useRef(null);

  const showMessage = useCallback((text, type = "success") => {
    clearTimeout(timerRef.current);
    setMessage({ text, type });
    timerRef.current = setTimeout(() => {
      setMessage({ text: "", type: "" });
    }, 3500);
  }, []);

  const handleLogout = useCallback(
    (notice = "") => {
      clearAdminSession();
      setAdminToken("");
      setAdminUser(null);
      setCustomers([]);
      setOrders([]);
      setStats(null);
      if (notice) setLoginError(notice);
    },
    []
  );

  const fetchDashboardData = useCallback(
    async (tokenOverride) => {
      const token = tokenOverride || adminToken;
      if (!token) return;

      setDataLoading(true);
      try {
        const authHeaders = { Authorization: `Bearer ${token}` };

        const [productsRes, statsRes, usersRes, ordersRes] = await Promise.all([
          fetch(`${API_URL}/api/products`),
          fetch(`${API_URL}/api/admin/stats`, { headers: authHeaders }),
          fetch(`${API_URL}/api/admin/users`, { headers: authHeaders }),
          fetch(`${API_URL}/api/admin/orders`, { headers: authHeaders }),
        ]);

        if (statsRes.status === 401 || statsRes.status === 403) {
          handleLogout("Your admin session expired. Please sign in again.");
          return;
        }

        const productsData = await productsRes.json().catch(() => []);
        if (productsRes.ok && Array.isArray(productsData)) {
          setProducts(productsData);
        }

        if (statsRes.ok) {
          setStats(await statsRes.json());
        }

        if (usersRes.ok) {
          const usersData = await usersRes.json().catch(() => []);
          setCustomers(Array.isArray(usersData) ? usersData : []);
        }

        if (ordersRes.ok) {
          const ordersData = await ordersRes.json().catch(() => []);
          setOrders(Array.isArray(ordersData) ? ordersData : []);
        }
      } catch {
        showMessage("Could not refresh store data", "error");
      } finally {
        setDataLoading(false);
      }
    },
    [adminToken, handleLogout, showMessage]
  );

  useEffect(() => {
    if (!adminToken) return () => clearTimeout(timerRef.current);

    let cancelled = false;
    const authHeaders = { Authorization: `Bearer ${adminToken}` };

    const loadInitial = async () => {
      try {
        const [productsRes, statsRes, usersRes, ordersRes] = await Promise.all([
          fetch(`${API_URL}/api/products`),
          fetch(`${API_URL}/api/admin/stats`, { headers: authHeaders }),
          fetch(`${API_URL}/api/admin/users`, { headers: authHeaders }),
          fetch(`${API_URL}/api/admin/orders`, { headers: authHeaders }),
        ]);

        if (cancelled) return;

        if (statsRes.status === 401 || statsRes.status === 403) {
          handleLogout("Your admin session expired. Please sign in again.");
          return;
        }

        const productsData = await productsRes.json().catch(() => []);
        if (!cancelled && productsRes.ok && Array.isArray(productsData)) {
          setProducts(productsData);
        }

        if (!cancelled && statsRes.ok) {
          setStats(await statsRes.json());
        }

        if (!cancelled && usersRes.ok) {
          const usersData = await usersRes.json().catch(() => []);
          setCustomers(Array.isArray(usersData) ? usersData : []);
        }

        if (!cancelled && ordersRes.ok) {
          const ordersData = await ordersRes.json().catch(() => []);
          setOrders(Array.isArray(ordersData) ? ordersData : []);
        }
      } catch {
        if (!cancelled) showMessage("Could not load store data", "error");
      }
    };

    loadInitial();

    return () => {
      cancelled = true;
      clearTimeout(timerRef.current);
    };
  }, [adminToken, handleLogout, showMessage]);

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    if (!orderId) return;
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) {
        handleLogout("Session expired. Please sign in again.");
        return;
      }
      if (!res.ok) {
        throw new Error(data.message || "Failed to update order status");
      }

      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, status: nextStatus } : o
        )
      );
      showMessage(`Order marked as ${ORDER_STATUS_META[nextStatus]?.label || nextStatus}`);
    } catch (err) {
      showMessage(err.message || "Could not update order status", "error");
    } finally {
      setUpdatingOrderId("");
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    try {
      setLoginLoading(true);
      const res = await fetch(`${API_URL}/api/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Invalid admin credentials");
      }

      saveAdminSession(data.token, data.user);
      setAdminToken(data.token);
      setAdminUser(data.user);
      setLoginPassword("");
      showMessage("Welcome back to House of Althea Admin");
    } catch (err) {
      setLoginError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;

    setGalleryImages((prev) => {
      const remaining = Math.max(0, 4 - prev.length);
      const added = files.slice(0, remaining).map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        name: file.name,
      }));
      return [...prev, ...added];
    });
    e.target.value = "";
  };

  const removeGalleryImage = (index) => {
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearProductForm = () => {
    setProduct(EMPTY_PRODUCT);
    setGalleryImages([]);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (galleryImages.length === 0) {
      showMessage("Please select at least 1 product image", "error");
      return;
    }

    try {
      setSaving(true);
      const authHeaders = { Authorization: `Bearer ${adminToken}` };

      // 1. Upload 1-4 images to Cloudinary in parallel
      const uploadedUrls = await Promise.all(
        galleryImages.map(async (item) => {
          const formData = new FormData();
          formData.append("image", item.file);

          const uploadRes = await fetch(`${API_URL}/api/upload`, {
            method: "POST",
            headers: authHeaders,
            body: formData,
          });

          const uploadData = await uploadRes.json().catch(() => ({}));

          if (uploadRes.status === 401 || uploadRes.status === 403) {
            throw new Error("AUTH_EXPIRED");
          }

          if (!uploadRes.ok || !uploadData.imageUrl) {
            throw new Error(uploadData.message || "Image upload failed");
          }

          return uploadData.imageUrl;
        })
      );

      // 2. Save product with cover image + full gallery array
      const productRes = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          name: product.name.trim(),
          price: Number(product.price),
          description: product.description.trim(),
          category: product.category,
          image: uploadedUrls[0],
          images: uploadedUrls,
          stock: product.stock === "" ? null : Number(product.stock),
          fabric: product.fabric.trim(),
          colors: parseColors(product.colors),
        }),
      });

      const savedData = await productRes.json().catch(() => ({}));

      if (!productRes.ok) {
        throw new Error(savedData.message || "Failed to save product");
      }

      showMessage("Product published to your store");
      clearProductForm();
      await fetchDashboardData();
      setActiveTab("products");
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") {
        handleLogout("Session expired. Please sign in again.");
        return;
      }
      showMessage(err.message || "Failed to add product", "error");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (item) => {
    setEditTarget(item);
    setEditForm({
      name: item.name || "",
      price: String(item.price ?? ""),
      description: item.description || "",
      category: item.category || "Others",
      stock: typeof item.stock === "number" ? String(item.stock) : "",
      fabric: item.fabric || "",
      colors: Array.isArray(item.colors) ? item.colors.join(", ") : "",
    });
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    try {
      setUpdating(true);
      const res = await fetch(`${API_URL}/api/products/${editTarget._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: editForm.name.trim(),
          price: Number(editForm.price),
          description: editForm.description.trim(),
          category: editForm.category,
          stock: editForm.stock === "" ? null : Number(editForm.stock),
          fabric: editForm.fabric.trim(),
          colors: parseColors(editForm.colors),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401 || res.status === 403) {
        handleLogout("Session expired. Please sign in again.");
        return;
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to update product");
      }

      showMessage("Product updated");
      setEditTarget(null);
      await fetchDashboardData();
    } catch (err) {
      showMessage(err.message || "Could not update product", "error");
    } finally {
      setUpdating(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      const res = await fetch(`${API_URL}/api/products/${deleteTarget._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401 || res.status === 403) {
        handleLogout("Session expired. Please sign in again.");
        return;
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete product");
      }

      showMessage("Product deleted");
      setDeleteTarget(null);
      await fetchDashboardData();
    } catch (err) {
      showMessage(err.message || "Failed to delete product", "error");
    } finally {
      setDeleting(false);
    }
  };

  const computedStats = useMemo(() => {
    const totalProducts = stats?.totalProducts ?? products.length;
    const inventoryValue =
      stats?.inventoryValue ??
      products.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const categoryCounts =
      stats?.categoryCounts ??
      products.reduce((acc, item) => {
        const cat = item.category || "Others";
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      }, {});
    const totalUsers = stats?.totalUsers ?? customers.length;

    const categoryValues = products.reduce((acc, item) => {
      const cat = item.category || "Others";
      acc[cat] = (acc[cat] || 0) + (Number(item.price) || 0);
      return acc;
    }, {});

    const priced = products.filter((item) => Number(item.price) > 0);
    const totalPriced = priced.reduce((sum, item) => sum + Number(item.price), 0);
    const averagePrice = priced.length > 0 ? Math.round(totalPriced / priced.length) : 0;

    let highestProduct = null;
    let lowestProduct = null;
    for (const item of priced) {
      const price = Number(item.price);
      if (!highestProduct || price > Number(highestProduct.price)) {
        highestProduct = item;
      }
      if (!lowestProduct || price < Number(lowestProduct.price)) {
        lowestProduct = item;
      }
    }

    return {
      totalProducts,
      inventoryValue,
      categoryCounts,
      categoryValues,
      totalUsers,
      averagePrice,
      highestProduct,
      lowestProduct,
    };
  }, [stats, products, customers]);

  const handleDuplicateProduct = (item) => {
    setProduct({
      name: `${item.name || ""} (Copy)`.trim(),
      price: item.price ?? "",
      description: item.description || "",
      category: item.category || "Others",
    });
    setGalleryImages([]);
    setActiveTab("add");
    showMessage("Details copied — upload an image to publish");
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCat =
        categoryFilter === "All" || (item.category || "Others") === categoryFilter;
      const matchesQuery =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (productSort === "price_desc") {
      return [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }
    if (productSort === "price_asc") {
      return [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    }
    if (productSort === "name_asc") {
      return [...list].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
      );
    }
    return list;
  }, [products, searchQuery, categoryFilter, productSort]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesFilter =
        customerFilter === "All" ||
        (customerFilter === "Phone" && Boolean(c.phone?.trim())) ||
        (customerFilter === "City" && Boolean(c.city?.trim()));
      const matchesQuery =
        !q ||
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.city || "").toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [customers, searchQuery, customerFilter]);

  const totalCustomerPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / CUSTOMERS_PER_PAGE)
  );
  const currentCustomerPage = Math.min(customerPage, totalCustomerPages);
  const paginatedCustomers = useMemo(() => {
    const start = (currentCustomerPage - 1) * CUSTOMERS_PER_PAGE;
    return filteredCustomers.slice(start, start + CUSTOMERS_PER_PAGE);
  }, [filteredCustomers, currentCustomerPage]);

  const handleExportCustomers = () => {
    downloadCsv(
      "house-of-althea-customers.csv",
      ["Name", "Email", "Phone", "Size", "City"],
      filteredCustomers.map((c) => [c.name, c.email, c.phone || "", c.size || "", c.city || ""])
    );
    showMessage("Customer list exported as CSV");
  };

  const handleExportProducts = () => {
    downloadCsv(
      "house-of-althea-products.csv",
      ["Name", "Category", "Price (NGN)", "Description"],
      filteredProducts.map((p) => [p.name, p.category || "Others", p.price, p.description || ""])
    );
    showMessage("Product catalog exported as CSV");
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus =
        orderFilter === "All" || (o.status || "pending") === orderFilter;
      const matchesQuery =
        !q ||
        (o.orderNumber || "").toLowerCase().includes(q) ||
        (o.customer?.name || "").toLowerCase().includes(q) ||
        (o.customer?.phone || "").toLowerCase().includes(q) ||
        (o.customer?.state || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, searchQuery, orderFilter]);

  const handleExportOrders = () => {
    downloadCsv(
      "house-of-althea-orders.csv",
      ["Order Number", "Customer", "Phone", "Fulfillment", "State", "Subtotal", "Delivery Fee", "Total", "Status"],
      filteredOrders.map((o) => [
        o.orderNumber,
        o.customer?.name || "",
        o.customer?.phone || "",
        o.fulfillment || "delivery",
        o.customer?.state || "",
        o.subtotal || 0,
        o.deliveryFee || 0,
        o.total || 0,
        o.status || "pending",
      ])
    );
    showMessage("Orders exported as CSV");
  };

  const navItems = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    { id: "orders", label: "Orders", Icon: ShoppingBag, badge: orders.length },
    { id: "products", label: "Products", Icon: Package, badge: products.length },
    { id: "add", label: "Add Product", Icon: Plus },
    { id: "customers", label: "Customers", Icon: Users, badge: computedStats.totalUsers },
  ];

  const tabMeta = {
    overview: {
      title: "Overview",
      subtitle: "Snapshot of your House of Althea catalog, orders, and customer accounts.",
      badge: `${computedStats.totalProducts} items`,
    },
    orders: {
      title: "Orders",
      subtitle: "Manage incoming orders and update live delivery tracking statuses.",
      badge: `${filteredOrders.length} shown`,
    },
    products: {
      title: "Products",
      subtitle: "Manage pricing, categories, and availability across your storefront.",
      badge: `${filteredProducts.length} shown`,
    },
    add: {
      title: "Add Product",
      subtitle: "Publish a new piece directly to your House of Althea collection.",
      badge: null,
    },
    customers: {
      title: "Customers",
      subtitle: "Registered shoppers who have created a House of Althea account.",
      badge: `${computedStats.totalUsers} total`,
    },
  };
  const currentMeta = tabMeta[activeTab] || tabMeta.overview;

  // ---------- ADMIN LOGIN SCREEN ----------
  if (!adminToken) {
    return (
      <AdminLogin
        loginEmail={loginEmail}
        setLoginEmail={setLoginEmail}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        showLoginPassword={showLoginPassword}
        setShowLoginPassword={setShowLoginPassword}
        loginLoading={loginLoading}
        loginError={loginError}
        onSubmit={handleAdminLogin}
      />
    );
  }

  // ---------- REDESIGNED ADMIN DASHBOARD ----------
  return (
    <div className="flex min-h-screen bg-[#F5F2EB] text-stone-900">
      {/* TOAST */}
      {message.text && (
        <div
          role="status"
          className={`fixed right-4 top-4 z-[70] flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-xl sm:right-6 sm:top-6 sm:text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-white text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <CheckCircle2
            size={16}
            className={message.type === "success" ? "text-emerald-600" : "text-red-500"}
          />
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage({ text: "", type: "" })}
            aria-label="Dismiss notification"
            className="opacity-60 hover:opacity-100"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-2xl text-stone-900" style={serif}>
              Delete product?
            </h3>
            <p className="mt-2 text-sm text-stone-500">
              You are about to remove{" "}
              <span className="font-semibold text-stone-900">{deleteTarget.name}</span>.
              This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-full border border-stone-300 px-5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h3 className="text-2xl text-stone-900" style={serif}>
                Edit Product
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close edit modal"
                className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="mt-4 space-y-4">
              <label className="block">
                <span className="text-xs font-medium text-stone-700">Name</span>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-stone-700">Price (₦)</span>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-700">Category</span>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-stone-700">
                    Stock Qty <span className="text-stone-400">(blank = in stock)</span>
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 5 or 0"
                    value={editForm.stock}
                    onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </label>

                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, stock: "0" })}
                    className={`w-full rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      editForm.stock === "0"
                        ? "border-stone-900 bg-stone-900 text-[#F8EEDF]"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                  >
                    {editForm.stock === "0" ? "Marked Sold Out" : "Mark Out of Stock"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-stone-700">
                    Fabric <span className="text-stone-400">(optional)</span>
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. 100% Silk"
                    value={editForm.fabric}
                    onChange={(e) => setEditForm({ ...editForm, fabric: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-700">
                    Colors <span className="text-stone-400">(comma-separated)</span>
                  </span>
                  <input
                    type="text"
                    placeholder="#111111, #C9A227"
                    value={editForm.colors}
                    onChange={(e) => setEditForm({ ...editForm, colors: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-stone-700">Description</span>
                <textarea
                  rows="3"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="mt-1 w-full resize-none rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="rounded-full border border-stone-300 px-5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-full bg-stone-900 px-5 py-2 text-xs font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black disabled:opacity-60"
                >
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MOBILE DRAWER BACKDROP */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-stone-200/80 bg-white px-4 py-5 text-stone-800 transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <img
              src={hoaLogo}
              alt="House of Althea"
              className="h-9 w-9 rounded-xl border border-gold/40 object-cover"
            />
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-stone-900">
                House of Althea
              </h1>
              <p className="text-[11px] text-stone-400">Admin Console</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Store badge */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-stone-200/80 bg-[#FAF9F6] px-3 py-2">
          <span className="text-xs font-medium text-stone-700">Althea Storefront</span>
          <span className="h-2 w-2 rounded-full bg-emerald-500" title="Live" />
        </div>

        {/* Navigation */}
        <nav className="mt-6 flex-1 space-y-6">
          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
              Main
            </p>
            <div className="space-y-1">
              {navItems.map(({ id, label, Icon, badge }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition ${
                      active
                        ? "bg-gold/12 font-semibold text-stone-900"
                        : "font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                    }`}
                  >
                    <Icon
                      size={16}
                      className={active ? "text-gold-dark" : "text-stone-400"}
                    />
                    <span className="flex-1 text-left">{label}</span>
                    {typeof badge === "number" && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                          active
                            ? "bg-gold text-black"
                            : "bg-stone-100 text-stone-500"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
              Channels
            </p>
            <div className="space-y-1">
              <Link
                to="/"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <ExternalLink size={16} className="text-stone-400" />
                <span>Website Store</span>
              </Link>
              <a
                href="https://wa.me/2348066131958"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <MessageCircle size={16} className="text-emerald-600" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </nav>

        {/* Admin Account Footer */}
        <div className="mt-auto border-t border-stone-200/80 pt-4">
          <div className="flex items-center gap-2.5 rounded-xl bg-[#FAF9F6] p-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-[#F8EEDF]">
              {getInitials(adminUser?.name || "Admin")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-stone-900">
                {adminUser?.name || "Administrator"}
              </p>
              <p className="truncate text-[11px] text-stone-400">
                {adminUser?.email || "Admin"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleLogout("")}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-stone-900 sm:text-xl">
                  {currentMeta.title}
                </h2>
                {currentMeta.badge && (
                  <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark tabular-nums">
                    {currentMeta.badge}
                  </span>
                )}
              </div>
              <p className="hidden text-xs text-stone-500 sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCustomerPage(1);
                }}
                placeholder={
                  activeTab === "customers"
                    ? "Search customers..."
                    : "Search products..."
                }
                className="w-56 rounded-full border border-stone-200 bg-[#FAF9F6] py-2 pl-9 pr-4 text-xs text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-gold focus:bg-white lg:w-64"
              />
            </div>

            <button
              type="button"
              onClick={() => fetchDashboardData()}
              disabled={dataLoading}
              aria-label="Refresh dashboard"
              title="Refresh data"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-gold hover:text-stone-900 disabled:opacity-50"
            >
              <RefreshCw size={15} className={dataLoading ? "animate-spin" : ""} />
            </button>

            <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-[#F8EEDF] sm:flex">
              {getInitials(adminUser?.name || "Admin")}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-7">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* 4 Relay-style KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-stone-500">
                      Total customers
                    </p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-gold-dark">
                      <Users size={16} />
                    </span>
                  </div>
                  <p className="mt-2.5 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
                    {computedStats.totalUsers.toLocaleString()}
                  </p>
                  <p className="mt-1.5 text-[11px] text-stone-400">
                    Registered accounts
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-stone-500">
                      Total products
                    </p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Package size={16} />
                    </span>
                  </div>
                  <p className="mt-2.5 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
                    {computedStats.totalProducts.toLocaleString()}
                  </p>
                  <p className="mt-1.5 text-[11px] text-stone-400">
                    Active storefront listings
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-stone-500">
                      Catalog value
                    </p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
                      <Wallet size={16} />
                    </span>
                  </div>
                  <p className="mt-2.5 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
                    {formatNaira(computedStats.inventoryValue)}
                  </p>
                  <p className="mt-1.5 text-[11px] text-stone-400">
                    Combined retail price
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-stone-500">
                      Categories
                    </p>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <Layers size={16} />
                    </span>
                  </div>
                  <p className="mt-2.5 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
                    {Object.keys(computedStats.categoryCounts).length}
                  </p>
                  <p className="mt-1.5 text-[11px] text-stone-400">
                    Collections represented
                  </p>
                </div>
              </div>

              {/* Category breakdown + Recent products */}
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <h3 className="text-sm font-semibold text-stone-900">
                    By Category
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-400">
                    Product distribution across collections
                  </p>
                  <div className="mt-5 space-y-4">
                    {CATEGORIES.map((cat) => {
                      const count = computedStats.categoryCounts[cat] || 0;
                      const pct =
                        computedStats.totalProducts > 0
                          ? Math.round((count / computedStats.totalProducts) * 100)
                          : 0;
                      return (
                        <div key={cat}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-stone-700">{cat}</span>
                            <span className="tabular-nums text-stone-400">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
                            <div
                              className="h-full rounded-full bg-gold transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-stone-900">
                        Recent Products
                      </h3>
                      <p className="mt-0.5 text-xs text-stone-400">
                        Latest additions to your store
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter("All");
                        setSearchQuery("");
                        setActiveTab("products");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="cursor-pointer rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-gold hover:text-stone-900 active:scale-95"
                    >
                      View all
                    </button>
                  </div>

                  {products.length === 0 ? (
                    <p className="mt-8 text-center text-sm text-stone-400">
                      {dataLoading ? "Loading products..." : "No products added yet."}
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-stone-100">
                      {products.slice(0, 5).map((item) => (
                        <button
                          key={item._id}
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-1 py-3 text-left transition hover:bg-stone-50"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-11 w-11 rounded-xl object-cover ring-1 ring-stone-200/70"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-stone-900">
                              {item.name}
                            </p>
                            <span className="mt-0.5 inline-flex rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600">
                              {item.category || "Others"}
                            </span>
                          </div>
                          <p className="text-sm font-semibold tabular-nums text-stone-900">
                            {formatNaira(item.price)}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div className="space-y-5">
              {/* Filter & action toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {["All", ...CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        categoryFilter === cat
                          ? "bg-stone-900 text-[#F8EEDF]"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 md:hidden">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-full rounded-full border border-stone-200 bg-[#FAF9F6] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-gold"
                    />
                  </div>
                  <select
                    value={productSort}
                    onChange={(e) => setProductSort(e.target.value)}
                    aria-label="Sort products"
                    className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 outline-none transition hover:border-stone-300 focus:border-gold"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="price_desc">Price: High → Low</option>
                    <option value="price_asc">Price: Low → High</option>
                    <option value="name_asc">Name: A–Z</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleExportProducts}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
                  >
                    <Download size={13} />
                    Export
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("add")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-gold-dark"
                  >
                    <Plus size={14} />
                    Add Product
                  </button>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
                  <Package size={28} className="mx-auto text-stone-300" />
                  <p className="mt-3 text-sm text-stone-500">
                    {dataLoading ? "Loading catalog..." : "No matching products found."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((item) => (
                    <article
                      key={item._id}
                      className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:shadow-md"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex rounded-full bg-gold/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-dark">
                            {item.category || "Others"}
                          </span>
                          {typeof item.stock === "number" && item.stock <= 0 && (
                            <span className="inline-flex rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F8EEDF]">
                              Out of Stock
                            </span>
                          )}
                          {typeof item.stock === "number" && item.stock > 0 && item.stock <= 3 && (
                            <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              {item.stock} left
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 truncate text-base font-semibold text-stone-900">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums text-stone-600">
                          {formatNaira(item.price)}
                        </p>

                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-gold hover:text-stone-950"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateProduct(item)}
                            className="inline-flex items-center justify-center rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-gold hover:text-stone-950"
                            aria-label={`Duplicate ${item.name}`}
                            title="Duplicate product"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex items-center justify-center rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADD PRODUCT TAB */}
          {activeTab === "add" && (
            <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-8">
              <div className="border-b border-stone-200/80 pb-5">
                <h3 className="text-lg font-semibold text-stone-900">
                  Publish New Product
                </h3>
                <p className="mt-1 text-xs text-stone-500">
                  Upload a piece to your House of Althea collection.
                </p>
              </div>

              <form onSubmit={handleAddProduct} className="mt-6">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  <div className="space-y-5">
                    <label className="block">
                      <span className="text-xs font-medium text-stone-700">Product Name</span>
                      <input
                        type="text"
                        name="name"
                        required
                        value={product.name}
                        onChange={handleProductChange}
                        placeholder="e.g. Classic Leather Sneakers"
                        className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-xs font-medium text-stone-700">Price (₦)</span>
                        <input
                          type="number"
                          name="price"
                          required
                          min="0"
                          value={product.price}
                          onChange={handleProductChange}
                          placeholder="25000"
                          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-stone-700">Category</span>
                        <select
                          name="category"
                          required
                          value={product.category}
                          onChange={handleProductChange}
                          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                        >
                          <option value="">Select category</option>
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <label className="block">
                        <span className="text-xs font-medium text-stone-700">
                          Stock Qty <span className="text-stone-400">(optional)</span>
                        </span>
                        <input
                          type="number"
                          name="stock"
                          min="0"
                          step="1"
                          value={product.stock}
                          onChange={handleProductChange}
                          placeholder="0 = Sold out"
                          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-stone-700">
                          Fabric <span className="text-stone-400">(optional)</span>
                        </span>
                        <input
                          type="text"
                          name="fabric"
                          value={product.fabric}
                          onChange={handleProductChange}
                          placeholder="e.g. 100% Silk"
                          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-stone-700">
                          Colors <span className="text-stone-400">(optional)</span>
                        </span>
                        <input
                          type="text"
                          name="colors"
                          value={product.colors}
                          onChange={handleProductChange}
                          placeholder="#111111, #C9A227"
                          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-xs font-medium text-stone-700">Description</span>
                      <textarea
                        name="description"
                        rows="5"
                        value={product.description}
                        onChange={handleProductChange}
                        placeholder="Describe materials, fit, and craftsmanship..."
                        className="mt-1.5 w-full resize-none rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none transition focus:border-gold focus:bg-white"
                      />
                    </label>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="block text-xs font-medium text-stone-700">
                        Product Photos (1–4: front, back, close-up)
                      </span>
                      <span className="text-[11px] font-medium text-stone-400">
                        {galleryImages.length} / 4 selected
                      </span>
                    </div>

                    {galleryImages.length > 0 && (
                      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {galleryImages.map((item, idx) => (
                          <div
                            key={`${item.name}-${idx}`}
                            className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-stone-200 bg-[#FAF9F6]"
                          >
                            <img
                              src={item.preview}
                              alt={`Product ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            {idx === 0 && (
                              <span className="absolute left-1.5 top-1.5 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-gold">
                                Cover
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              aria-label="Remove photo"
                              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-red-600"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {galleryImages.length < 4 && (
                      <div className="relative mt-2.5 flex min-h-[190px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-[#FAF9F6] p-6 text-center transition hover:border-gold">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                          <ImagePlus size={20} />
                        </span>
                        <p className="mt-3 text-sm font-medium text-stone-800">
                          {galleryImages.length === 0
                            ? "Tap to upload 1–4 product photos"
                            : `Add up to ${4 - galleryImages.length} more photo${4 - galleryImages.length > 1 ? "s" : ""}`}
                        </p>
                        <p className="mt-1 text-xs text-stone-400">
                          PNG, JPG, or WEBP · Select multiple at once
                        </p>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageChange}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex flex-col justify-end gap-3 border-t border-stone-200/80 pt-6 sm:flex-row">
                  <button
                    type="button"
                    onClick={clearProductForm}
                    className="rounded-full border border-stone-200 px-6 py-2.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
                  >
                    Clear Form
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-gold px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-gold-dark disabled:opacity-60"
                  >
                    {saving ? "Publishing..." : "Save Product"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* CUSTOMERS TAB (Relay-inspired table) */}
          {activeTab === "customers" && (
            <div className="space-y-5">
              {/* Filter & Export toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "All", label: "All" },
                    { id: "Phone", label: "With Phone" },
                    { id: "City", label: "With City" },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => {
                        setCustomerFilter(filter.id);
                        setCustomerPage(1);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        customerFilter === filter.id
                          ? "bg-stone-900 text-[#F8EEDF]"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 md:hidden">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCustomerPage(1);
                      }}
                      placeholder="Search..."
                      className="w-full rounded-full border border-stone-200 bg-[#FAF9F6] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-gold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCustomers}
                    disabled={filteredCustomers.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 disabled:opacity-50"
                  >
                    <Download size={13} />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("add")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-gold-dark"
                  >
                    <Plus size={14} />
                    Add Product
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                {paginatedCustomers.length === 0 ? (
                  <div className="p-12 text-center">
                    <Users size={28} className="mx-auto text-stone-300" />
                    <p className="mt-3 text-sm text-stone-400">
                      {customers.length === 0
                        ? "No registered customers yet."
                        : "No customers match your filter."}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-stone-100 bg-[#FAF9F6] text-[11px] font-medium uppercase tracking-wider text-stone-400">
                          <tr>
                            <th className="px-5 py-3">Customer</th>
                            <th className="px-5 py-3">Channel</th>
                            <th className="px-5 py-3">Phone</th>
                            <th className="px-5 py-3">City / Size</th>
                            <th className="px-5 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {paginatedCustomers.map((customer) => {
                            const hasPhone = Boolean(customer.phone?.trim());
                            return (
                              <tr
                                key={customer.id}
                                className="transition hover:bg-[#FAF9F6]/80"
                              >
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${getAvatarTone(
                                        customer.email || customer.name
                                      )}`}
                                    >
                                      {getInitials(customer.name)}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-medium text-stone-900">
                                        {customer.name}
                                      </p>
                                      <p className="truncate text-xs text-stone-400">
                                        {customer.email}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 text-xs text-stone-600">
                                  {hasPhone ? "WhatsApp" : "Website"}
                                </td>
                                <td className="px-5 py-3.5 text-xs tabular-nums text-stone-600">
                                  {customer.phone || "—"}
                                </td>
                                <td className="px-5 py-3.5 text-xs text-stone-600">
                                  {[customer.city, customer.size]
                                    .filter(Boolean)
                                    .join(" · ") || "—"}
                                </td>
                                <td className="px-5 py-3.5">
                                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                    Active
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Footer */}
                    <div className="flex items-center justify-between border-t border-stone-100 px-5 py-3.5 text-xs text-stone-500">
                      <span className="tabular-nums">
                        Showing{" "}
                        {(currentCustomerPage - 1) * CUSTOMERS_PER_PAGE + 1}–
                        {Math.min(
                          currentCustomerPage * CUSTOMERS_PER_PAGE,
                          filteredCustomers.length
                        )}{" "}
                        of {filteredCustomers.length} customers
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCustomerPage((p) => Math.max(1, p - 1))
                          }
                          disabled={currentCustomerPage <= 1}
                          aria-label="Previous page"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 text-stone-600 transition hover:bg-stone-100 disabled:opacity-40"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-stone-900 px-2 text-[11px] font-semibold text-[#F8EEDF] tabular-nums">
                          {currentCustomerPage}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCustomerPage((p) =>
                              Math.min(totalCustomerPages, p + 1)
                            )
                          }
                          disabled={currentCustomerPage >= totalCustomerPages}
                          aria-label="Next page"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 text-stone-600 transition hover:bg-stone-100 disabled:opacity-40"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          {/* ORDERS TAB */}
          {activeTab === "orders" && (
            <div className="space-y-5">
              {/* Filter & Export toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {["All", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(
                    (statusKey) => (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => setOrderFilter(statusKey)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                          orderFilter === statusKey
                            ? "bg-stone-900 text-[#F8EEDF]"
                            : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                      >
                        {statusKey === "All"
                          ? "All"
                          : ORDER_STATUS_META[statusKey]?.label || statusKey}
                      </button>
                    )
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 md:hidden">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search orders..."
                      className="w-full rounded-full border border-stone-200 bg-[#FAF9F6] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-gold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportOrders}
                    disabled={filteredOrders.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 disabled:opacity-50"
                  >
                    <Download size={13} />
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                {filteredOrders.length === 0 ? (
                  <div className="p-12 text-center">
                    <ShoppingBag size={28} className="mx-auto text-stone-300" />
                    <p className="mt-3 text-sm text-stone-400">
                      {orders.length === 0
                        ? "No orders placed yet."
                        : "No orders match this filter."}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-stone-100 bg-[#FAF9F6] text-[11px] font-medium uppercase tracking-wider text-stone-400">
                        <tr>
                          <th className="px-5 py-3">Order</th>
                          <th className="px-5 py-3">Customer</th>
                          <th className="px-5 py-3">Items</th>
                          <th className="px-5 py-3">Delivery</th>
                          <th className="px-5 py-3">Total</th>
                          <th className="px-5 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {filteredOrders.map((order) => {
                          const status = order.status || "pending";
                          const meta =
                            ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
                          const itemCount = (order.items || []).reduce(
                            (sum, item) => sum + (item.qty || 1),
                            0
                          );
                          const created = order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString("en-NG", {
                                day: "numeric",
                                month: "short",
                              })
                            : "";

                          return (
                            <tr
                              key={order._id || order.orderNumber}
                              className="transition hover:bg-[#FAF9F6]/80"
                            >
                              <td className="px-5 py-3.5">
                                <p className="font-mono text-xs font-semibold text-stone-900">
                                  {order.orderNumber}
                                </p>
                                <p className="mt-0.5 text-[11px] text-stone-400">
                                  {created || "—"}
                                </p>
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${getAvatarTone(
                                      order.customer?.phone || order.customer?.name || ""
                                    )}`}
                                  >
                                    {getInitials(order.customer?.name || "Customer")}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-medium text-stone-900">
                                      {order.customer?.name || "Guest"}
                                    </p>
                                    <p className="truncate text-[11px] text-stone-400">
                                      {order.customer?.phone || "—"}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-xs text-stone-600 tabular-nums">
                                {itemCount} {itemCount === 1 ? "item" : "items"}
                              </td>
                              <td className="px-5 py-3.5 text-xs text-stone-600">
                                {order.fulfillment === "pickup" ? (
                                  <span>In-Store Pickup</span>
                                ) : (
                                  <span>
                                    {order.customer?.state || "Delivery"}
                                    <span className="ml-1 text-stone-400 tabular-nums">
                                      ({formatNaira(order.deliveryFee)})
                                    </span>
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-3.5 text-xs font-semibold tabular-nums text-stone-900">
                                {formatNaira(order.total)}
                              </td>
                              <td className="px-5 py-3.5">
                                <select
                                  value={status}
                                  disabled={updatingOrderId === order._id}
                                  onChange={(e) =>
                                    handleUpdateOrderStatus(order._id, e.target.value)
                                  }
                                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold outline-none ring-1 transition disabled:opacity-50 ${meta.badgeClass}`}
                                >
                                  {Object.entries(ORDER_STATUS_META).map(
                                    ([key, info]) => (
                                      <option key={key} value={key}>
                                        {info.label}
                                      </option>
                                    )
                                  )}
                                </select>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Admin;