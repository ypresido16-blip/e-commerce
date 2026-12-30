import { useRef, useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Plus,
  Minus,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import gsap from "gsap";

const getSizesForCategory = (category = "") => {
  const cat = String(category).toLowerCase();
  if (cat === "clothes") return ["XS", "S", "M", "L", "XL", "XXL"];
  if (cat === "shoes") return ["38", "39", "40", "41", "42", "43", "44"];
  return ["One Size"];
};

const RECENTLY_VIEWED_KEY = "hoa-recently-viewed";

const recordRecentlyViewed = (product) => {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(list) ? list : [];
    const withoutCurrent = safeList.filter((item) => item?._id !== product?._id);
    const entry = {
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category || "Others",
    };
    localStorage.setItem(
      RECENTLY_VIEWED_KEY,
      JSON.stringify([entry, ...withoutCurrent].slice(0, 8))
    );
  } catch {
    // ignore storage errors
  }
};

const ProductCard = ({
  product,
  onAddToCart,
  decreaseQty,
  increaseQty,
  cartQty,
  onOrder,
  isWishlisted,
  toggleWishlist,
}) => {
  const navigate = useNavigate();
  const originalPrice = Number(product.price);
  const totalPrice = originalPrice * cartQty;

  const hasStockField = typeof product.stock === "number";
  const isOutOfStock = hasStockField && product.stock <= 0;
  const isLowStock = hasStockField && product.stock > 0 && product.stock <= 3;
  const swatches = useMemo(
    () =>
      Array.isArray(product.colors)
        ? product.colors.filter(Boolean).slice(0, 4)
        : [],
    [product.colors]
  );

  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [qvImageIdx, setQvImageIdx] = useState(0);
  const availableSizes = useMemo(
    () => getSizesForCategory(product.category),
    [product.category]
  );
  const [selectedSize, setSelectedSize] = useState(() => availableSizes[0] || "One Size");

  const gallery = useMemo(() => {
    const list =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : [product.image];
    return Array.from(new Set(list.filter(Boolean)));
  }, [product.image, product.images]);

  const openDetail = () => {
    recordRecentlyViewed(product);
    navigate(`/product/${product._id}`, { state: { product } });
  };

  const handleOrder = () => {
    onOrder(product, cartQty, totalPrice);
  };

  // phone buttons: the pill splits into minus, count and plus
  const holderRef = useRef(null);
  const pillRef = useRef(null);
  const wordsRef = useRef(null);
  const countRef = useRef(null);
  const minusRef = useRef(null);
  const plusRef = useRef(null);
  const modalCardRef = useRef(null);
  const inCart = cartQty > 0;
  const firstTime = useRef(true);

  useEffect(() => {
    // on desktop this phone button is hidden, so there is nothing to animate
    if (!holderRef.current || holderRef.current.offsetWidth === 0) return;

    // when the page first loads, show the right state at once, without moving
    const duration = firstTime.current ? 0 : 0.45;
    firstTime.current = false;

    const ease = inCart ? "back.out(1.4)" : "power3.inOut";
    const options = { duration, ease, overwrite: "auto" };

    // pill shrinks into a circle, its words fade, the count fades in
    gsap.to(pillRef.current, {
      width: inCart ? 36 : holderRef.current.offsetWidth,
      ...options,
    });
    gsap.to(wordsRef.current, { opacity: inCart ? 0 : 1, duration: duration ? 0.25 : 0, overwrite: "auto" });
    gsap.to(countRef.current, { opacity: inCart ? 1 : 0, duration: duration ? 0.3 : 0, delay: inCart && duration ? 0.15 : 0, overwrite: "auto" });

    // minus and plus slide out from under it
    gsap.to(minusRef.current, {
      x: inCart ? -42 : 0,
      scale: inCart ? 1 : 0.6,
      opacity: inCart ? 1 : 0,
      pointerEvents: inCart ? "auto" : "none",
      ...options,
    });
    gsap.to(plusRef.current, {
      x: inCart ? 42 : 0,
      scale: inCart ? 1 : 0.6,
      opacity: inCart ? 1 : 0,
      pointerEvents: inCart ? "auto" : "none",
      ...options,
    });
  }, [inCart]);

  // Quick-view modal entrance + Escape key
  useEffect(() => {
    if (!quickViewOpen) return;

    if (modalCardRef.current) {
      gsap.fromTo(
        modalCardRef.current,
        { y: 24, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.28, ease: "power3.out", clearProps: "transform" }
      );
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") setQuickViewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [quickViewOpen]);

  const openQuickView = (e) => {
    e.stopPropagation();
    recordRecentlyViewed(product);
    setQvImageIdx(0);
    setSelectedSize(availableSizes[0] || "One Size");
    setQuickViewOpen(true);
  };

  return (
    <>
      <div className="product-card group flex w-[46%] shrink-0 snap-start flex-col rounded-2xl border border-stone-200/75 bg-[#FFFDF9] p-2 shadow-[0_6px_18px_rgba(28,25,23,0.06)] transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(28,25,23,0.1)] md:w-auto md:p-2.5">

        {/* Picture: rounded soft-tinted frame inside card */}
        <div
          role="button"
          tabIndex={0}
          onClick={openDetail}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openDetail();
            }
          }}
          className="relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-[#F2ECE1]"
        >

          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
              isOutOfStock ? "opacity-65 grayscale-[25%]" : ""
            }`}
          />

          {/* Honest stock indicator (only when real stock count exists) */}
          {isOutOfStock && (
            <span className="pointer-events-none absolute left-2 bottom-12 z-10 rounded-full bg-stone-900/90 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#F8EEDF] md:bottom-2 md:left-2">
              Out of Stock
            </span>
          )}
          {!isOutOfStock && isLowStock && (
            <span className="pointer-events-none absolute left-2 bottom-12 z-10 rounded-full bg-[#F8EEDF]/95 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-stone-900 shadow-xs ring-1 ring-gold/40 md:bottom-12">
              {product.stock} left
            </span>
          )}

          {/* Quick View */}
          <button
            type="button"
            onClick={openQuickView}
            aria-label={`Quick view ${product.name}`}
            className="absolute left-2 top-2 z-10 rounded-full bg-white/85 p-2 text-stone-700 transition hover:bg-white hover:text-black lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
          >
            <Eye size={15} />
          </button>

          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute right-2 top-2 z-10 rounded-full bg-white/85 p-2 transition-colors hover:bg-white ${
              isWishlisted ? "text-red-500" : "text-stone-500"
            }`}
          >
            <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
          </button>

          {/* PHONE: pill that splits into minus, count and plus */}
          <div
            ref={holderRef}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2 bottom-2 flex h-9 justify-center md:hidden"
          >
            <button
              ref={minusRef}
              onClick={() => decreaseQty(product)}
              aria-label="Decrease quantity"
              className="absolute top-0 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black text-white shadow-md"
              style={{ left: "calc(50% - 18px)", opacity: 0, transform: "scale(0.6)", pointerEvents: "none" }}
            >
              <Minus size={16} />
            </button>

            <button
              ref={plusRef}
              onClick={() => increaseQty(product)}
              aria-label="Increase quantity"
              className="absolute top-0 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black shadow-md"
              style={{ left: "calc(50% - 18px)", opacity: 0, transform: "scale(0.6)", pointerEvents: "none" }}
            >
              <Plus size={16} />
            </button>

            <button
              ref={pillRef}
              disabled={isOutOfStock}
              onClick={() => !inCart && !isOutOfStock && onAddToCart(product)}
              aria-label={
                isOutOfStock
                  ? "Out of stock"
                  : inCart
                    ? `${cartQty} in bag`
                    : "Add to bag"
              }
              className={`relative z-10 flex h-9 w-full items-center justify-center overflow-hidden rounded-full text-xs font-medium shadow-md ${
                isOutOfStock
                  ? "cursor-not-allowed bg-stone-200 text-stone-500"
                  : "bg-white/90 text-black"
              }`}
            >
              <span ref={wordsRef} className="flex items-center gap-1 whitespace-nowrap">
                {isOutOfStock ? (
                  "Sold Out"
                ) : (
                  <>
                    <Plus size={14} />
                    Add to Bag
                  </>
                )}
              </span>
              <span
                ref={countRef}
                className="absolute inset-0 flex items-center justify-center bg-gold text-sm font-semibold text-black"
                style={{ opacity: 0 }}
              >
                {cartQty}
              </span>
            </button>
          </div>

          {/* DESKTOP: Add to Bag, or minus and plus.
              Add to Bag shows when the mouse is over the card */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2 bottom-2 hidden md:block"
          >
            {isOutOfStock ? (
              <div className="flex w-full items-center justify-center rounded-lg bg-stone-200/95 py-2 text-xs font-medium text-stone-500">
                Sold Out
              </div>
            ) : cartQty === 0 ? (
              <button
                onClick={() => onAddToCart(product)}
                className="flex w-full items-center justify-center gap-1 rounded-lg bg-white/90 py-2 text-xs font-medium text-black transition hover:bg-gold hover:text-white lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
              >
                <Plus size={14} />
                Add to Bag
              </button>
            ) : (
              <div className="flex items-center justify-between rounded-lg bg-white/90 px-3 py-1.5 text-black">
                <button
                  onClick={() => decreaseQty(product)}
                  aria-label="Decrease quantity"
                  className="p-1 hover:text-gold active:scale-75"
                >
                  <Minus size={16} />
                </button>

                <span className="text-sm font-semibold">{cartQty}</span>

                <button
                  disabled={hasStockField && cartQty >= product.stock}
                  onClick={() => increaseQty(product)}
                  aria-label="Increase quantity"
                  className="p-1 hover:text-gold active:scale-75 disabled:opacity-35"
                >
                  <Plus size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Card info: category micro-label, bold name, accent price & swatches */}
        <div className="flex flex-col px-1 pt-2.5 pb-1">
          <p className="truncate font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-400">
            {isOutOfStock
              ? "Out of Stock"
              : [product.category || "Collection", product.fabric]
                  .filter(Boolean)
                  .join(" · ")}
          </p>

          <button
            type="button"
            onClick={openDetail}
            className="mt-0.5 min-w-0 truncate text-left text-[13.5px] font-semibold text-stone-900 transition hover:text-gold-dark md:text-sm"
          >
            {product.name}
          </button>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="whitespace-nowrap text-[14px] font-bold tabular-nums text-gold-dark md:text-[15px]">
              ₦{(cartQty === 0 ? originalPrice : totalPrice).toLocaleString()}
            </p>

            {swatches.length > 0 ? (
              <div className="flex shrink-0 items-center gap-1" aria-label="Available colors">
                {swatches.map((color, idx) => (
                  <span
                    key={`${color}-${idx}`}
                    title={color}
                    className="h-2.5 w-2.5 rounded-full border border-stone-300/90"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            ) : !isOutOfStock ? (
              <span className="truncate rounded-full bg-[#F8EEDF] px-2 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-stone-700">
                {isLowStock ? `${product.stock} left` : "In Stock"}
              </span>
            ) : null}
          </div>

          {product.description && (
            <p className="mt-1.5 hidden text-[11px] leading-4 text-stone-500 md:line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        {/* Order on WhatsApp */}
        {cartQty > 0 && (
          <button
            onClick={handleOrder}
            className="mt-2 hidden md:block w-full rounded-full bg-black py-2 text-xs font-semibold text-white transition hover:bg-gold md:rounded-none"
          >
            Order
          </button>
        )}
      </div>

      {/* Quick-View Modal */}
      {quickViewOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view ${product.name}`}
            onClick={() => setQuickViewOpen(false)}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <div
              ref={modalCardRef}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#FFFDF9] p-5 pb-8 text-stone-900 shadow-2xl sm:rounded-3xl sm:p-6"
            >
            <button
              type="button"
              onClick={() => setQuickViewOpen(false)}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition hover:bg-stone-200"
            >
              <X size={17} />
            </button>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:items-center">
              {/* Gallery Preview */}
              <div>
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#F4F1EA]">
                  <img
                    src={gallery[qvImageIdx] || product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setQvImageIdx(
                            (prev) => (prev - 1 + gallery.length) % gallery.length
                          )
                        }
                        aria-label="Previous photo"
                        className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow-sm"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setQvImageIdx((prev) => (prev + 1) % gallery.length)
                        }
                        aria-label="Next photo"
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow-sm"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </>
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                    {gallery.map((url, idx) => (
                      <button
                        key={`${url}-${idx}`}
                        type="button"
                        onClick={() => setQvImageIdx(idx)}
                        className={`aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg border-2 ${
                          idx === qvImageIdx ? "border-gold" : "border-transparent opacity-65"
                        }`}
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="flex flex-col">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                  House of Althea · {product.category || "Collection"}
                </p>
                <h2
                  className="mt-1 pr-8 text-2xl font-semibold text-stone-900"
                  style={{ fontFamily: "Cormorant Garamond, serif" }}
                >
                  {product.name}
                </h2>
                <p className="mt-1.5 text-lg font-bold text-stone-900 tabular-nums">
                  ₦{originalPrice.toLocaleString()}
                </p>

                {product.description && (
                  <p className="mt-3 line-clamp-3 text-xs leading-5 text-stone-600">
                    {product.description}
                  </p>
                )}

                {/* Size Selector */}
                <div className="mt-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">
                    Size: <strong className="text-stone-900">{selectedSize}</strong>
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {availableSizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          selectedSize === size
                            ? "border-stone-900 bg-stone-900 text-[#F8EEDF]"
                            : "border-stone-200 bg-white text-stone-700 hover:border-gold"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {isOutOfStock ? (
                    <button
                      type="button"
                      disabled
                      className="col-span-2 flex h-11 cursor-not-allowed items-center justify-center rounded-full bg-stone-200 px-4 text-xs font-semibold text-stone-500"
                    >
                      Out of Stock
                    </button>
                  ) : (
                    <>
                      {cartQty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddToCart({ ...product, selectedSize })}
                          className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-stone-900 px-4 text-xs font-semibold text-[#F8EEDF] transition hover:bg-gold hover:text-black"
                        >
                          <ShoppingBag size={14} />
                          Add to Bag
                        </button>
                      ) : (
                        <div className="flex h-11 items-center justify-between rounded-full bg-stone-100 px-3">
                          <button
                            type="button"
                            onClick={() => decreaseQty({ ...product, selectedSize })}
                            className="p-1 text-stone-800 hover:text-gold"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-semibold tabular-nums">{cartQty} in bag</span>
                          <button
                            type="button"
                            disabled={hasStockField && cartQty >= product.stock}
                            onClick={() => increaseQty({ ...product, selectedSize })}
                            className="p-1 text-stone-800 hover:text-gold disabled:opacity-35"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onOrder(
                            product,
                            cartQty > 0 ? cartQty : 1,
                            cartQty > 0 ? totalPrice : originalPrice
                          )
                        }
                        className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-gold px-4 text-xs font-semibold text-black transition hover:bg-gold-dark"
                      >
                        <MessageCircle size={14} />
                        Order
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQuickViewOpen(false);
                    openDetail();
                  }}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-stone-500 transition hover:text-stone-900"
                >
                  View Full Details &amp; Reviews
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};

export default ProductCard;