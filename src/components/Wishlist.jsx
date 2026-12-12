import { useOutletContext, useNavigate } from "react-router-dom"
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react"

const Wishlist = () => {
  const { wishlist, toggleWishlist, addToCart } = useOutletContext()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[rgb(248,246,241)] px-4 pt-3 pb-32 md:px-1 md:pt-10">

      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <button
          onClick={() => navigate(-1)}
          className="mb-8 flex items-center gap-2 text-sm text-stone-500 transition hover:text-black"
        >
          <ArrowLeft size={18} />
          go back to shopping
        </button>

        <div className="mb-7">
          <p
            className="mb-3 text-center text-[20px] tracking-[0.4em] text-gold"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            HOUSE OF ALTHEA
          </p>

          <h1
            className="text-center text-4xl font-light tracking-wide text-stone-900 md:text-7xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Your Wishlist
          </h1>

          <p className="mt-3 text-sm text-stone-500">
            {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"} saved
          </p>
        </div>

        {wishlist.length === 0 ? (

          /* Empty Wishlist */
          <div className="flex min-h-[350px] flex-col items-center justify-center text-center">

            <Heart
              size={45}
              strokeWidth={1}
              className="mb-5 text-stone-400"
            />

            <h2
              className="text-3xl text-stone-800"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              Your wishlist is empty
            </h2>

            <p className="mt-3 text-sm text-stone-500">
              Save the pieces you love and find them here.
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

            {/* Saved Products */}
            <div>

              <div className="mb-5 flex justify-between border-b border-stone-300 pb-4 text-xs tracking-widest text-stone-500">
                <span>YOUR FAVOURITES</span>
                <span>{wishlist.length} ITEMS</span>
              </div>

              <div className="space-y-7">

                {wishlist.map((item) => (

                  <div
                    key={item._id}
                    className="flex gap-4 pb-7 md:gap-7"
                  >

                    {/* Product Image */}
                    <div className="h-36 w-28 shrink-0 overflow-hidden bg-stone-200 md:h-52 md:w-40">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full rounded-2xl object-cover"
                      />
                    </div>

                    {/* Product Details */}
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

                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <button
                          onClick={() => addToCart(item)}
                          className="bg-black px-5 py-3 text-[10px] tracking-widest text-white transition hover:bg-amber-700"
                        >
                          ADD TO BAG
                        </button>

                        <button
                          onClick={() => toggleWishlist(item)}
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

            {/* Wishlist Summary */}
            <div className="h-fit rounded-4xl bg-white p-6 md:p-8">

              <p className="mb-7 border-b border-stone-200 pb-5 text-center text-[15px] tracking-[0.2em] text-stone-600">
                YOUR COLLECTION
              </p>

              <div className="flex justify-between text-sm text-stone-600">
                <span>Saved pieces</span>
                <span>{wishlist.length}</span>
              </div>

              <div className="my-5 border-t border-stone-200" />

              <p className="text-sm leading-6 text-stone-500">
                Your favourite House of Althea pieces are waiting for you.
                Add them to your bag whenever you're ready.
              </p>

              <button
                onClick={() => navigate("/shop")}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-3xl bg-gold py-4 text-xs tracking-[0.2em] text-white transition hover:bg-amber-700"
              >
                <ShoppingBag size={16} />
                CONTINUE SHOPPING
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

export default Wishlist