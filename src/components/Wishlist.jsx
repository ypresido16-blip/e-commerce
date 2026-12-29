import { useState } from "react"
import { useOutletContext, useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, Check, ShoppingBag, Trash2 } from "lucide-react"
import RecommendedPieces from "./RecommendedPieces"

const Wishlist = () => {
  const { wishlist, toggleWishlist, addToCart } = useOutletContext()
  const navigate = useNavigate()
  const [addedAll, setAddedAll] = useState(false)

  const collectionValue = wishlist.reduce(
    (total, item) => total + Number(item.price),
    0
  )

  const handleAddAllToBag = () => {
    wishlist.forEach((item) => addToCart(item))
    setAddedAll(true)
    setTimeout(() => setAddedAll(false), 2500)
  }

  return (
    <div className="flex min-h-screen flex-col bg-black md:px-6 lg:px-10">

      {/* Heading */}
      <div className="relative flex w-full items-center justify-center bg-black py-3 md:rounded-t-[30px] md:bg-[#F8EEDF]">

        <button
          onClick={() => navigate(-1)}
          className="absolute left-3 text-stone-500 transition hover:text-gold md:left-6"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>

        <h1 className="text-center text-[20px] text-[#F8EEDF] md:text-stone-900">
          Wishlist
        </h1>

      </div>

      {/* Wishlist Container */}
      <div className="w-full flex-1 overflow-hidden rounded-t-[30px] bg-[#F8EEDF] pb-32 md:rounded-t-none md:pb-2">

        {wishlist.length === 0 ? (
          <div className="pb-10 pt-10 md:pt-14">
            <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 text-center">
              {/* Editorial luxury wishlist illustration */}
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
                    <path d="M32 50S13 38.4 13 24.5a9.5 9.5 0 0 1 19-1.5 9.5 9.5 0 0 1 19 1.5C51 38.4 32 50 32 50Z" />
                    <path d="M32 10v4M17 12l2.5 2.5M47 12l-2.5 2.5" stroke="#B8860B" />
                  </svg>
                </div>
              </div>

              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold-dark">
                Your Private Edit
              </p>

              <h2
                className="mt-2 text-3xl font-light text-stone-900 md:text-4xl"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Your wishlist is empty
              </h2>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-500">
                Tap the heart on any House of Althea piece to curate your personal edit and revisit it anytime.
              </p>

              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-8 py-3.5 text-xs font-medium tracking-[0.2em] text-[#F8EEDF] shadow-sm transition hover:bg-gold hover:text-white active:scale-[0.98]"
              >
                CONTINUE SHOPPING
                <ArrowRight size={14} />
              </button>
            </div>

            <RecommendedPieces
              title="Pieces Worth Saving"
              subtitle="Explore the latest collection"
              addToCart={addToCart}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
            />
          </div>
        ) : (

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6 lg:pr-5 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-10">

            {/* Saved Products */}
            <div className="min-w-0">

              <div className="mb-5 flex justify-between border-b border-stone-300 px-5 py-4 text-xs tracking-widest text-stone-500">
                <span>YOUR FAVOURITES</span>
                <span>{wishlist.length} {wishlist.length === 1 ? "ITEM" : "ITEMS"}</span>
              </div>

              <div className="space-y-7 px-4 sm:px-6 md:px-8 lg:px-6 xl:px-10">

                {wishlist.map((item) => (

                  <div key={item._id} className="flex gap-3 pb-7 sm:gap-5 md:gap-7">

                    {/* Product Image */}
                    <div className="h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-stone-200 sm:h-44 sm:w-36 md:h-52 md:w-40 xl:h-60 xl:w-48">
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
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <button
                          onClick={() => addToCart(item)}
                          className="rounded-3xl bg-gold px-6 py-2.5 text-xs text-white transition hover:bg-amber-700"
                        >
                          Add to Bag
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
            <aside className="m-4 h-fit min-w-0 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:m-5 md:p-7 lg:sticky lg:top-24 lg:m-0 lg:my-5">
              <div className="mb-5 flex items-center justify-between border-b border-stone-100 pb-4">
                <p
                  className="text-2xl font-light text-stone-900"
                  style={{ fontFamily: "Cormorant Garamond, serif" }}
                >
                  Your Collection
                </p>
                <span className="rounded-full bg-[rgb(248,246,241)] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-stone-600">
                  {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"}
                </span>
              </div>

              {/* Mini Preview Strip */}
              <div className="mb-5 flex items-center gap-2">
                {wishlist.slice(0, 4).map((item) => (
                  <div
                    key={item._id}
                    className="h-14 w-12 shrink-0 overflow-hidden rounded-xl border border-stone-100 bg-stone-100"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
                {wishlist.length > 4 && (
                  <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-[rgb(248,246,241)] text-xs font-medium text-stone-600">
                    +{wishlist.length - 4}
                  </div>
                )}
              </div>

              {/* Breakdown */}
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-stone-500">
                  <span>Saved pieces</span>
                  <span className="font-medium text-stone-800">{wishlist.length}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Collection value</span>
                  <span className="font-semibold text-stone-900">
                    ₦{collectionValue.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="my-5 rounded-xl bg-[rgb(248,246,241)] px-4 py-3 text-center">
                <p className="text-[11px] leading-5 text-stone-500">
                  Move all your saved favourites to your bag in one tap whenever you&apos;re ready.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddAllToBag}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-4 text-xs font-medium tracking-[0.2em] text-white shadow-sm transition hover:bg-gold-dark active:scale-[0.99]"
              >
                {addedAll ? (
                  <>
                    <Check size={16} />
                    ADDED TO BAG
                  </>
                ) : (
                  <>
                    <ShoppingBag size={16} />
                    ADD ALL TO BAG
                  </>
                )}
              </button>

              {addedAll && (
                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="mt-2.5 w-full rounded-full bg-stone-900 py-3 text-[11px] font-medium tracking-[0.18em] text-white transition hover:bg-stone-800"
                >
                  VIEW BAG
                </button>
              )}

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

export default Wishlist