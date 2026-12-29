import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Bell,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  Info,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  UserPen,
} from "lucide-react";
import gsap from "gsap";
import { API_URL } from "../lib/auth";
import {
  ORDER_STATUS_META,
  ORDER_STATUS_STEPS,
  loadLocalOrders,
} from "../lib/orders";
import hoaLogo from "../assets/hoa aunty tawa.jpg";

const WHATSAPP_NUMBER = "2348066131958";
const STORAGE_KEY = "hoa-profile";
const serif = { fontFamily: "Cormorant Garamond, serif" };

const DEFAULT_PROFILE = {
  name: "",
  phone: "",
  size: "",
  city: "",
  avatar: "",
  notifications: true,
  addresses: [],
};

const EMPTY_ADDRESS = {
  label: "Home",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
};

const compressAvatar = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 320;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const BELIEFS = [
  {
    title: "Craftsmanship",
    text: "Thoughtfully created pieces with attention to every stitch and finishing detail.",
  },
  {
    title: "Quality",
    text: "Timeless silhouettes and handmade footwear crafted to be treasured for years.",
  },
  {
    title: "Individuality",
    text: "Fashion that honours heritage while celebrating your personal expression.",
  },
];

const loadProfile = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
};

const rowClass =
  "group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F8EEDF]/60 active:bg-[#F8EEDF]";

const SubHeader = ({ title, onBack }) => (
  <div className="relative flex items-center justify-center border-b border-stone-200/80 px-5 py-4">
    <button
      type="button"
      onClick={onBack}
      aria-label="Go back"
      className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full text-stone-800 transition hover:bg-stone-100"
    >
      <ChevronLeft size={21} strokeWidth={1.8} />
    </button>
    <h1 className="text-base font-semibold tracking-tight text-stone-900">{title}</h1>
  </div>
);

