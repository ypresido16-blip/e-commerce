import { useState } from "react"
import { useOutletContext, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import ProductGrid from "./ProductGrid"
import tailor from "../assets/tailor.jpg"

const FILTERS = ["All", "Clothes", "Shoes", "Bags", "Others"]

const Shop = () => {
  const {
    searchTerm,
    addToCart,
    decreaseQty,
    increaseQty,
    cart,
    wishlist,
    toggleWishlist
  } = useOutletContext()
  const navigate = useNavigate()
  
  const [activeFilter, setActiveFilter] = useState("All")

  return (
    <div className="flex min-h-screen flex-col bg-black md:px-6 lg:px-10">

      {/* Heading */}
      <div className="relative flex items-center justify-center py-4">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="absolute left-4 text-[#F8EEDF] hover:text-gold"
        >
          <ArrowLeft size={20} />
        </button>

        <h1
          className="text-xl text-[#F8EEDF]"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          Shop
        </h1>
      </div>

  
      <div className="relative    h-65 md:h-72">
        <img src={tailor} alt="" className="h-full   w-full   object-cover" />

        <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-emerald-950/90 to-emerald-950/40 px-4 pb-4 md:px-8">
          <h2
            className="text-3xl text-[#F8EEDF] md:text-5xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Our Collection
          </h2>
          <p className="mt-1 text-sm text-[#F8EEDF]/90">
            Timeless pieces. Lasting style.
          </p>
        </div>
      </div>

      <div className="relative -mt-6 flex-1 overflow-hidden rounded-t-[30px] border-t border-white/10 bg-[#0B0B0B] pb-28">

      
        <div className="flex gap-2 overflow-x-auto px-3 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-8">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.1em] transition ${
                filter === activeFilter
                  ? "bg-gold font-semibold text-black"
                  : "border border-white/10 bg-white/[0.06] text-stone-300 hover:border-gold/40 hover:text-white"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <ProductGrid
          shopLayout
          activeCategory={activeFilter}
          searchTerm={searchTerm}
          addToCart={addToCart}
          increaseQty={increaseQty}
          decreaseQty={decreaseQty}
          cart={cart}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
        />
      </div>
    </div>
  )
}

export default Shop