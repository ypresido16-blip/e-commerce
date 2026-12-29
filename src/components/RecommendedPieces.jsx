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
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-md"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-200">
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product._id}`)}
                    className="block h-full w-full"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </button>

                  {toggleWishlist && (
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
                      className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition ${
                        isSaved
                          ? "bg-gold text-white"
                          : "bg-black/45 text-white hover:bg-black/70"
                      }`}
                    >
                      <Heart size={14} className={isSaved ? "fill-white" : ""} />
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <p className="truncate text-[10px] uppercase tracking-[0.18em] text-gold-dark">
                      {product.category || "Atelier"}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product._id}`)}
                      className="mt-0.5 block w-full truncate text-left text-base text-stone-900 transition hover:text-gold-dark"
                      style={{ fontFamily: "Cormorant Garamond, serif" }}
                    >
                      {product.name}
                    </button>
                    <p className="mt-0.5 text-xs font-semibold text-stone-800">
                      ₦{Number(product.price).toLocaleString()}
                    </p>
                  </div>

                  {addToCart && (
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-black py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8EEDF] transition hover:bg-gold hover:text-white active:scale-[0.98]"
                    >
                      <ShoppingBag size={12} />
                      Add to Bag
                    </button>
                  )}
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
