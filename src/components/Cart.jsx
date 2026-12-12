import { useOutletContext, useNavigate } from "react-router-dom"
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from "lucide-react"

const Cart = () => {
  const { cart, increaseQty, decreaseQty, setCart } = useOutletContext()
  const navigate = useNavigate()

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.qty,
    0
  )

  const removeItem = (product) => {
    setCart((prev) => prev.filter((item) => item._id !== product._id))
  }

  return (
    <div className="min-h-screen bg-[rgb(248,246,241)] px-4 pt-3 pb-32 md:px-1 md:pt-10">

      {/* Heading */}
      <div className="mx-auto max-w-7xl">
        <button
          onClick={() => navigate(-1)}
          className="mb-8  flex items-center gap-2 text-sm text-stone-500 transition hover:text-black"
        >
          <ArrowLeft size={18} />
       go back to cart
        </button>

        <div className="mb-7">
          <p className="mb-3 text-[20px]  text-center tracking-[0.4em] text-gold" style={{ fontFamily: "Cormorant Garamond, serif" }}>
            HOUSE OF ALTHEA
          </p>

          <h1
            className="text-2xl font-light  text-center racking-wide  md:text-center text-stone-900 md:text-7xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Your Selection
          </h1>

          <p className="mt-3 text-sm text-stone-500">
            {cart.length} {cart.length === 1 ? "piece" : "pieces"} selected
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
            <ShoppingBag size={45} strokeWidth={1} className="mb-5 text-stone-400" />

            <h2
              className="text-3xl text-stone-800"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              Your showroom is empty
            </h2>

            <p className="mt-3 text-sm text-stone-500">
              Discover something beautiful for your collection.
            </p>

            <button
              onClick={() => navigate("/shop")}
              className="mt-7 bg-black px-8 py-3 text-xs tracking-widest text-white transition hover:bg-amber-700"
            >
              EXPLORE COLLECTION
            </button>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_350px]">

            {/* Selected Products */}
            <div>
              <div className="mb-5 flex justify-between border-b border-stone-300 pb-4 text-xs tracking-widest text-stone-500">
                <span>YOUR PIECES</span>
                <span>{cart.length} ITEMS</span>
              </div>

              <div className="space-y-7">
                {cart.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4  pb-7 md:gap-7"
                  >
                    <div className="h-36 w-28 shrink-0 overflow-hidden bg-stone-200 md:h-52 md:w-40">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full rounded-2xl w-full object-cover"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
                      <div>
                        <p className="mb-2 text-[14px] tracking-[0.2em] text-gold">
                          House of althea
                        </p>

                        <h3
                          className="text-xl text-stone-900 md:text-2xl"
                          style={{ fontFamily: "Cormorant Garamond, serif" }}
                        >
                          {item.name}
                        </h3>

                        <p className="mt-2 text-sm font-medium text-stone-700">
                          ₦{Number(item.price).toLocaleString()}
                        </p>

                         <div className="hidden text-sm mt-3  font-medium text-stone-900 md:block">
                          <p>total price of product selected</p>
                           ₦{(Number(item.price) * item.qty).toLocaleString()}
                    </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center border border-stone-300">
                          <button
                            onClick={() => decreaseQty(item)}
                            className="p-2 transition hover:bg-stone-200"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="min-w-8 text-center text-sm">
                            {item.qty}
                          </span>

                          <button
                            onClick={() => increaseQty(item)}
                            className="p-2 transition hover:bg-stone-200"
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item)}
                          className="flex items-center gap-1 text-xs text-stone-400 transition hover:text-red-600"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="h-fit bg-white rounded-4xl p-6 md:p-8">
              <p className="mb-7 border-b border-stone-200 pb-5 text-[15px] text-center tracking-[0.2em] text-stone-600">
                ORDER SUMMARY
              </p>

              <div className="flex justify-between text-sm text-stone-600">
                <span>Subtotal</span>
                <span>₦{subtotal.toLocaleString()}</span>
              </div>

              <div className="my-5 border-t border-stone-200" />

              <div className="flex justify-between text-lg font-semibold text-stone-900">
                <span>Total</span>
                <span>₦{subtotal.toLocaleString()}</span>
              </div>

              <p className="mt-4 text-xs leading-5 text-stone-400">
                Delivery charges will be confirmed during checkout.
              </p>

              <button
                onClick={() => navigate("/checkout")}
                className="mt-8 w-full bg-gold py-4 text-xs tracking-[0.2em] text-white rounded-3xl transition hover:active:bg-amber-800 hover:bg-amber-700"
              >
                PROCEED TO CHECKOUT
              </button>

              <p className="mt-5 text-center text-[13px] tracking-widest text-gold">
                MADE WITH LOVE BY HOUSE OF ALTHEA
              </p>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}

export default Cart