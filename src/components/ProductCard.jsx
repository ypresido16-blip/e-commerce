import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Plus, Minus } from "lucide-react";
import gsap from "gsap";

const getSizesForCategory = (category = "") => {
  const cat = String(category).toLowerCase();
  if (cat === "clothes") return ["S", "M", "L", "XL"];
  if (cat === "shoes") return ["39", "40", "41", "42", "43"];
  return [];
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
  const sizes = getSizesForCategory(product.category);
  const [selectedSize, setSelectedSize] = useState(
    sizes.includes("M") ? "M" : sizes.includes("41") ? "41" : sizes[0] || ""
  );
  const originalPrice = Number(product.price);
  const totalPrice = originalPrice * cartQty;

  const openDetail = () => {
    navigate(`/product/${product._id}`, { state: { product } });
  };

  const handleOrder = () => {
    onOrder(selectedSize ? { ...product, selectedSize } : product, cartQty, totalPrice);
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
    <div className="product-card group flex w-[38%] shrink-0 snap-start flex-col md:w-auto">

      {/* Picture: rounded on phones, sharp corners on desktop */}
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
        className="relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-white/60 md:rounded-none"
      >

        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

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
            className="absolute top-0 flex h-9 w-9 items-center justify-center rounded-full bg-black text-white shadow-md"
            style={{ left: "calc(50% - 18px)", opacity: 0, transform: "scale(0.6)", pointerEvents: "none" }}
          >
            <Minus size={16} />
          </button>

          <button
            ref={plusRef}
            onClick={() => increaseQty(product)}
            aria-label="Increase quantity"
            className="absolute top-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black shadow-md"
            style={{ left: "calc(50% - 18px)", opacity: 0, transform: "scale(0.6)", pointerEvents: "none" }}
          >
            <Plus size={16} />
          </button>

          <button
            ref={pillRef}
            onClick={() => !inCart && onAddToCart(product)}
            aria-label={inCart ? `${cartQty} in bag` : "Add to bag"}
            className="relative z-10 flex h-9 w-full items-center justify-center overflow-hidden rounded-full bg-white/90 text-xs font-medium text-black shadow-md"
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
              onClick={() => onAddToCart(selectedSize ? { ...product, selectedSize } : product)}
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

      {/* Name and price: stacked on phones, side by side on desktop */}
      <div className="flex flex-col gap-1 px-1 pt-2 md:flex-row md:items-start md:justify-between md:gap-3">

        <button
          type="button"
          onClick={openDetail}
          className="min-w-0 truncate text-left text-sm text-stone-900 font-['Cormorant_Garamond',serif] transition hover:text-gold-dark md:font-sans md:text-sm md:uppercase"
        >
          {product.name}
        </button>

        <p className="whitespace-nowrap text-sm font-bold text-stone-900 md:text-sm md:font-semibold md:text-gold">
          ₦{(cartQty === 0 ? originalPrice : totalPrice).toLocaleString()}
        </p>
      </div>

      {product.description && (
        <p className="mt-1 hidden md:line-clamp-2 px-1 text-[11px] text-stone-500">
          {product.description}
        </p>
      )}

      {/* Desktop quick size selector */}
      {sizes.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2 hidden flex-wrap gap-1 px-1 md:flex"
        >
          {sizes.map((size) => {
            const active = size === selectedSize;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-semibold transition ${
                  active
                    ? "border-stone-900 bg-stone-900 text-[#F8EEDF]"
                    : "border-stone-300/80 bg-white/70 text-stone-700 hover:border-gold"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      )}

      {/* Order on WhatsApp */}
      {cartQty > 0 && (
        <button
          onClick={handleOrder}
          className="mt-2 hidden md:block w-full rounded-full bg-black py-2 text-xs font-semibold text-white transition hover:bg-gold md:rounded-none"
        >
          Order{selectedSize ? ` · ${selectedSize}` : ""}
        </button>
      )}
    </div>
  );
};

export default ProductCard;