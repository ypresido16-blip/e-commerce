import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, Lock, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react"

const CartDrawer = ({ isOpen, onClose, cart, increaseQty, decreaseQty, setCart }) => {
  const navigate = useNavigate()

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === "Escape") onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKey)
    }
  }, [isOpen, onClose])

  const getCartKey = (item) => `${item._id}::${item.selectedSize || ""}`

  const removeItem = (target) => {
    const targetKey = getCartKey(target)
    setCart((prev) => prev.filter((item) => getCartKey(item) !== targetKey))
  }

  const goTo = (path) => {
    onClose()
    navigate(path)
  }

  return (
    <div
      className={`fixed inset-0 z-[70] transition-opacity duration-300 ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close bag drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
      />

      {/* Slide-over panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[#F8EEDF] text-stone-900 shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-300/70 bg-black px-5 py-4 text-[#F8EEDF]">
          <div>
            <p className="text-[10px] tracking-[0.24em] text-gold">HOUSE OF ALTHEA</p>
            <h2
              className="text-2xl font-light leading-tight"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              Your Bag{" "}
              <span className="text-sm text-[#F8EEDF]/65">
                ({totalItems})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F8EEDF] transition hover:border-gold hover:text-gold"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-white/80 shadow-sm">
                <ShoppingBag size={30} strokeWidth={1.3} className="text-gold-dark" />
              </div>
              <h3
                className="text-2xl text-stone-900"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Your bag is waiting
              </h3>
              <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-stone-500">
                Explore our curated ready-to-wear collection and add pieces you love.
              </p>
              <button
                type="button"
                onClick={() => goTo("/shop")}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-[#F8EEDF] transition hover:bg-gold hover:text-white"
              >
                EXPLORE COLLECTION
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
                <li
                  key={getCartKey(item)}
                  className="flex gap-3.5 rounded-2xl border border-stone-200/80 bg-white/85 p-3 shadow-sm transition hover:border-gold/50"
                >
                  <button
                    type="button"
                    onClick={() => goTo(`/product/${item._id}`)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-200"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className="truncate text-lg leading-snug text-stone-900"
                          style={{ fontFamily: "Cormorant Garamond, serif" }}
                        >
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item)}
                          aria-label={`Remove ${item.name}`}
                          className="shrink-0 p-0.5 text-stone-400 transition hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {item.selectedSize && (
                        <p className="text-[10px] uppercase tracking-[0.16em] text-stone-500">
                          Size: {item.selectedSize}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-semibold text-stone-800">
                        ₦{Number(item.price).toLocaleString()}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-stone-200 bg-[#F8EEDF]/60">
                        <button
                          type="button"
                          onClick={() => decreaseQty(item)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-stone-700 transition hover:text-black"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="min-w-6 text-center text-xs font-medium">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => increaseQty(item)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-stone-700 transition hover:text-black"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <span className="text-xs font-semibold text-stone-900">
                        ₦{(Number(item.price) * item.qty).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-stone-300/70 bg-white px-5 pb-6 pt-4">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone-500">
                Subtotal
              </span>
              <span className="text-lg font-semibold text-stone-900">
                ₦{subtotal.toLocaleString()}
              </span>
            </div>

            <div className="mb-4 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
              <Lock size={11} className="text-gold" />
              <span>Delivery confirmed securely on WhatsApp</span>
            </div>

            <button
              type="button"
              onClick={() => goTo("/checkout")}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-xs font-medium tracking-[0.2em] text-white shadow-sm transition hover:bg-gold-dark active:scale-[0.99]"
            >
              PROCEED TO CHECKOUT
              <ArrowRight size={14} />
            </button>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goTo("/cart")}
                className="rounded-full border border-stone-200 bg-white py-2.5 text-[10px] font-medium tracking-[0.16em] text-stone-700 transition hover:border-gold hover:text-stone-900"
              >
                VIEW FULL BAG
              </button>
              <button
                type="button"
                onClick={() => goTo("/shop")}
                className="rounded-full border border-stone-200 bg-white py-2.5 text-[10px] font-medium tracking-[0.16em] text-stone-700 transition hover:border-gold hover:text-stone-900"
              >
                KEEP SHOPPING
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
