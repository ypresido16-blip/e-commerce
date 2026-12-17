import { useState } from "react"
import { useOutletContext, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import ProductGrid from "./ProductGrid"
import bannerImage from "../assets/second-bg.jpg"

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
  // remembers which button was tapped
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

      {/* Banner picture */}
      <div className="relative h-48 md:h-72">
        <img src={bannerImage} alt="" className="h-full w-full object-cover" />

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

      {/* Cream box, pulled up over the picture */}
      <div className="relative -mt-6 flex-1 overflow-hidden rounded-t-[30px] bg-[#F8EEDF] pb-28">

        {/* Category buttons */}
        <div className="flex gap-2 overflow-x-auto px-3 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-8">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 rounded-full px-5 py-2 text-sm ${
                filter === activeFilter ? "bg-gold text-white" : "bg-white/70 text-stone-800"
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