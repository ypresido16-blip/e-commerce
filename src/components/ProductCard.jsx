import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Plus, Minus } from "lucide-react";
import gsap from "gsap";

const ProductCard = ({
  product,
  onAddToCart,
  decreaseQty,
  increaseQty,
  cartQty,
  onOrder,
  isWishlisted,
  toggleWishlist,
  showCategory = false,
}) => {
  const navigate = useNavigate();
  const originalPrice = Number(product.price);
  const totalPrice = originalPrice * cartQty;

  const openDetail = () => {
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

  return (
    <div className="product-card group flex w-[64%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141414] transition-colors duration-300 hover:border-gold/45 hover:bg-[#181818] sm:w-[44%] md:w-auto">

      {/* Picture: rounded dark showcase tile */}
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
        className="relative m-2 mb-0 aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-[#1E1E1E]"
      >

        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Soft bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
        />

        {/* Category chip on Shop grid */}
        {showCategory && (
          <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[#F8EEDF]/90 backdrop-blur-md">
            {product.category || "Others"}
          </span>
        )}

        {/* Wishlist */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2 top-2 z-10 rounded-full border p-2 backdrop-blur-md transition-colors ${
            isWishlisted
              ? "border-red-400/50 bg-red-500/20 text-red-400"
              : "border-white/15 bg-black/50 text-white/85 hover:bg-black/75 hover:text-white"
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
            className="absolute top-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black text-white shadow-md"
            style={{ left: "calc(50% - 18px)", opacity: 0, transform: "scale(0.6)", pointerEvents: "none" }}
          >
            <Minus size={16} />
          </button>

          <button
            ref={plusRef}
            onClick={() => increaseQty(product)}
            aria-label="Increase quantity"
            className="absolute top-0 flex h-9 w-9 items-center justify-center rounded-full bg-[#F8EEDF] text-black shadow-md"
            style={{ left: "calc(50% - 18px)", opacity: 0, transform: "scale(0.6)", pointerEvents: "none" }}
          >
            <Plus size={16} />
          </button>

          <button
            ref={pillRef}
            onClick={() => !inCart && onAddToCart(product)}
            aria-label={inCart ? `${cartQty} in bag` : "Add to bag"}
            className="relative z-10 flex h-9 w-full items-center justify-center overflow-hidden rounded-full bg-[#F8EEDF] text-xs font-medium text-black shadow-md"
          >
            <span ref={wordsRef} className="flex items-center gap-1 whitespace-nowrap">
              <Plus size={14} />
              Add to Bag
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
          {cartQty === 0 ? (
            <button
              onClick={() => onAddToCart(product)}
              className="flex w-full items-center justify-center gap-1 rounded-full bg-[#F8EEDF] py-2 text-xs font-semibold text-black shadow-md transition hover:bg-gold lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
            >
              <Plus size={14} />
              Add to Bag
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-full border border-gold/40 bg-[#141414]/95 px-3 py-1.5 text-white backdrop-blur-md">
              <button
                onClick={() => decreaseQty(product)}
                aria-label="Decrease quantity"
                className="p-1 hover:text-gold active:scale-75"
              >
                <Minus size={16} />
              </button>

              <span className="text-sm font-semibold text-gold">{cartQty}</span>

              <button
                onClick={() => increaseQty(product)}
                aria-label="Increase quantity"
                className="p-1 hover:text-gold active:scale-75"
              >
                <Plus size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Name and price */}
      <div className="flex flex-col gap-1 p-3 pt-2.5 md:p-3.5 md:pt-3">
        <div className="flex flex-col gap-1 md:flex-row md:items-start md:justify-between md:gap-3">
          <button
            type="button"
            onClick={openDetail}
            className="min-w-0 truncate text-left text-sm font-medium text-[#F8EEDF] font-['Cormorant_Garamond',serif] transition hover:text-gold md:font-sans md:text-sm md:uppercase md:tracking-wide"
          >
            {product.name}
          </button>

          <p className="whitespace-nowrap text-sm font-bold tabular-nums text-white md:text-sm md:font-semibold md:text-gold">
            ₦{(cartQty === 0 ? originalPrice : totalPrice).toLocaleString()}
          </p>
        </div>

        {product.description && (
          <p className="mt-1 hidden md:line-clamp-2 text-[11px] text-stone-400">
            {product.description}
          </p>
        )}

        {/* Order on WhatsApp */}
        {cartQty > 0 && (
          <button
            onClick={handleOrder}
            className="mt-2 hidden md:block w-full rounded-full bg-gold py-2 text-xs font-semibold uppercase tracking-wide text-black transition hover:bg-[#d8b43b]"
          >
            Order
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;