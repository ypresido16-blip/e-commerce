import { useEffect, useRef, useState } from "react"
import { useOutletContext, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowLeft, ArrowUpDown } from "lucide-react"
import ProductGrid from "./ProductGrid"
import tailor from "../assets/tailor.jpg"

const FILTERS = ["All", "Clothes", "Shoes", "Bags", "Others"]

const PRICE_RANGES = [
  { id: "all", label: "All Prices" },
  { id: "under-25k", label: "Under ₦25k" },
  { id: "25k-60k", label: "₦25k – ₦60k" },
  { id: "over-60k", label: "₦60k+" },
]

const SORT_OPTIONS = [
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
]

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
  const [searchParams, setSearchParams] = useSearchParams()
  const pillRefs = useRef({})

  const getValidCategory = (raw) => {
    if (!raw) return "All"
    const match = FILTERS.find((f) => f.toLowerCase() === raw.trim().toLowerCase())
    return match || "All"
  }

  const [activeFilter, setActiveFilter] = useState(() =>
    getValidCategory(searchParams.get("category"))
  )
  const [sortBy, setSortBy] = useState("newest")
  const [priceRange, setPriceRange] = useState("all")

  useEffect(() => {
    const paramFilter = getValidCategory(searchParams.get("category"))
    setActiveFilter(paramFilter)
  }, [searchParams])

  useEffect(() => {
    pillRefs.current[activeFilter]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    })
  }, [activeFilter])

  const handleSelectFilter = (filter) => {
    setActiveFilter(filter)
    const next = new URLSearchParams(searchParams)
    if (filter === "All") {
      next.delete("category")
    } else {
      next.set("category", filter)
    }
    setSearchParams(next, { replace: true })
  }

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

      <div className="relative h-65 md:h-72">
        <img src={tailor} alt="" className="h-full w-full object-cover" />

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

      <div className="relative -mt-6 flex-1 overflow-hidden rounded-t-[30px] bg-[#F8EEDF] pb-28">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto px-3 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-8">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              ref={(el) => {
                pillRefs.current[filter] = el
              }}
              onClick={() => handleSelectFilter(filter)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition md:px-5 ${
                filter === activeFilter
                  ? "bg-gold font-medium text-white"
                  : "bg-white/70 text-stone-800 hover:bg-white"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Price-Range Filter & Sort Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 px-3 md:px-8">
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {PRICE_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                onClick={() => setPriceRange(range.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  priceRange === range.id
                    ? "border-stone-900 bg-stone-900 text-[#F8EEDF]"
                    : "border-stone-300/80 bg-white/60 text-stone-700 hover:border-gold hover:bg-white"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-full border border-stone-300/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-stone-800">
            <ArrowUpDown size={13} className="text-gold-dark" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent pr-1 text-xs font-medium text-stone-800 outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ProductGrid
          shopLayout
          activeCategory={activeFilter}
          sortBy={sortBy}
          priceRange={priceRange}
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