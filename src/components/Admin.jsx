import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  API_URL,
  clearAdminSession,
  getStoredAdmin,
  getStoredAdminToken,
  saveAdminSession,
} from "../lib/auth";
import hoaLogo from "../assets/hoa aunty tawa.jpg";

const CATEGORIES = ["Clothes", "Shoes", "Bags", "Others"];
const serif = { fontFamily: "Cormorant Garamond, serif" };

const formatNaira = (value) => `₦${Number(value || 0).toLocaleString("en-NG")}`;

const EMPTY_PRODUCT = {
  name: "",
  price: "",
  description: "",
  category: "",
};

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
  const [stats, setStats] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Add product state
  const [product, setProduct] = useState(EMPTY_PRODUCT);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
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

        const [productsRes, statsRes, usersRes] = await Promise.all([
          fetch(`${API_URL}/api/products`),
          fetch(`${API_URL}/api/admin/stats`, { headers: authHeaders }),
          fetch(`${API_URL}/api/admin/users`, { headers: authHeaders }),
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
        const [productsRes, statsRes, usersRes] = await Promise.all([
          fetch(`${API_URL}/api/products`),
          fetch(`${API_URL}/api/admin/stats`, { headers: authHeaders }),
          fetch(`${API_URL}/api/admin/users`, { headers: authHeaders }),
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
    const selectedImage = e.target.files?.[0];
    if (selectedImage) {
      setImage(selectedImage);
      setPreview(URL.createObjectURL(selectedImage));
    }
  };

  const clearProductForm = () => {
    setProduct(EMPTY_PRODUCT);
    setImage(null);
    setPreview(null);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (!image) {
      showMessage("Please select a product image", "error");
      return;
    }

    try {
      setSaving(true);
      const authHeaders = { Authorization: `Bearer ${adminToken}` };

      // 1. Upload image to Cloudinary
      const formData = new FormData();
      formData.append("image", image);

      const uploadRes = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        headers: authHeaders,
        body: formData,
      });

      const uploadData = await uploadRes.json().catch(() => ({}));

      if (uploadRes.status === 401 || uploadRes.status === 403) {
        handleLogout("Session expired. Please sign in again.");
        return;
      }

      if (!uploadRes.ok) {
        throw new Error(uploadData.message || "Image upload failed");
      }

      // 2. Save product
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
          image: uploadData.imageUrl,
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

    return { totalProducts, inventoryValue, categoryCounts, totalUsers };
  }, [stats, products, customers]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat =
        categoryFilter === "All" || (item.category || "Others") === categoryFilter;
      const matchesQuery =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, searchQuery, categoryFilter]);

  const navItems = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    { id: "products", label: "Products", Icon: Package, badge: products.length },
    { id: "add", label: "Add Product", Icon: Plus },
    { id: "customers", label: "Customers", Icon: Users, badge: computedStats.totalUsers },
  ];

  // ---------- ADMIN LOGIN SCREEN ----------
  if (!adminToken) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#0B0B0B] px-4 py-12 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
        />

        <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#141414] p-7 shadow-2xl sm:p-9">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-stone-400 transition hover:text-gold"
          >
            <ArrowLeft size={14} />
            Back to Store
          </Link>

          <div className="mt-6 flex flex-col items-center text-center">
            <div className="relative">
              <img
                src={hoaLogo}
                alt="House of Althea"
                className="h-16 w-16 rounded-full border border-gold object-cover"
              />
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#141414] bg-gold text-black">
                <ShieldCheck size={12} />
              </span>
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              Administration
            </p>
            <h1 className="mt-1 text-3xl text-[#F8EEDF]" style={serif}>
              House of Althea
            </h1>
            <p className="mt-1 text-xs text-stone-400">
              Sign in with your administrator credentials to manage the store.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-stone-300">Admin Email</span>
              <div className="relative mt-1.5">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500"
                />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@houseofalthea.com"
                  className="w-full rounded-xl border border-white/15 bg-black/50 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-stone-600 focus:border-gold"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-stone-300">Password</span>
              <div className="relative mt-1.5">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500"
                />
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-white/15 bg-black/50 py-2.5 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-stone-600 focus:border-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 transition hover:text-gold"
                >
                  {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loginLoading}
              className="mt-2 w-full rounded-full bg-gold py-3 text-sm font-semibold text-black transition hover:bg-gold-dark disabled:opacity-60"
            >
              {loginLoading ? "Verifying..." : "Sign In to Admin Panel"}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-stone-500">
            Protected area · Authorized personnel only
          </p>
        </div>
      </div>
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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#111111] px-5 py-6 text-white transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={hoaLogo}
              alt="House of Althea"
              className="h-10 w-10 rounded-full border border-gold object-cover"
            />
            <div>
              <h1 className="text-lg font-semibold leading-tight text-[#F8EEDF]" style={serif}>
                House of Althea
              </h1>
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-gold">
                Admin Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
            className="text-stone-400 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mt-8 flex-1 space-y-1.5">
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
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-gold text-black"
                    : "text-stone-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} />
                <span className="flex-1 text-left">{label}</span>
                {typeof badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active ? "bg-black/15 text-black" : "bg-white/10 text-stone-300"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-white/10 pt-5">
          {adminUser && (
            <div className="px-2 pb-2">
              <p className="truncate text-xs font-medium text-[#F8EEDF]">
                {adminUser.name || "Administrator"}
              </p>
              <p className="truncate text-[11px] text-stone-400">{adminUser.email}</p>
            </div>
          )}

          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-stone-300 transition hover:bg-white/5 hover:text-gold"
          >
            <ExternalLink size={15} />
            View Storefront
          </Link>

          <button
            type="button"
            onClick={() => handleLogout("")}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200/80 bg-white/95 px-4 py-4 backdrop-blur-sm sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone-400">
                Administration
              </p>
              <h2 className="text-xl font-medium text-stone-900" style={serif}>
                {navItems.find((n) => n.id === activeTab)?.label || "Dashboard"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab("add")}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add Product</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stat cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                    Total Products
                  </p>
                  <p className="mt-2 text-3xl font-medium text-stone-900" style={serif}>
                    {computedStats.totalProducts}
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-[#141414] p-5 text-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                    Catalog Value
                  </p>
                  <p className="mt-2 text-2xl font-medium text-[#F8EEDF] sm:text-3xl" style={serif}>
                    {formatNaira(computedStats.inventoryValue)}
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                    Categories
                  </p>
                  <p className="mt-2 text-3xl font-medium text-stone-900" style={serif}>
                    {Object.keys(computedStats.categoryCounts).length}
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                    Customers
                  </p>
                  <p className="mt-2 text-3xl font-medium text-stone-900" style={serif}>
                    {computedStats.totalUsers}
                  </p>
                </div>
              </div>

              {/* Category breakdown + Recent products */}
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-6">
                  <h3 className="text-xl text-stone-900" style={serif}>
                    By Category
                  </h3>
                  <div className="mt-4 space-y-3">
                    {CATEGORIES.map((cat) => {
                      const count = computedStats.categoryCounts[cat] || 0;
                      const pct =
                        computedStats.totalProducts > 0
                          ? Math.round((count / computedStats.totalProducts) * 100)
                          : 0;
                      return (
                        <div key={cat}>
                          <div className="flex justify-between text-xs font-medium text-stone-700">
                            <span>{cat}</span>
                            <span className="text-stone-400">{count}</span>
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

                <div className="rounded-2xl border border-stone-200/80 bg-white p-6 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl text-stone-900" style={serif}>
                      Recent Products
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("products")}
                      className="text-xs font-medium text-gold-dark hover:underline"
                    >
                      View all →
                    </button>
                  </div>

                  {products.length === 0 ? (
                    <p className="mt-6 text-sm text-stone-400">
                      {dataLoading ? "Loading products..." : "No products added yet."}
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-stone-100">
                      {products.slice(0, 5).map((item) => (
                        <div key={item._id} className="flex items-center gap-3.5 py-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-stone-900">
                              {item.name}
                            </p>
                            <p className="text-xs text-stone-400">
                              {item.category || "Others"}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-stone-900">
                            {formatNaira(item.price)}
                          </p>
                        </div>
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
              {/* Search & filter bar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-gold focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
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
                      className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition hover:shadow-md"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-dark">
                          {item.category || "Others"}
                        </p>
                        <h3 className="mt-1 truncate text-lg font-medium text-stone-900" style={serif}>
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-sm font-semibold text-stone-700">
                          {formatNaira(item.price)}
                        </p>

                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-gold hover:text-stone-950"
                          >
                            <Pencil size={13} />
                            Edit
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
            <div className="rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8">
              <div className="border-b border-stone-200 pb-5">
                <h3 className="text-2xl text-stone-900" style={serif}>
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
                        className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm outline-none transition focus:border-gold"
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
                          className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm outline-none transition focus:border-gold"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-medium text-stone-700">Category</span>
                        <select
                          name="category"
                          required
                          value={product.category}
                          onChange={handleProductChange}
                          className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-gold"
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

                    <label className="block">
                      <span className="text-xs font-medium text-stone-700">Description</span>
                      <textarea
                        name="description"
                        rows="5"
                        value={product.description}
                        onChange={handleProductChange}
                        placeholder="Describe materials, fit, and craftsmanship..."
                        className="mt-1.5 w-full resize-none rounded-xl border border-stone-300 px-4 py-2.5 text-sm outline-none transition focus:border-gold"
                      />
                    </label>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-stone-700">
                      Product Image
                    </span>
                    <div className="relative mt-1.5 flex min-h-[290px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 p-6 text-center transition hover:border-gold">
                      {preview ? (
                        <img
                          src={preview}
                          alt="Product preview"
                          className="h-[250px] w-full rounded-xl object-contain"
                        />
                      ) : (
                        <>
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                            <ImagePlus size={22} />
                          </span>
                          <p className="mt-3 text-sm font-medium text-stone-800">
                            Tap to upload image
                          </p>
                          <p className="mt-1 text-xs text-stone-400">
                            PNG, JPG, or WEBP · Max 5MB
                          </p>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                    </div>
                    {image && (
                      <p className="mt-2 text-xs text-stone-500">Selected: {image.name}</p>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex flex-col justify-end gap-3 border-t border-stone-200 pt-6 sm:flex-row">
                  <button
                    type="button"
                    onClick={clearProductForm}
                    className="rounded-full border border-stone-300 px-6 py-2.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
                  >
                    Clear Form
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-stone-900 px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F8EEDF] transition hover:bg-gold hover:text-black disabled:opacity-60"
                  >
                    {saving ? "Publishing..." : "Save Product"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* CUSTOMERS TAB */}
          {activeTab === "customers" && (
            <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white">
              <div className="border-b border-stone-200 px-6 py-5">
                <h3 className="text-xl text-stone-900" style={serif}>
                  Registered Customers
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  Shoppers who have created a House of Althea account.
                </p>
              </div>

              {customers.length === 0 ? (
                <div className="p-10 text-center text-sm text-stone-400">
                  No registered customers yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-400">
                      <tr>
                        <th className="px-6 py-3 font-medium">Name</th>
                        <th className="px-6 py-3 font-medium">Email</th>
                        <th className="px-6 py-3 font-medium">Phone</th>
                        <th className="px-6 py-3 font-medium">Size / City</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {customers.map((customer) => (
                        <tr key={customer.id} className="hover:bg-stone-50/60">
                          <td className="px-6 py-3.5 font-medium text-stone-900">
                            {customer.name}
                          </td>
                          <td className="px-6 py-3.5 text-stone-600">{customer.email}</td>
                          <td className="px-6 py-3.5 text-stone-500">
                            {customer.phone || "—"}
                          </td>
                          <td className="px-6 py-3.5 text-stone-500">
                            {[customer.size, customer.city].filter(Boolean).join(" · ") ||
                              "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Admin;