import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Heart, ShoppingBag } from "lucide-react"

const API_URL = "https://e-commerce-9jtc.onrender.com"

const RecommendedPieces = ({
  title = "Curated For You",
  subtitle = "Handpicked pieces from our latest drop",
  addToCart,
  wishlist = [],
  toggleWishlist,
  excludeIds = [],
}) => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    fetch(`${API_URL}/api/products`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return
        const filtered = data
          .filter((p) => p && p._id && !excludeIds.includes(p._id))
          .slice(0, 4)
        setItems(filtered)
      })
      .catch(() => {
        if (active) setItems([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [excludeIds.join(",")])

  if (!loading && items.length === 0) return null

  return (
    <section className="mx-auto mt-10 w-full max-w-5xl border-t border-stone-300/70 px-4 pt-10 md:px-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold-dark">
          {subtitle}
        </p>
        <h3
          className="mt-1 text-2xl font-light text-stone-900 md:text-3xl"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {title}
        </h3>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-[3/4] animate-pulse rounded-2xl bg-stone-300/50"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((product) => {
            const isSaved = wishlist.some((w) => w._id === product._id)
            return (
              <div
                key={product._id}
                className="group flex flex-col rounded-2xl border border-stone-200/75 bg-[#FFFDF9] p-2 shadow-[0_6px_18px_rgba(28,25,23,0.06)] transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(28,25,23,0.1)] md:p-2.5"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F2ECE1]">
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product._id}`, { state: { product } })}
                    className="block h-full w-full"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </button>

                  {toggleWishlist && (
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
                      className={`absolute right-2 top-2 z-10 rounded-full bg-white/85 p-2 transition-colors hover:bg-white ${
                        isSaved ? "text-red-500" : "text-stone-500"
                      }`}
                    >
                      <Heart size={15} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  )}

                  {addToCart && (
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1 rounded-full bg-white/90 py-2 text-[11px] font-medium text-stone-900 shadow-md transition hover:bg-gold hover:text-white active:scale-[0.98]"
                    >
                      <ShoppingBag size={12} />
                      Add to Bag
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between px-1 pb-0.5 pt-2.5">
                  <div>
                    <p className="truncate font-mono text-[9px] uppercase tracking-[0.18em] text-gold-dark">
                      {product.category || "Atelier"}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product._id}`, { state: { product } })}
                      className="mt-0.5 block w-full truncate text-left text-base text-stone-900 transition hover:text-gold-dark"
                      style={{ fontFamily: "Cormorant Garamond, serif" }}
                    >
                      {product.name}
                    </button>
                    <p className="mt-0.5 text-xs font-semibold text-stone-700 tabular-nums">
                      ₦{Number(product.price).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default RecommendedPieces
