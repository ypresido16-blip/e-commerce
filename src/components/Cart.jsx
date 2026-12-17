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
    <div className="flex min-h-screen flex-col bg-black md:px-6 lg:px-10">

      {/* Heading */}
      <div className="relative mx-auto flex w-full max-w-[100%] items-center justify-center bg-black py-3 md:rounded-t-[30px] md:bg-[#f8eedf]">

        <button
          onClick={() => navigate(-1)}
          className="absolute left-3 flex items-center gap-2 text-sm text-stone-500 transition hover:text-black md:left-6"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>

        <h1 className="text-center text-[20px] text-[#F8EEDF] md:text-stone-900">
          Cart
        </h1>

      </div>

      {/* Cart Container */}
      <div className="mx-auto w-full max-w-full flex-1 overflow-hidden rounded-t-[30px] bg-[#F8EEDF] pb-32 md:rounded-t-none md:pb-2">

        {cart.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center px-4 text-center">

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

          <div className="grid grid-cols-1 gap-8 p-0 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6 lg:pr-5 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-10">

            {/* Selected Products */}
            <div className="min-w-0">

              <div className="mb-5 flex justify-between border-b border-stone-300 px-5 py-4 text-xs tracking-widest text-stone-500">
                <span>YOUR PIECES</span>
                <span>{cart.length} ITEMS</span>
              </div>

              <div className="space-y-7 px-4 sm:px-6 md:px-8 lg:px-6 xl:px-10">

                {cart.map((item) => (

                  <div
                    key={item._id}
                    className="flex gap-3 pb-7 sm:gap-5 md:gap-7"
                  >

                    {/* Product Image */}
                    <div className="h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-stone-200 sm:h-44 sm:w-36 md:h-52 md:w-40 lg:h-52 lg:w-44 xl:h-60 xl:w-48">

                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />

                    </div>

                    {/* Product Details */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between py-1">

                      <div>

                        <p className="mb-2 text-[14px] tracking-[0.2em] text-gold">
                          House of althea
                        </p>

                        <h3
                          className="break-words text-xl text-stone-900 md:text-2xl"
                          style={{ fontFamily: "Cormorant Garamond, serif" }}
                        >
                          {item.name}
                        </h3>

                        <p className="mt-2 text-sm font-medium text-stone-700">
                          ₦{Number(item.price).toLocaleString()}
                        </p>

                        <div className="mt-3 hidden text-sm font-medium text-stone-900 md:block">
                          <p>total price of product selected</p>
                          ₦{(Number(item.price) * item.qty).toLocaleString()}
                        </div>

                      </div>

                      {/* Quantity and Remove */}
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
            <div className="m-4 h-fit min-w-0 rounded-4xl bg-white p-6 sm:m-5 md:p-8 lg:m-0 lg:my-5">

              <p className="mb-7 border-b border-stone-200 pb-5 text-center text-[15px] tracking-[0.2em] text-stone-600">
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
                className="mt-8 w-full rounded-3xl bg-gold py-4 text-xs tracking-[0.2em] text-white transition hover:bg-amber-700"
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