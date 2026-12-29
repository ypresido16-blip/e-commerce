import { useOutletContext, useNavigate } from "react-router-dom"
import { Minus, Plus, Trash2, ArrowLeft, ArrowRight, Heart, Lock } from "lucide-react"
import RecommendedPieces from "./RecommendedPieces"

const Cart = () => {
  const { cart, increaseQty, decreaseQty, setCart, addToCart, wishlist, toggleWishlist } = useOutletContext()
  const navigate = useNavigate()

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.qty,
    0
  )

  const getCartKey = (item) => `${item._id}::${item.selectedSize || ""}`

  const removeItem = (product) => {
    const targetKey = getCartKey(product)
    setCart((prev) => prev.filter((item) => getCartKey(item) !== targetKey))
  }

  return (
    <div className="flex min-h-screen flex-col bg-black md:px-6 lg:px-10">

  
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

   
      <div className=" w-85%  max-w-full  flex-1 overflow-hidden rounded-t-[30px] bg-[#F8EEDf] pb-32 md:rounded-t-none md:pb-2">

        {cart.length === 0 ? (
          <div className="pb-10 pt-10 md:pt-14">
            <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 text-center">
              {/* Editorial luxury bag illustration */}
              <div className="relative mb-6 flex h-32 w-32 items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-dashed border-gold/45" />
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-gold/30 bg-white shadow-[0_12px_32px_rgba(184,134,11,0.12)]">
                  <svg
                    viewBox="0 0 64 64"
                    className="h-12 w-12 text-stone-800"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 24h32l-3 30H19L16 24Z" />
                    <path d="M24 24v-4a8 8 0 0 1 16 0v4" stroke="#B8860B" />
                    <path d="M25 34c3 3 11 3 14 0" stroke="#B8860B" />
                  </svg>
                </div>
              </div>

              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold-dark">
                House of Althea · Lagos
              </p>

              <h2
                className="mt-2 text-3xl font-light text-stone-900 md:text-4xl"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Your showroom bag is empty
              </h2>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-500">
                Discover tailored ready-to-wear silhouettes, statement bags, and timeless essentials crafted for your wardrobe.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/shop")}
                  className="inline-flex items-center gap-2 rounded-full bg-black px-8 py-3.5 text-xs font-medium tracking-[0.2em] text-[#F8EEDF] shadow-sm transition hover:bg-gold hover:text-white active:scale-[0.98]"
                >
                  CONTINUE SHOPPING
                  <ArrowRight size={14} />
                </button>

                {wishlist?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate("/wishlist")}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/80 px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-stone-800 transition hover:border-gold hover:bg-white"
                  >
                    <Heart size={13} className="text-gold-dark" />
                    VIEW WISHLIST ({wishlist.length})
                  </button>
                )}
              </div>
            </div>

            <RecommendedPieces
              title="Recommended Pieces"
              subtitle="Start your bag with our favourites"
              addToCart={addToCart}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
            />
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
                    key={getCartKey(item)}
                    className="flex gap-3 pb-7 sm:gap-5 md:gap-7"
                  >

                  
                    <div className="h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-stone-200 sm:h-44 sm:w-36 md:h-52 md:w-40 lg:h-52 lg:w-44 xl:h-60 xl:w-48">

                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />

                    </div>

                  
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

                        {item.selectedSize && (
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-stone-500">
                            Size: {item.selectedSize}
                          </p>
                        )}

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

                        <div className="flex items-center border border-stone-300">                  <button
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

            <aside className="m-4 h-fit min-w-0 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:m-5 md:p-7 lg:sticky lg:top-24 lg:m-0 lg:my-5">
              <div className="mb-5 flex items-center justify-between border-b border-stone-100 pb-4">
                <p
                  className="text-2xl font-light text-stone-900"
                  style={{ fontFamily: "Cormorant Garamond, serif" }}
                >
                  Order Summary
                </p>
                <span className="rounded-full bg-[rgb(248,246,241)] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-stone-600">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>

              {/* Mini Preview Strip */}
              <div className="mb-5 flex items-center gap-2">
                {cart.slice(0, 4).map((item) => (
                  <div
                    key={item._id}
                    className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl border border-stone-100 bg-stone-100"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    {item.qty > 1 && (
                      <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-stone-900/85 px-1 text-[9px] font-medium text-white">
                        {item.qty}
                      </span>
                    )}
                  </div>
                ))}
                {cart.length > 4 && (
                  <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-[rgb(248,246,241)] text-xs font-medium text-stone-600">
                    +{cart.length - 4}
                  </div>
                )}
              </div>

              {/* Breakdown */}
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-stone-500">
                  <span>Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"})</span>
                  <span className="font-medium text-stone-800">
                    ₦{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Delivery</span>
                  <span className="text-xs font-medium text-amber-800">
                    Confirmed on WhatsApp
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-stone-200" />

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-stone-600">
                  Estimated Total
                </span>
                <span className="text-xl font-semibold text-stone-900">
                  ₦{subtotal.toLocaleString()}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-[rgb(248,246,241)] px-3 py-2.5 text-center text-[11px] text-stone-500">
                <Lock size={12} className="shrink-0 text-gold" />
                <span>No payment is charged here. Finalize on WhatsApp.</span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-4 text-xs font-medium tracking-[0.2em] text-white shadow-sm transition hover:bg-gold-dark active:scale-[0.99]"
              >
                PROCEED TO CHECKOUT
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="mt-3 w-full rounded-full border border-stone-200 bg-white py-3 text-[11px] font-medium tracking-[0.18em] text-stone-700 transition hover:border-gold hover:text-stone-900"
              >
                CONTINUE SHOPPING
              </button>

              <p className="mt-5 text-center text-[10px] tracking-[0.24em] text-gold">
                MADE WITH LOVE BY HOUSE OF ALTHEA
              </p>
            </aside>

          </div>

        )}

      </div>
    </div>
  )
}

export default Cart