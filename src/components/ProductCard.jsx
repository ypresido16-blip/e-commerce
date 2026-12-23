import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Plus, Minus, MessageCircle } from "lucide-react";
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
  const actionRef = useRef(null);
  const firstRender = useRef(true);

  const originalPrice = Number(product.price) || 0;
  const totalPrice = originalPrice * cartQty;
  const inCart = cartQty > 0;
  const categoryLabel = product.category || "Collection";

  const openDetail = () => {
    navigate(`/product/${product._id}`, { state: { product } });
  };

  const handleOrder = (e) => {
    e.stopPropagation();
    onOrder(product, cartQty, totalPrice);
  };

  useEffect(() => {
    if (!actionRef.current) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    gsap.fromTo(
      actionRef.current,
      { scale: 0.88, opacity: 0.75 },
      { scale: 1, opacity: 1, duration: 0.28, ease: "back.out(1.7)", overwrite: "auto" }
    );
  }, [inCart]);

  return (
    <article
      className="product-card group relative flex w-[64%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141414] transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 hover:bg-[#181818] hover:shadow-[0_18px_40px_rgba(0,0,0,0.55)] sm:w-[44%] md:w-auto"
    >
      {/* Framed product image */}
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
        className="relative m-2 mb-0 aspect-[4/5] cursor-pointer overflow-hidden rounded-xl bg-[#1E1E1E]"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />

        {/* Soft bottom scrim for clean transition into the card surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
        />

        {/* Top-left subtle category chip (shown on Shop grid) */}
        {showCategory && (
          <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[#F8EEDF]/90 backdrop-blur-md">
            {categoryLabel}
          </span>
        )}

        {/* Top-right wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all active:scale-90 ${
            isWishlisted
              ? "border-red-400/50 bg-red-500/20 text-red-400"
              : "border-white/15 bg-black/50 text-white/85 hover:border-white/30 hover:bg-black/75 hover:text-white"
          }`}
        >
          <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        {/* Subtle in-bag pill on image corner */}
        {inCart && (
          <span className="absolute bottom-2 left-2 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-black shadow-md">
            {cartQty} in bag
          </span>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between p-3 pt-2.5 md:p-3.5 md:pt-3">
        <div className="min-w-0">
          {!showCategory && (
            <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-stone-400">
              House of Althea
            </p>
          )}

          <button
            type="button"
            onClick={openDetail}
            className="mt-0.5 block w-full truncate text-left text-[13px] font-medium leading-snug text-[#F8EEDF] transition-colors hover:text-gold md:text-[15px]"
          >
            {product.name}
          </button>

          {product.description && (
            <p className="mt-1 hidden line-clamp-1 text-[11px] leading-relaxed text-stone-400 md:block">
              {product.description}
            </p>
          )}
        </div>

        {/* Bottom price + high-contrast circular add button / stepper */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p
              className={`truncate text-sm font-semibold tracking-tight tabular-nums md:text-[15px] ${
                inCart ? "text-gold" : "text-white"
              }`}
            >
              ₦{(inCart ? totalPrice : originalPrice).toLocaleString()}
            </p>
            {inCart && cartQty > 1 && (
              <p className="text-[10px] text-stone-400 tabular-nums">
                ₦{originalPrice.toLocaleString()} each
              </p>
            )}
          </div>

          <div
            ref={actionRef}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0"
          >
            {!inCart ? (
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                aria-label={`Add ${product.name} to bag`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8EEDF] text-black shadow-[0_6px_16px_rgba(0,0,0,0.4)] transition-all duration-200 hover:scale-105 hover:bg-gold active:scale-90"
              >
                <Plus size={17} strokeWidth={2.4} />
              </button>
            ) : (
              <div className="flex h-9 items-center gap-1 rounded-full border border-gold/45 bg-[#202020] px-1 text-white shadow-md">
                <button
                  type="button"
                  onClick={() => decreaseQty(product)}
                  aria-label="Decrease quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-stone-200 transition hover:bg-white/10 hover:text-white active:scale-90"
                >
                  <Minus size={14} strokeWidth={2.4} />
                </button>
                <span className="min-w-[18px] text-center text-xs font-semibold tabular-nums text-gold">
                  {cartQty}
                </span>
                <button
                  type="button"
                  onClick={() => increaseQty(product)}
                  aria-label="Increase quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-black transition hover:bg-[#d8b43b] active:scale-90"
                >
                  <Plus size={14} strokeWidth={2.4} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* WhatsApp quick-order button when item is in bag */}
        {inCart && (
          <button
            type="button"
            onClick={handleOrder}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-gold py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-black transition hover:bg-[#d8b43b] active:scale-[0.98]"
          >
            <MessageCircle size={13} strokeWidth={2.4} />
            Order on WhatsApp
          </button>
        )}
      </div>
    </article>
  );
};

export default ProductCard;