import { useEffect, useMemo, useState } from "react";
import {
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  Check,
  ChevronLeft,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
} from "lucide-react";
import { API_URL } from "../lib/auth";
import ClothLoader from "./ClothLoader";

const WHATSAPP_NUMBER = "2348066131958";
const serif = { fontFamily: "Cormorant Garamond, serif" };

const getSizesForCategory = (category = "") => {
  const cat = String(category).toLowerCase();
  if (cat === "clothes") return ["XS", "S", "M", "L", "XL", "XXL"];
  if (cat === "shoes") return ["38", "39", "40", "41", "42", "43", "44"];
  return ["One Size"];
};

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
  } = useOutletContext() || {};

  const stateProduct =
    location.state?.product?._id === id ? location.state.product : null;

  const [allProducts, setAllProducts] = useState([]);
  const [fetchDone, setFetchDone] = useState(false);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");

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

  return (
    <main className="min-h-screen bg-[#FFFDF9] pb-28 text-stone-900 md:bg-[#F4F1EA] md:px-6 md:py-10 md:pb-16">
      <div className="mx-auto max-w-4xl bg-[#FFFDF9] md:overflow-hidden md:rounded-[32px] md:border md:border-stone-200/70 md:shadow-[0_20px_60px_rgba(28,25,23,0.08)]">
        {/* Top Floating Controls (mobile) & Desktop Bar */}
        <div className="relative md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
          {/* Image Column */}
          <div className="relative px-4 pt-4 md:p-6">
            {/* Circular Back & Share Buttons */}
            <div className="mb-3 flex items-center justify-between md:mb-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-stone-800 shadow-[0_2px_10px_rgba(0,0,0,0.07)] ring-1 ring-black/5 transition hover:bg-stone-50 active:scale-95"
              >
                <ChevronLeft size={20} strokeWidth={1.8} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-stone-800 shadow-[0_2px_10px_rgba(0,0,0,0.07)] ring-1 ring-black/5 transition hover:bg-stone-50 active:scale-95"
              >
                {copied ? (
                  <>
                    <Check size={16} className="text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-700">
                      Copied
                    </span>
                  </>
                ) : (
                  <Share2 size={17} strokeWidth={1.8} />
                )}
              </button>
            </div>

            {/* Product Image */}
            <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F4F1EA]">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Details Column */}
          <div className="px-5 pt-5 md:flex md:h-full md:flex-col md:justify-center md:px-8 md:py-10">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-stone-900">
                  House of Althea
                  {product.category && (
                    <span className="ml-2 font-normal text-stone-400">
                      · {product.category}
                    </span>
                  )}
                </p>
                <h1
                  className="mt-1 text-2xl font-medium leading-snug text-stone-800 md:text-4xl"
                  style={serif}
                >
                  {product.name}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist?.(product)}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition hover:bg-stone-100 active:scale-95 ${
                  isWishlisted ? "text-red-500" : "text-stone-400"
                }`}
              >
                <Heart
                  size={21}
                  fill={isWishlisted ? "currentColor" : "none"}
                  strokeWidth={1.8}
                />
              </button>
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <p className="text-lg font-semibold text-stone-900 tabular-nums md:text-xl">
                ₦{displayPrice.toLocaleString()}
              </p>
              {cartQty > 1 && (
                <p className="text-xs text-stone-400 tabular-nums">
                  (₦{unitPrice.toLocaleString()} each)
                </p>
              )}
            </div>

            {product.description && (
              <p className="mt-4 text-sm leading-6 text-stone-600">
                {product.description}
              </p>
            )}

            {/* Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Size
                </span>
                <span className="text-xs font-medium text-stone-900">
                  {activeSize}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const isActive = size === activeSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] cursor-pointer rounded-full border px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                        isActive
                          ? "border-stone-900 bg-stone-900 text-[#F8EEDF] shadow-xs"
                          : "border-stone-200 bg-white text-stone-700 hover:border-gold hover:text-stone-950"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Side-by-side Pill CTAs (inspired by reference) */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {cartQty === 0 ? (
                <button
                  type="button"
                  onClick={() => addToCart?.({ ...product, selectedSize: activeSize })}
                  className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-stone-100 px-4 text-sm font-medium text-stone-900 transition hover:bg-stone-200 active:scale-[0.98]"
                >
                  <ShoppingBag size={15} />
                  Add to Bag
                </button>
              ) : (
                <div className="flex h-12 items-center justify-between rounded-full bg-stone-100 px-3 text-stone-900">
                  <button
                    type="button"
                    onClick={() => decreaseQty?.(product)}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-xs transition hover:text-gold active:scale-90"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="text-sm font-semibold tabular-nums">
                    {cartQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => increaseQty?.(product)}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-xs transition hover:text-gold active:scale-90"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-stone-950 px-4 text-sm font-medium text-white transition hover:bg-gold hover:text-black active:scale-[0.98]"
              >
                <MessageCircle size={15} />
                Order Now
              </button>
            </div>

            {cartQty > 0 && (
              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="mt-3 w-full rounded-full border border-stone-200 py-2.5 text-xs font-medium tracking-[0.14em] text-stone-700 transition hover:border-gold hover:text-stone-900"
              >
                GO TO BAG ({cartQty})
              </button>
            )}
          </div>
        </div>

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
      </div>
    </main>
  );
};

export default ProductDetail;
