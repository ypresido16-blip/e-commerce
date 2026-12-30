import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  ShoppingBag,
  ShoppingCart,
  Star,
  Truck,
  X,
} from "lucide-react";
import { API_URL } from "../lib/auth";
import { calculateDelivery } from "../lib/orders";
import ClothLoader from "./ClothLoader";

const RECENTLY_VIEWED_KEY = "hoa-recently-viewed";
const WHATSAPP_NUMBER = "2348066131958";
const serif = { fontFamily: "Cormorant Garamond, serif" };

const getSizesForCategory = (category = "") => {
  const cat = String(category).toLowerCase();
  if (cat === "clothes") return ["XS", "S", "M", "L", "XL", "XXL"];
  if (cat === "shoes") return ["38", "39", "40", "41", "42", "43", "44"];
  return ["One Size"];
};

const CLOTHES_SIZES = [
  { ng: "S", uk: "8", eu: "36", us: "4", chest: '33–35"', waist: '26–28"' },
  { ng: "M", uk: "10–12", eu: "38–40", us: "6–8", chest: '36–38"', waist: '29–31"' },
  { ng: "L", uk: "14", eu: "42", us: "10", chest: '39–41"', waist: '32–34"' },
  { ng: "XL", uk: "16", eu: "44", us: "12", chest: '42–44"', waist: '35–37"' },
  { ng: "XXL", uk: "18", eu: "46", us: "14", chest: '45–47"', waist: '38–40"' },
];

const SHOE_SIZES = [
  { ng: "38", uk: "5", eu: "38", us: "7", cm: "24.0 cm" },
  { ng: "39", uk: "6", eu: "39", us: "8", cm: "24.5 cm" },
  { ng: "40", uk: "6.5", eu: "40", us: "8.5", cm: "25.5 cm" },
  { ng: "41", uk: "7", eu: "41", us: "9", cm: "26.0 cm" },
  { ng: "42", uk: "8", eu: "42", us: "9.5", cm: "27.0 cm" },
  { ng: "43", uk: "9", eu: "43", us: "10", cm: "27.5 cm" },
  { ng: "44", uk: "9.5", eu: "44", us: "11", cm: "28.5 cm" },
  { ng: "45", uk: "10.5", eu: "45", us: "12", cm: "29.0 cm" },
];

const ProductDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    cart = [],
    addToCart,
    increaseQty,
    decreaseQty,
    wishlist = [],
    toggleWishlist,
    token = "",
    user = null,
  } = useOutletContext() || {};

  const stateProduct =
    location.state?.product?._id === id ? location.state.product : null;

  const [allProducts, setAllProducts] = useState([]);
  const [fetchDone, setFetchDone] = useState(false);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [expandDesc, setExpandDesc] = useState(false);
  const [pendingQty, setPendingQty] = useState(1);

  // Gallery state (scoped per product id so switching products resets cleanly)
  const [gallerySelection, setGallerySelection] = useState({ id, idx: 0 });
  const touchStartX = useRef(0);

  // Size Guide Modal state
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeTab, setSizeTab] = useState("clothes");

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewMsg, setReviewMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_URL}/api/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load product");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setAllProducts(Array.isArray(data) ? data : []);
        setFetchDone(true);
      })
      .catch(() => {
        if (!cancelled) {
          setFetchFailed(true);
          setFetchDone(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loadReviews = useCallback(async () => {
    if (!id) return;
    setReviewsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${id}/reviews`);
      if (!res.ok) return;
      const data = await res.json();
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setAverageRating(Number(data.averageRating) || 0);
      setTotalReviews(Number(data.totalReviews) || 0);
    } catch {
      // ignore review fetch errors
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    fetch(`${API_URL}/api/products/${id}/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setAverageRating(Number(data.averageRating) || 0);
        setTotalReviews(Number(data.totalReviews) || 0);
      })
      .catch(() => {
        // ignore review fetch errors
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const fetchedProduct = useMemo(
    () => allProducts.find((item) => item._id === id) || null,
    [allProducts, id]
  );

  const product = fetchedProduct || stateProduct;
  const availableSizes = useMemo(
    () => getSizesForCategory(product?.category),
    [product?.category]
  );
  const activeSize = availableSizes.includes(selectedSize)
    ? selectedSize
    : availableSizes.includes("M")
      ? "M"
      : availableSizes.includes("41")
        ? "41"
        : availableSizes[0];
  const loading = !product && !fetchDone;
  const error =
    !product && fetchDone
      ? fetchFailed
        ? "Could not load this product. Please try again."
        : "Product not found."
      : "";

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image];
    return Array.from(new Set(list.filter(Boolean)));
  }, [product]);

  const activeImageIdx = gallerySelection.id === id ? gallerySelection.idx : 0;
  const safeImageIdx = activeImageIdx < gallery.length ? activeImageIdx : 0;
  const setActiveImageIdx = (updater) => {
    setGallerySelection((prev) => {
      const current = prev.id === id ? prev.idx : 0;
      const next = typeof updater === "function" ? updater(current) : updater;
      return { id, idx: next };
    });
  };

  const similarProducts = useMemo(() => {
    if (!product || allProducts.length === 0) return [];
    const sameCategory = allProducts.filter(
      (item) =>
        item._id !== product._id &&
        (item.category || "Others") === (product.category || "Others")
    );
    const others = allProducts.filter(
      (item) =>
        item._id !== product._id &&
        (item.category || "Others") !== (product.category || "Others")
    );
    return [...sameCategory, ...others].slice(0, 6);
  }, [allProducts, product]);

  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    if (!product?._id) return;
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(parsed) ? parsed : [];
      const withoutCurrent = list.filter((item) => item?._id !== product._id);
      setRecentlyViewed(withoutCurrent.slice(0, 4));

      const snapshot = {
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      };
      const updated = [snapshot, ...withoutCurrent].slice(0, 6);
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors (e.g. private browsing quota)
    }
  }, [product]);

  const cartQty = product
    ? cart.find((item) => item._id === product._id)?.qty || 0
    : 0;

  const isWishlisted = product
    ? wishlist.some((item) => item._id === product._id)
    : false;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: product?.name || "House of Althea",
      text: product?.name
        ? `Check out ${product.name} at House of Althea`
        : "Check out this piece at House of Althea",
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // User cancelled share or clipboard blocked
    }
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;
    const qty = cartQty > 0 ? cartQty : 1;
    const price = Number(product.price) || 0;
    const total = price * qty;
    const sizeLine = activeSize ? `\nSize: ${activeSize}` : "";

    const message = `Hello House of Althea, I would like to order:

Product: ${product.name}${sizeLine}
Quantity: ${qty}
Price: ₦${price.toLocaleString()}
Total: ₦${total.toLocaleString()}

Link: ${window.location.href}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;
    setReviewMsg({ text: "", type: "" });

    try {
      setReviewSaving(true);
      const res = await fetch(`${API_URL}/api/products/${id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not submit review");
      }

      setReviewComment("");
      setReviewMsg({ text: "Thank you! Your review has been published.", type: "success" });
      await loadReviews();
    } catch (err) {
      setReviewMsg({ text: err.message || "Failed to submit review", type: "error" });
    } finally {
      setReviewSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFDF9]">
        <ClothLoader />
      </div>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FFFDF9] px-5 text-center">
        <ShoppingBag size={42} strokeWidth={1.1} className="mb-4 text-stone-300" />
        <h1 className="text-3xl text-stone-900" style={serif}>
          {error || "Product not found"}
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          This piece may have been removed or is temporarily unavailable.
        </p>
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="mt-6 rounded-full bg-stone-900 px-7 py-3 text-xs font-medium tracking-[0.16em] text-[#F8EEDF] transition hover:bg-gold hover:text-black"
        >
          BACK TO SHOP
        </button>
      </main>
    );
  }

  const unitPrice = Number(product.price) || 0;
  const displayPrice = cartQty > 0 ? unitPrice * cartQty : unitPrice;
  const hasStockField = typeof product.stock === "number";
  const isOutOfStock = hasStockField && product.stock <= 0;
  const isLowStock = hasStockField && product.stock > 0 && product.stock <= 3;
  const productColors = Array.isArray(product.colors)
    ? product.colors.filter(Boolean).slice(0, 6)
    : [];
  const activeColor =
    selectedColor && productColors.includes(selectedColor)
      ? selectedColor
      : productColors[0] || "";
  const effectiveQty = cartQty > 0 ? cartQty : pendingQty;
  const buttonTotal = unitPrice * effectiveQty;

  const handleStickyAddToBag = () => {
    if (isOutOfStock) return;
    if (cartQty === 0) {
      for (let i = 0; i < pendingQty; i += 1) {
        addToCart?.({ ...product, selectedSize: activeSize });
      }
      setPendingQty(1);
    } else {
      navigate("/cart");
    }
  };

  return (
    <main className="min-h-screen bg-[#FFFDF9] pb-32 text-stone-900 md:bg-[#F4F1EA] md:px-6 md:py-10 md:pb-16">
      <div className="mx-auto max-w-4xl bg-[#FFFDF9] md:overflow-hidden md:rounded-[32px] md:border md:border-stone-200/70 md:shadow-[0_20px_60px_rgba(28,25,23,0.08)]">
        <div className="relative md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
          {/* Image Gallery Column (edge-to-edge on mobile with floating buttons) */}
          <div className="relative md:p-6">
            {/* Floating Circular Top Buttons */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 md:p-9">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-stone-800 shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-xs transition hover:bg-white active:scale-95"
              >
                <ChevronLeft size={20} strokeWidth={1.8} />
              </button>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist?.(product)}
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-xs transition hover:bg-white active:scale-95 ${
                    isWishlisted ? "text-gold-dark" : "text-stone-700"
                  }`}
                >
                  <Heart
                    size={19}
                    fill={isWishlisted ? "currentColor" : "none"}
                    strokeWidth={1.8}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  aria-label="Open bag"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-stone-800 shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-xs transition hover:bg-white active:scale-95"
                >
                  <ShoppingCart size={18} strokeWidth={1.8} />
                  {cartQty > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-black">
                      {cartQty}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="hidden h-10 items-center justify-center gap-1.5 rounded-full bg-white/95 px-3 text-stone-800 shadow-[0_4px_14px_rgba(0,0,0,0.12)] backdrop-blur-xs transition hover:bg-white active:scale-95 md:flex"
                >
                  {copied ? (
                    <Check size={16} className="text-emerald-600" />
                  ) : (
                    <Share2 size={16} strokeWidth={1.8} />
                  )}
                </button>
              </div>
            </div>

            {/* Swipeable Main Product Image */}
            <div
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (gallery.length <= 1) return;
                const diff = touchStartX.current - e.changedTouches[0].clientX;
                if (diff > 40) {
                  setActiveImageIdx((prev) => (prev + 1) % gallery.length);
                } else if (diff < -40) {
                  setActiveImageIdx(
                    (prev) => (prev - 1 + gallery.length) % gallery.length
                  );
                }
              }}
              className="relative aspect-[4/5] w-full overflow-hidden bg-[#F2ECE1] md:rounded-2xl"
            >
              <img
                src={gallery[safeImageIdx]}
                alt={`${product.name} view ${safeImageIdx + 1}`}
                className={`h-full w-full object-cover object-center transition duration-300 ${
                  isOutOfStock ? "opacity-70 grayscale-[20%]" : ""
                }`}
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx(
                        (prev) => (prev - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-2.5 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow-sm backdrop-blur-xs transition hover:bg-white md:flex"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                    }
                    aria-label="Next photo"
                    className="absolute right-2.5 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow-sm backdrop-blur-xs transition hover:bg-white md:flex"
                  >
                    <ChevronRight size={16} />
                  </button>

                  {/* Elongated active dot indicators */}
                  <div className="absolute inset-x-0 bottom-10 z-10 flex items-center justify-center gap-1.5 md:bottom-4">
                    {gallery.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === safeImageIdx
                            ? "w-6 bg-gold shadow-xs"
                            : "w-1.5 bg-white/75"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Strip (desktop) */}
            {gallery.length > 1 && (
              <div className="mt-3 hidden gap-2.5 overflow-x-auto pb-1 md:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === safeImageIdx
                        ? "border-gold ring-2 ring-gold/25"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Overlapping Rounded Bottom Sheet Details Column */}
          <div className="relative z-10 -mt-7 rounded-t-[28px] bg-[#FFFDF9] px-5 pt-6 md:mt-0 md:flex md:h-full md:flex-col md:justify-center md:rounded-none md:px-8 md:py-10">
            {/* Row 1: Category micro-label & Star Rating */}
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                {[product.category || "Collection", product.fabric]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <a
                href="#reviews"
                className="inline-flex shrink-0 items-center gap-1 text-xs text-stone-600 transition hover:text-stone-900"
              >
                <Star size={13} className="text-gold" fill="currentColor" />
                <span className="font-semibold text-stone-900 tabular-nums">
                  {totalReviews > 0 ? averageRating.toFixed(1) : "New"}
                </span>
                <span className="text-stone-400">
                  ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
                </span>
              </a>
            </div>

            {/* Row 2: Product Name & Accent Price */}
            <div className="mt-1.5 flex items-start justify-between gap-3">
              <h1
                className="min-w-0 text-2xl font-semibold leading-tight text-stone-900 md:text-3xl"
                style={serif}
              >
                {product.name}
              </h1>

              <div className="shrink-0 text-right">
                <p className="text-xl font-bold tabular-nums text-gold-dark md:text-2xl">
                  ₦{displayPrice.toLocaleString()}
                </p>
                {isOutOfStock ? (
                  <span className="mt-0.5 inline-block rounded-full bg-stone-900 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#F8EEDF]">
                    Out of Stock
                  </span>
                ) : isLowStock ? (
                  <span className="mt-0.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[9px] font-semibold text-amber-800">
                    {product.stock} left
                  </span>
                ) : null}
              </div>
            </div>

            {/* Color Selector (only when real colors exist) */}
            {productColors.length > 0 && (
              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-700">
                  Color :{" "}
                  <strong className="font-semibold text-stone-900">
                    {activeColor}
                  </strong>
                </span>
                <div className="flex items-center gap-2">
                  {productColors.map((color) => {
                    const active = color === activeColor;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        aria-label={`Select color ${color}`}
                        className={`h-7 w-7 rounded-full border transition ${
                          active
                            ? "border-gold ring-2 ring-gold ring-offset-2"
                            : "border-stone-300"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector + Size Guide */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-700">
                  Size : <strong className="text-stone-900">{activeSize}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSizeTab(
                      product?.category === "Shoes" ? "shoes" : "clothes"
                    );
                    setSizeGuideOpen(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 underline underline-offset-4 transition hover:text-stone-900"
                >
                  <Ruler size={12} className="text-gold-dark" />
                  Size Guide
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const isActive = size === activeSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[52px] cursor-pointer rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition active:scale-95 ${
                        isActive
                          ? "border-stone-900 bg-stone-900 text-[#F8EEDF] shadow-xs"
                          : "border-stone-200 bg-[#F7F4EE] text-stone-700 hover:border-gold hover:text-stone-950"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description with Read more / Show less */}
            {product.description && (
              <div className="mt-5">
                <p
                  className={`text-sm leading-6 text-stone-600 ${
                    expandDesc ? "" : "line-clamp-3"
                  }`}
                >
                  {product.description}
                </p>
                {product.description.length > 120 && (
                  <button
                    type="button"
                    onClick={() => setExpandDesc((prev) => !prev)}
                    className="mt-1 text-xs font-semibold text-gold-dark hover:underline"
                  >
                    {expandDesc ? "Show less" : "Read more"}
                  </button>
                )}
              </div>
            )}

            {/* 3-Column Trust / Perks Strip */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {[
                { Icon: Truck, label: "Fast delivery" },
                { Icon: RotateCcw, label: "Easy sizing" },
                { Icon: BadgeCheck, label: "100% handmade" },
              ].map(({ Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-stone-200/70 bg-[#F7F4EE] px-2 py-3 text-center"
                >
                  <Icon size={17} className="text-gold-dark" strokeWidth={1.9} />
                  <span className="text-[11px] font-medium text-stone-700">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Desktop Action Row */}
            <div className="mt-6 hidden items-center gap-3 md:flex">
              {!isOutOfStock && (
                <div className="flex h-12 shrink-0 items-center gap-3 rounded-full border border-stone-200 bg-white px-3 text-stone-900">
                  <button
                    type="button"
                    onClick={() =>
                      cartQty > 0
                        ? decreaseQty?.({ ...product, selectedSize: activeSize })
                        : setPendingQty((q) => Math.max(1, q - 1))
                    }
                    aria-label="Decrease quantity"
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-stone-100"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-[16px] text-center text-sm font-semibold tabular-nums">
                    {effectiveQty}
                  </span>
                  <button
                    type="button"
                    disabled={hasStockField && effectiveQty >= product.stock}
                    onClick={() =>
                      cartQty > 0
                        ? increaseQty?.({ ...product, selectedSize: activeSize })
                        : setPendingQty((q) => q + 1)
                    }
                    aria-label="Increase quantity"
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-stone-100 disabled:opacity-35"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleStickyAddToBag}
                className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition active:scale-[0.98] ${
                  isOutOfStock
                    ? "cursor-not-allowed bg-stone-200 text-stone-500"
                    : "bg-gold text-black hover:bg-gold-dark"
                }`}
              >
                <ShoppingBag size={16} />
                {isOutOfStock
                  ? "Out of Stock"
                  : cartQty > 0
                    ? `View Bag · ₦${buttonTotal.toLocaleString()}`
                    : `Add to Bag · ₦${buttonTotal.toLocaleString()}`}
              </button>
            </div>

            {/* Direct WhatsApp Concierge Option */}
            {!isOutOfStock && (
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-white text-xs font-semibold tracking-wide text-stone-800 transition hover:border-gold hover:text-stone-950"
              >
                <MessageCircle size={15} className="text-gold-dark" />
                Order Directly on WhatsApp
              </button>
            )}

            {/* Upfront Lagos & Nationwide Delivery Estimate */}
            <div className="mt-4 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-3.5 text-xs text-stone-700">
              <div className="mb-2 flex items-center gap-2 font-semibold text-stone-900">
                <Truck size={14} className="text-gold-dark" />
                <span>Estimated Delivery</span>
              </div>
              <div className="space-y-1.5">
                {[
                  { label: "Lagos", ...calculateDelivery("Lagos") },
                  { label: "Southwest & Abuja", ...calculateDelivery("Abuja") },
                  { label: "Nationwide", ...calculateDelivery("Rivers") },
                  { label: "In-Store Pickup", ...calculateDelivery("", "pickup") },
                ].map((opt) => (
                  <div
                    key={opt.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-stone-600">
                      {opt.label}{" "}
                      <span className="text-stone-400">· {opt.estimate}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-stone-900 tabular-nums">
                      {opt.fee === 0 ? "Free" : `₦${opt.fee.toLocaleString()}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Purchase Bar (Mobile) */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/80 bg-[#FFFDF9]/95 px-4 py-3 backdrop-blur-md md:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-3">
            {!isOutOfStock && (
              <div className="flex h-12 shrink-0 items-center gap-2.5 rounded-full border border-stone-200 bg-white px-2.5 text-stone-900 shadow-xs">
                <button
                  type="button"
                  onClick={() =>
                    cartQty > 0
                      ? decreaseQty?.({ ...product, selectedSize: activeSize })
                      : setPendingQty((q) => Math.max(1, q - 1))
                  }
                  aria-label="Decrease quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full active:bg-stone-100"
                >
                  <Minus size={14} />
                </button>
                <span className="min-w-[16px] text-center text-sm font-semibold tabular-nums">
                  {effectiveQty}
                </span>
                <button
                  type="button"
                  disabled={hasStockField && effectiveQty >= product.stock}
                  onClick={() =>
                    cartQty > 0
                      ? increaseQty?.({ ...product, selectedSize: activeSize })
                      : setPendingQty((q) => q + 1)
                  }
                  aria-label="Increase quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full active:bg-stone-100 disabled:opacity-35"
                >
                  <Plus size={14} />
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleStickyAddToBag}
              className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold shadow-sm transition active:scale-[0.98] ${
                isOutOfStock
                  ? "cursor-not-allowed bg-stone-200 text-stone-500"
                  : "bg-gold text-black hover:bg-gold-dark"
              }`}
            >
              <ShoppingCart size={16} />
              {isOutOfStock
                ? "Out of Stock"
                : cartQty > 0
                  ? `View Bag · ₦${buttonTotal.toLocaleString()}`
                  : `Add to Bag · ₦${buttonTotal.toLocaleString()}`}
            </button>
          </div>
        </div>

        {/* Customer Reviews & Ratings */}
        <section
          id="reviews"
          className="mt-8 border-t border-stone-100 px-5 pt-7 md:px-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-medium text-stone-900" style={serif}>
                Customer Reviews
              </h2>
              <p className="text-xs text-stone-500">
                {totalReviews > 0
                  ? `${averageRating.toFixed(1)} out of 5 · Based on ${totalReviews} ${
                      totalReviews === 1 ? "review" : "reviews"
                    }`
                  : "Be the first to share your thoughts on this piece."}
              </p>
            </div>
          </div>

          {/* Write a Review Form */}
          <div className="mt-4 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4 sm:p-5">
            {token && user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-stone-700">
                    Your Rating as {user.name}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 text-gold transition hover:scale-110"
                      >
                        <Star
                          size={18}
                          fill={star <= reviewRating ? "currentColor" : "none"}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  required
                  minLength={3}
                  maxLength={800}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how it fits, feels, or looks..."
                  className="w-full resize-none rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-gold"
                />

                {reviewMsg.text && (
                  <p
                    className={`text-xs font-medium ${
                      reviewMsg.type === "error"
                        ? "text-red-600"
                        : "text-emerald-700"
                    }`}
                  >
                    {reviewMsg.text}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={reviewSaving}
                    className="rounded-full bg-stone-900 px-5 py-2 text-xs font-semibold text-[#F8EEDF] transition hover:bg-gold hover:text-black disabled:opacity-60"
                  >
                    {reviewSaving ? "Posting..." : "Submit Review"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-stone-600">
                  Sign in with your customer account to rate and review this item.
                </p>
                <Link
                  to="/login"
                  className="rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black"
                >
                  Sign In to Review
                </Link>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="mt-4 space-y-3">
            {reviewsLoading ? (
              <p className="text-xs text-stone-400">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-stone-400">No reviews yet.</p>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="rounded-2xl border border-stone-100 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-stone-900">
                        {rev.userName}
                      </span>
                      {rev.verifiedBuyer && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          <BadgeCheck size={12} />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-stone-400">
                      {rev.createdAt
                        ? new Date(rev.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-0.5 text-gold">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={12}
                        fill={star <= rev.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {rev.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Similar Suggestions */}
        {similarProducts.length > 0 && (
          <section className="mt-8 border-t border-stone-100 px-5 pb-8 pt-6 md:px-6">
            <h2 className="mb-4 text-[15px] font-semibold text-stone-900">
              Similar Suggestions
            </h2>

            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-4">
              {similarProducts.slice(0, 4).map((item) => {
                const wishlisted = wishlist.some((w) => w._id === item._id);
                return (
                  <article
                    key={item._id}
                    className="w-[46%] shrink-0 snap-start md:w-auto"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        navigate(`/product/${item._id}`, {
                          state: { product: item },
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/product/${item._id}`, {
                            state: { product: item },
                          });
                        }
                      }}
                      className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-[#F4F1EA]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist?.(item);
                        }}
                        aria-label={
                          wishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                        className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 backdrop-blur-xs transition hover:bg-white ${
                          wishlisted ? "text-red-500" : "text-stone-500"
                        }`}
                      >
                        <Heart
                          size={14}
                          fill={wishlisted ? "currentColor" : "none"}
                        />
                      </button>
                    </div>
                    <p className="mt-2 truncate text-xs font-medium text-stone-800">
                      {item.name}
                    </p>
                    <p className="text-xs font-semibold text-stone-500 tabular-nums">
                      ₦{Number(item.price).toLocaleString()}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="mt-2 border-t border-stone-100 px-5 pb-8 pt-6 md:px-6">
            <h2 className="mb-4 text-[15px] font-semibold text-stone-900">
              Recently Viewed
            </h2>

            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-4">
              {recentlyViewed.map((item) => {
                const wishlisted = wishlist.some((w) => w._id === item._id);
                return (
                  <article
                    key={item._id}
                    className="group flex w-[46%] shrink-0 snap-start flex-col rounded-2xl border border-stone-200/75 bg-[#FFFDF9] p-2 shadow-[0_6px_18px_rgba(28,25,23,0.06)] transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(28,25,23,0.1)] md:w-auto md:p-2.5"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        navigate(`/product/${item._id}`, {
                          state: { product: item },
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/product/${item._id}`, {
                            state: { product: item },
                          });
                        }
                      }}
                      className="relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-[#F2ECE1]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist?.(item);
                        }}
                        aria-label={
                          wishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                        className={`absolute right-2 top-2 z-10 rounded-full bg-white/85 p-2 transition-colors hover:bg-white ${
                          wishlisted ? "text-red-500" : "text-stone-500"
                        }`}
                      >
                        <Heart
                          size={15}
                          fill={wishlisted ? "currentColor" : "none"}
                        />
                      </button>
                    </div>
                    <div className="px-1 pb-0.5 pt-2.5">
                      <p className="truncate font-mono text-[9px] uppercase tracking-[0.18em] text-gold-dark">
                        {item.category || "Atelier"}
                      </p>
                      <p
                        className="mt-0.5 truncate text-base text-stone-900 transition group-hover:text-gold-dark"
                        style={{ fontFamily: "Cormorant Garamond, serif" }}
                      >
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-stone-700 tabular-nums">
                        ₦{Number(item.price).toLocaleString()}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Size Guide Modal (Nigerian / UK / EU) */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
          onClick={() => setSizeGuideOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-stone-200 bg-[#FFFDF9] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                  House of Althea
                </p>
                <h2 className="text-2xl font-semibold text-stone-900" style={serif}>
                  Size Guide (NG / UK / EU)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition hover:bg-stone-200"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-4 flex gap-2">
              {[
                { id: "clothes", label: "Clothing" },
                { id: "shoes", label: "Footwear" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSizeTab(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    sizeTab === tab.id
                      ? "bg-stone-900 text-[#F8EEDF]"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-4 overflow-x-auto">
              {sizeTab === "clothes" ? (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="py-2.5 pr-3">NG</th>
                      <th className="py-2.5 pr-3">UK</th>
                      <th className="py-2.5 pr-3">EU</th>
                      <th className="py-2.5 pr-3">US</th>
                      <th className="py-2.5 pr-3">Chest / Bust</th>
                      <th className="py-2.5">Waist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-800">
                    {CLOTHES_SIZES.map((row) => (
                      <tr key={row.ng}>
                        <td className="py-2.5 pr-3 font-semibold text-gold-dark">
                          {row.ng}
                        </td>
                        <td className="py-2.5 pr-3">{row.uk}</td>
                        <td className="py-2.5 pr-3">{row.eu}</td>
                        <td className="py-2.5 pr-3">{row.us}</td>
                        <td className="py-2.5 pr-3">{row.chest}</td>
                        <td className="py-2.5">{row.waist}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="py-2.5 pr-3">NG</th>
                      <th className="py-2.5 pr-3">UK</th>
                      <th className="py-2.5 pr-3">EU</th>
                      <th className="py-2.5 pr-3">US</th>
                      <th className="py-2.5">Foot Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-800">
                    {SHOE_SIZES.map((row) => (
                      <tr key={row.ng}>
                        <td className="py-2.5 pr-3 font-semibold text-gold-dark">
                          {row.ng}
                        </td>
                        <td className="py-2.5 pr-3">{row.uk}</td>
                        <td className="py-2.5 pr-3">{row.eu}</td>
                        <td className="py-2.5 pr-3">{row.us}</td>
                        <td className="py-2.5">{row.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-stone-500">
              Need a custom fit? Tap <strong>Order Now</strong> to share your exact measurements with our Lagos atelier on WhatsApp.
            </p>
          </div>
        </div>
      )}
    </main>
  );
};

export default ProductDetail;