const Profile = () => {
  const pageRef = useRef(null);
  const context = useOutletContext() || {};
  const cart = context.cart || [];
  const wishlist = context.wishlist || [];
  const user = context.user || null;
  const token = context.token || "";
  const setAuthSession = context.setAuthSession;
  const logoutUser = context.logoutUser;

  const cartCount = cart.reduce((total, item) => total + (item.qty || 1), 0);
  const wishlistCount = wishlist.length;

  const [view, setView] = useState("main"); // main | orders | settings | edit | addresses | about | terms | privacy
  const [profile, setProfile] = useState(loadProfile);
  const [draft, setDraft] = useState(loadProfile);
  const [savedToast, setSavedToast] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState("");

  const savedAddresses = Array.isArray(user?.addresses)
    ? user.addresses
    : Array.isArray(profile.addresses)
      ? profile.addresses
      : [];

  const persistAddresses = async (nextAddresses) => {
    setProfile((prev) => ({ ...prev, addresses: nextAddresses }));
    if (token && setAuthSession) {
      try {
        setAddressSaving(true);
        const res = await fetch(`${API_URL}/api/auth/me`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ addresses: nextAddresses }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || "Could not save addresses");
        }
        if (data.user) {
          setAuthSession(token, data.user);
        }
      } catch (err) {
        setAddressError(err.message || "Could not sync addresses");
      } finally {
        setAddressSaving(false);
      }
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddressError("");

    const newItem = {
      id: `${Date.now()}`,
      label: addressForm.label.trim() || "Home",
      fullName: addressForm.fullName.trim(),
      phone: addressForm.phone.trim(),
      street: addressForm.street.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      isDefault: savedAddresses.length === 0,
    };

    const next = [...savedAddresses, newItem];
    await persistAddresses(next);
    setAddressForm(EMPTY_ADDRESS);
  };

  const handleSetDefaultAddress = async (addressId) => {
    const next = savedAddresses.map((addr) => ({
      ...addr,
      isDefault: addr.id === addressId,
    }));
    await persistAddresses(next);
  };

  const handleDeleteAddress = async (addressId) => {
    const filtered = savedAddresses.filter((addr) => addr.id !== addressId);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0] = { ...filtered[0], isDefault: true };
    }
    await persistAddresses(filtered);
  };

  // Order history & tracking state
  const [orders, setOrders] = useState(loadLocalOrders);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [trackCode, setTrackCode] = useState("");
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  const loadOrders = async () => {
    const local = loadLocalOrders();
    if (!token) {
      setOrders(local);
      return;
    }

    setOrdersLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/orders/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => []);
      if (res.ok && Array.isArray(data)) {
        const seen = new Set(data.map((o) => o.orderNumber));
        const merged = [
          ...data,
          ...local.filter((o) => !seen.has(o.orderNumber)),
        ];
        setOrders(merged);
      } else {
        setOrders(local);
      }
    } catch {
      setOrders(local);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    const code = trackCode.trim().toUpperCase();
    if (!code) return;

    setTrackLoading(true);
    setTrackError("");
    setTrackedOrder(null);

    try {
      const res = await fetch(
        `${API_URL}/api/orders/track/${encodeURIComponent(code)}`
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const localMatch = loadLocalOrders().find(
          (o) => (o.orderNumber || "").toUpperCase() === code
        );
        if (localMatch) {
          setTrackedOrder(localMatch);
          return;
        }
        throw new Error(data.message || "Order not found");
      }
      setTrackedOrder(data);
    } catch (err) {
      setTrackError(err.message || "Could not look up that order.");
    } finally {
      setTrackLoading(false);
    }
  };

  const openOrdersView = () => {
    setView("orders");
    loadOrders();
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".view-animate",
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [view]);

  const effectiveProfile = {
    ...profile,
    name: user?.name || profile.name,
    phone: user?.phone || profile.phone,
    size: user?.size || profile.size,
    city: user?.city || profile.city,
  };

  const greetingDetails = [
    effectiveProfile.name ? `My name is ${effectiveProfile.name}.` : "",
    effectiveProfile.size ? `Preferred size: ${effectiveProfile.size}.` : "",
    effectiveProfile.city ? `Delivery city: ${effectiveProfile.city}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const whatsappMessage = `Hello House of Althea, I would like to place an order.${
    greetingDetails ? ` ${greetingDetails}` : ""
  }`;

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  const openEdit = () => {
    setDraft(effectiveProfile);
    setView("edit");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = { ...draft, notifications: profile.notifications };
    setProfile(updated);

    if (token && setAuthSession) {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: updated.name,
            phone: updated.phone,
            size: updated.size,
            city: updated.city,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.user) {
          setAuthSession(token, data.user);
        }
      } catch {
        // keep local changes even if offline
      }
    }

    setSavedToast(true);
    setView("main");
    setTimeout(() => setSavedToast(false), 2400);
  };

  const handleAvatarUpload = async (e, saveImmediately = false) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    try {
      const dataUrl = await compressAvatar(file);
      if (saveImmediately) {
        setProfile((prev) => ({ ...prev, avatar: dataUrl }));
        setDraft((prev) => ({ ...prev, avatar: dataUrl }));
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2400);
      } else {
        setDraft((prev) => ({ ...prev, avatar: dataUrl }));
      }
    } catch {
      // ignore invalid image files
    } finally {
      e.target.value = "";
    }
  };

  const toggleNotifications = () => {
    setProfile((prev) => ({ ...prev, notifications: !prev.notifications }));
  };

  const avatarSrc = profile.avatar || hoaLogo;
  const displayName = user?.name || profile.name.trim() || "House of Althea";
  const displayMeta = user?.email
    ? user.email
    : profile.city.trim()
      ? `${profile.city}${profile.size ? ` · Size ${profile.size}` : ""}`
      : "Luxury Ready To Wear";

  return (
    <main
      ref={pageRef}
      id="profile"
      className="min-h-screen bg-[#FFFDF9] pb-28 text-stone-900 md:bg-stone-100 md:px-4 md:py-10 md:pb-16"
    >
      <div className="mx-auto w-full max-w-lg overflow-hidden bg-[#FFFDF9] md:rounded-3xl md:border md:border-stone-200/80 md:shadow-[0_18px_50px_rgba(28,25,23,0.08)]">
        {/* MAIN PROFILE VIEW */}
        {view === "main" && (
          <div className="view-animate">
            {/* Top title */}
            <header className="px-5 pb-3 pt-6">
              <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
                Profile
              </h1>
            </header>

            {savedToast && (
              <div className="mx-5 mb-3 rounded-xl border border-gold/40 bg-[#F8EEDF] px-4 py-2.5 text-center text-xs font-medium text-stone-800">
                Profile details saved for faster WhatsApp ordering.
              </div>
            )}

            {/* Soft gradient hero card */}
            <div className="px-5">
              <div
                className="flex flex-col items-center rounded-2xl border border-stone-200/70 px-6 py-7 text-center"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(248,238,223,0.95) 0%, rgba(255,253,249,1) 100%)",
                }}
              >
                <div className="relative">
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    className="h-20 w-20 rounded-full border-2 border-white object-cover shadow-[0_6px_20px_rgba(201,162,39,0.22)]"
                  />
                  <label
                    aria-label="Upload profile picture"
                    className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-gold text-black shadow-sm transition hover:bg-gold-dark"
                  >
                    <Camera size={12} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, true)}
                      className="hidden"
                    />
                  </label>
                </div>

                <h2 className="mt-3.5 text-2xl font-medium text-stone-900" style={serif}>
                  {displayName}
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">{displayMeta}</p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={openEdit}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-1.5 text-xs font-medium text-stone-800 shadow-sm transition hover:border-gold hover:text-stone-950"
                  >
                    <UserPen size={13} />
                    Edit Profile
                  </button>

                  {!user && (
                    <>
                      <Link
                        to="/login"
                        className="inline-flex items-center rounded-full bg-stone-900 px-4 py-1.5 text-xs font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        className="inline-flex items-center rounded-full border border-gold/60 bg-[#F8EEDF]/60 px-4 py-1.5 text-xs font-medium text-stone-900 transition hover:bg-gold/20"
                      >
                        Register
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Section 1: Discover House of Althea */}
            <section className="mt-7">
              <h3 className="px-5 pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
                Discover House of Althea
              </h3>

              <div className="divide-y divide-stone-200/70">
                <Link to="/shop" className={rowClass}>
                  <Store size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      Shop Collection
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      Explore ready-to-wear &amp; handmade shoes
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>

                <a href={whatsappLink} target="_blank" rel="noreferrer" className={rowClass}>
                  <MessageCircle
                    size={20}
                    strokeWidth={1.6}
                    className="shrink-0 text-gold-dark"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      Order on WhatsApp
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      Personal concierge &amp; custom sizing
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </a>

                <Link to="/wishlist" className={rowClass}>
                  <Heart size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      Manage Wishlist
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      {wishlistCount === 0
                        ? "Pieces you save will appear here"
                        : `${wishlistCount} saved ${wishlistCount === 1 ? "piece" : "pieces"}`}
                    </span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="rounded-full bg-[#F8EEDF] px-2.5 py-0.5 text-[11px] font-semibold text-stone-800">
                      {wishlistCount}
                    </span>
                  )}
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>

                <Link to="/cart" className={rowClass}>
                  <ShoppingBag size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">My Bag</span>
                    <span className="block truncate text-xs text-stone-500">
                      {cartCount === 0
                        ? "Your shopping bag is currently empty"
                        : `${cartCount} ${cartCount === 1 ? "item" : "items"} ready to order`}
                    </span>
                  </span>
                  {cartCount > 0 && (
                    <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold text-stone-900">
                      {cartCount}
                    </span>
                  )}
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>

                <button type="button" onClick={openOrdersView} className={rowClass}>
                  <Truck size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      Orders &amp; Tracking
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      {orders.length === 0
                        ? "Track a code or view order history"
                        : `${orders.length} ${orders.length === 1 ? "order" : "orders"} recorded`}
                    </span>
                  </span>
                  {orders.length > 0 && (
                    <span className="rounded-full bg-[#F8EEDF] px-2.5 py-0.5 text-[11px] font-semibold text-stone-800">
                      {orders.length}
                    </span>
                  )}
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAddressError("");
                    setView("addresses");
                  }}
                  className={rowClass}
                >
                  <MapPin size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      Delivery Addresses
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      {savedAddresses.length === 0
                        ? "Save home or office delivery locations"
                        : `${savedAddresses.length} saved ${
                            savedAddresses.length === 1 ? "address" : "addresses"
                          }`}
                    </span>
                  </span>
                  {savedAddresses.length > 0 && (
                    <span className="rounded-full bg-[#F8EEDF] px-2.5 py-0.5 text-[11px] font-semibold text-stone-800">
                      {savedAddresses.length}
                    </span>
                  )}
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </section>

            {/* Section 2: General */}
            <section className="mt-6">
              <h3 className="px-5 pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
                General
              </h3>

              <div className="divide-y divide-stone-200/70">
                <button type="button" onClick={() => setView("settings")} className={rowClass}>
                  <Settings size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">Settings</span>
                    <span className="block truncate text-xs text-stone-500">
                      Notifications, terms &amp; privacy
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </button>

                <a href={`tel:+${WHATSAPP_NUMBER}`} className={rowClass}>
                  <Phone size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      Help &amp; Support
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      Call +{WHATSAPP_NUMBER}
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </a>

                <button type="button" onClick={() => setView("about")} className={rowClass}>
                  <Info size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-900">
                      About House of Althea
                    </span>
                    <span className="block truncate text-xs text-stone-500">
                      Our story, craft &amp; values
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </section>

            {/* Footer note */}
            <p className="mt-8 px-5 pb-6 text-center text-[11px] text-stone-400">
              Delivery is confirmed personally through WhatsApp.
            </p>
          </div>
        )}

        {/* SETTINGS SUBVIEW */}
        {/* ORDERS & TRACKING VIEW */}
        {view === "orders" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="Orders & Tracking" onBack={() => setView("main")} />

            <div className="space-y-6 px-5 py-6">
              {/* Track by Code */}
              <form
                onSubmit={handleTrackOrder}
                className="rounded-2xl border border-stone-200/80 bg-[#FAF7F2] p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-600">
                  Track Your Order
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                  Enter the tracking code from your checkout confirmation or WhatsApp message.
                </p>

                <div className="mt-3 flex gap-2">
                  <div className="relative flex-1">
                    <Search
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="text"
                      value={trackCode}
                      onChange={(e) => setTrackCode(e.target.value)}
                      placeholder="e.g. HOA-20261229-A1B2"
                      className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-xs uppercase tracking-wider text-stone-900 outline-none placeholder:normal-case placeholder:tracking-normal focus:border-gold"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={trackLoading}
                    className="shrink-0 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-[#F8EEDF] transition hover:bg-gold hover:text-black disabled:opacity-60"
                  >
                    {trackLoading ? "..." : "Track"}
                  </button>
                </div>

                {trackError && (
                  <p className="mt-2.5 text-xs text-red-600">{trackError}</p>
                )}

                {trackedOrder && (() => {
                  const status = trackedOrder.status || "pending";
                  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
                  const stepIdx = ORDER_STATUS_STEPS.indexOf(status);

                  return (
                    <div className="mt-4 rounded-xl border border-stone-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-semibold text-stone-900">
                            {trackedOrder.orderNumber}
                          </p>
                          <p className="mt-0.5 text-[11px] text-stone-500">
                            {trackedOrder.deliveryZone ||
                              (trackedOrder.fulfillment === "pickup"
                                ? "Pickup - In-Store"
                                : "Nationwide Delivery")}
                            {trackedOrder.deliveryEstimate
                              ? ` · ${trackedOrder.deliveryEstimate}`
                              : ""}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-stone-600">{meta.description}</p>

                      {status !== "cancelled" && (
                        <div className="mt-3.5 grid grid-cols-5 gap-1">
                          {ORDER_STATUS_STEPS.map((step, idx) => (
                            <div key={step} className="text-center">
                              <div
                                className={`h-1.5 rounded-full ${
                                  idx <= stepIdx ? "bg-gold" : "bg-stone-200"
                                }`}
                              />
                              <p
                                className={`mt-1 truncate text-[9px] font-medium capitalize ${
                                  idx <= stepIdx ? "text-stone-900" : "text-stone-400"
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-3 border-t border-stone-100 pt-2.5 text-xs">
                        <div className="flex justify-between font-semibold text-stone-900">
                          <span>Total</span>
                          <span className="tabular-nums">
                            ₦{Number(trackedOrder.total || 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </form>

              {/* Order History */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
                  Order History
                </h3>

                {ordersLoading ? (
                  <p className="py-8 text-center text-xs text-stone-400">
                    Loading your orders...
                  </p>
                ) : orders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 px-5 py-10 text-center">
                    <Package size={30} strokeWidth={1.3} className="mx-auto text-stone-300" />
                    <p className="mt-2.5 text-sm font-medium text-stone-700">
                      No orders yet
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      Orders you place at checkout will show up here for easy tracking.
                    </p>
                    <Link
                      to="/shop"
                      className="mt-4 inline-flex rounded-full bg-stone-900 px-5 py-2 text-xs font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black"
                    >
                      Explore Collection
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => {
                      const status = order.status || "pending";
                      const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.pending;
                      const itemCount = (order.items || []).reduce(
                        (sum, item) => sum + (item.qty || 1),
                        0
                      );
                      const createdDate = order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("en-NG", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "";

                      return (
                        <button
                          key={order._id || order.orderNumber}
                          type="button"
                          onClick={() => {
                            setTrackCode(order.orderNumber || "");
                            setTrackedOrder(order);
                            setTrackError("");
                          }}
                          className="w-full rounded-2xl border border-stone-200/80 bg-white p-4 text-left transition hover:border-gold/60"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-xs font-semibold text-stone-900">
                                {order.orderNumber}
                              </p>
                              <p className="mt-0.5 text-[11px] text-stone-500">
                                {createdDate ? `${createdDate} · ` : ""}
                                {itemCount} {itemCount === 1 ? "item" : "items"}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                            <span className="text-stone-500">
                              {order.fulfillment === "pickup"
                                ? "In-Store Pickup"
                                : order.customer?.state || "Delivery"}
                            </span>
                            <span className="font-semibold tabular-nums text-stone-900">
                              ₦{Number(order.total || 0).toLocaleString()}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === "settings" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="Settings" onBack={() => setView("main")} />

            <div className="mt-2 divide-y divide-stone-200/70">
              <button type="button" onClick={openEdit} className={rowClass}>
                <UserPen size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-stone-900">
                    Profile &amp; Sizing
                  </span>
                  <span className="block truncate text-xs text-stone-500">
                    {profile.name || profile.size || profile.city
                      ? [profile.name, profile.size && `Size ${profile.size}`, profile.city]
                          .filter(Boolean)
                          .join(" · ")
                      : "Save name, size & city for WhatsApp orders"}
                  </span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-stone-400" />
              </button>

              {/* Toggle row inspired by reference */}
              <div className="flex items-center gap-4 px-5 py-4">
                <Bell size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-stone-900">Notifications</p>
                  <p className="text-xs text-stone-500">
                    New drop &amp; WhatsApp order updates
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.notifications}
                  aria-label="Toggle notifications"
                  onClick={toggleNotifications}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    profile.notifications ? "bg-gold" : "bg-stone-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                      profile.notifications ? "translate-x-5.5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              <button type="button" onClick={() => setView("terms")} className={rowClass}>
                <FileText size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                <span className="flex-1 text-sm font-medium text-stone-900">
                  Terms and Conditions
                </span>
                <ChevronRight size={17} className="shrink-0 text-stone-400" />
              </button>

              <button type="button" onClick={() => setView("privacy")} className={rowClass}>
                <ShieldCheck size={20} strokeWidth={1.6} className="shrink-0 text-stone-700" />
                <span className="flex-1 text-sm font-medium text-stone-900">
                  Privacy Policy
                </span>
                <ChevronRight size={17} className="shrink-0 text-stone-400" />
              </button>

              <Link to="/admin" className={rowClass}>
                <Store size={20} strokeWidth={1.6} className="shrink-0 text-gold-dark" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-stone-900">
                    Admin Portal
                  </span>
                  <span className="block truncate text-xs text-stone-500">
                    Manage products &amp; store inventory
                  </span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-stone-400" />
              </Link>

              {user && logoutUser && (
                <button
                  type="button"
                  onClick={() => {
                    logoutUser();
                    setView("main");
                  }}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left text-red-600 transition-colors hover:bg-red-50/70"
                >
                  <LogOut size={20} strokeWidth={1.6} className="shrink-0" />
                  <span className="flex-1 text-sm font-medium">Sign Out</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* EDIT PROFILE SUBVIEW */}
        {view === "edit" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="Edit Profile" onBack={() => setView("main")} />

            <form onSubmit={handleSaveProfile} className="space-y-4 px-5 py-6">
              {/* Profile picture upload */}
              <div className="flex flex-col items-center rounded-2xl border border-stone-200/80 bg-[#F8EEDF]/45 px-4 py-5 text-center">
                <div className="relative">
                  <img
                    src={draft.avatar || hoaLogo}
                    alt="Profile preview"
                    className="h-20 w-20 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                  <label
                    aria-label="Choose profile photo"
                    className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-gold text-black shadow-sm transition hover:bg-gold-dark"
                  >
                    <Camera size={12} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, false)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="mt-3 flex items-center gap-2.5">
                  <label className="cursor-pointer rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 transition hover:border-gold">
                    {draft.avatar ? "Change Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, false)}
                      className="hidden"
                    />
                  </label>

                  {draft.avatar && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, avatar: "" }))}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={12} />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs leading-5 text-stone-500">
                Save your details on this device to pre-fill your WhatsApp order messages
                automatically.
              </p>

              <label className="block">
                <span className="text-xs font-medium text-stone-700">Your Name</span>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g. Amara Okafor"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 outline-none transition focus:border-gold"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-stone-700">Phone / WhatsApp</span>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  placeholder="e.g. +234 800 000 0000"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 outline-none transition focus:border-gold"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-stone-700">Preferred Size</span>
                  <input
                    type="text"
                    value={draft.size}
                    onChange={(e) => setDraft({ ...draft, size: e.target.value })}
                    placeholder="e.g. M / EU 40"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 outline-none transition focus:border-gold"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-700">Delivery City</span>
                  <input
                    type="text"
                    value={draft.city}
                    onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                    placeholder="e.g. Lagos"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 outline-none transition focus:border-gold"
                  />
                </label>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setView("main")}
                  className="flex-1 rounded-full border border-stone-300 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-stone-900 py-2.5 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* DELIVERY ADDRESSES SUBVIEW */}
        {view === "addresses" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="Delivery Addresses" onBack={() => setView("main")} />

            <div className="space-y-6 px-5 py-6">
              {!user && (
                <div className="rounded-2xl border border-gold/40 bg-[#F8EEDF]/60 p-4 text-xs text-stone-700">
                  <Link to="/login" className="font-semibold text-stone-900 underline">
                    Sign in
                  </Link>{" "}
                  to sync your saved delivery addresses to your account across devices.
                </div>
              )}

              {addressError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {addressError}
                </div>
              )}

              {savedAddresses.length > 0 && (
                <div className="space-y-3">
                  {savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`rounded-2xl border p-4 transition ${
                        addr.isDefault
                          ? "border-gold/70 bg-[#F8EEDF]/45"
                          : "border-stone-200/80 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-stone-900">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-semibold text-stone-900">
                                <Check size={10} />
                                Default
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-medium text-stone-900">
                            {addr.fullName}
                          </p>
                          <p className="text-xs text-stone-600">{addr.phone}</p>
                          <p className="mt-1 text-xs leading-5 text-stone-600">
                            {addr.street}, {addr.city}
                            {addr.state ? `, ${addr.state}` : ""}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label={`Remove ${addr.label} address`}
                          className="rounded-full p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="mt-3 text-xs font-medium text-gold-dark transition hover:text-stone-900"
                        >
                          Set as default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleAddAddress}
                className="space-y-3 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4"
              >
                <div className="flex items-center gap-2">
                  <Plus size={15} className="text-gold-dark" />
                  <h2 className="text-sm font-semibold text-stone-900">
                    Add New Address
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={addressForm.label}
                    onChange={(e) =>
                      setAddressForm((p) => ({ ...p, label: e.target.value }))
                    }
                    placeholder="Label (e.g. Home)"
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                  <input
                    type="text"
                    required
                    value={addressForm.fullName}
                    onChange={(e) =>
                      setAddressForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                    placeholder="Recipient name"
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>

                <input
                  type="tel"
                  required
                  value={addressForm.phone}
                  onChange={(e) =>
                    setAddressForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="Phone / WhatsApp number"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                />

                <input
                  type="text"
                  required
                  value={addressForm.street}
                  onChange={(e) =>
                    setAddressForm((p) => ({ ...p, street: e.target.value }))
                  }
                  placeholder="Street address & apartment"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm((p) => ({ ...p, city: e.target.value }))
                    }
                    placeholder="City (e.g. Lagos)"
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) =>
                      setAddressForm((p) => ({ ...p, state: e.target.value }))
                    }
                    placeholder="State (optional)"
                    className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={addressSaving}
                  className="w-full rounded-full bg-stone-900 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8EEDF] transition hover:bg-gold hover:text-black disabled:opacity-60"
                >
                  {addressSaving ? "Saving..." : "Save Address"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ABOUT SUBVIEW */}
        {view === "about" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="About House of Althea" onBack={() => setView("main")} />

            <div className="px-5 py-7">
              <div className="text-center">
                <h2 className="text-3xl leading-tight text-stone-900" style={serif}>
                  More Than a Brand.
                  <br />
                  A Home for Handmade Stories.
                </h2>
                <p className="mt-4 text-sm leading-6 text-stone-600">
                  House of Althea is a clothing and footwear brand that celebrates
                  craftsmanship. Our ready-to-wear pieces and handmade shoes are made with
                  care, to be worn often and kept for years.
                </p>
              </div>

              <div className="mt-7 divide-y divide-stone-200/80 rounded-2xl border border-stone-200/80 bg-[#F8EEDF]/50">
                {BELIEFS.map((belief) => (
                  <div key={belief.title} className="px-5 py-4">
                    <h3 className="text-xl text-gold-dark" style={serif}>
                      {belief.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-stone-600">{belief.text}</p>
                  </div>
                ))}
              </div>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3 text-sm font-medium text-black transition hover:bg-gold-dark"
              >
                <MessageCircle size={18} />
                Chat With Our Concierge
              </a>
            </div>
          </div>
        )}

        {/* TERMS SUBVIEW */}
        {view === "terms" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="Terms and Conditions" onBack={() => setView("settings")} />
            <div className="space-y-4 px-5 py-6 text-sm leading-6 text-stone-600">
              <p>
                All orders placed through House of Althea are reviewed and confirmed directly
                via WhatsApp, including sizing, availability, and delivery fees.
              </p>
              <p>
                Handmade and custom-sized pieces may require additional preparation time. Our
                concierge team will share an estimated delivery window before you complete
                payment.
              </p>
              <p>
                If you have questions about an order, reach out to us at +{WHATSAPP_NUMBER}.
              </p>
            </div>
          </div>
        )}

        {/* PRIVACY SUBVIEW */}
        {view === "privacy" && (
          <div className="view-animate min-h-[70vh]">
            <SubHeader title="Privacy Policy" onBack={() => setView("settings")} />
            <div className="space-y-4 px-5 py-6 text-sm leading-6 text-stone-600">
              <p>
                Your profile details (name, phone number, preferred size, and delivery city),
                bag, and wishlist are stored locally in your browser on this device.
              </p>
              <p>
                Information is only shared with House of Althea when you choose to send a
                message through WhatsApp to place or confirm an order.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default Profile;