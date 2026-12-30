import { Link } from "react-router-dom"
import { ArrowRight, Home, ShoppingBag } from "lucide-react"

const NotFound = () => {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#F8EEDF] px-5 py-20 text-center text-stone-900">
      <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-gold-dark">
        House of Althea · 404
      </p>

      <h1
        className="mt-3 text-5xl font-semibold tracking-tight text-stone-900 md:text-7xl"
        style={{ fontFamily: "Cormorant Garamond, serif" }}
      >
        Page Not Found
      </h1>

      <p className="mt-4 max-w-md text-sm leading-7 text-stone-600">
        The piece or page you&apos;re looking for may have moved or is no longer
        available. Let&apos;s bring you back to our showroom.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8EEDF] transition hover:bg-gold hover:text-black active:scale-[0.98]"
        >
          <Home size={14} />
          Back Home
        </Link>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-[#FFFDF9] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-stone-800 transition hover:border-gold hover:text-stone-950 active:scale-[0.98]"
        >
          <ShoppingBag size={14} />
          Explore Shop
          <ArrowRight size={13} />
        </Link>
      </div>
    </main>
  )
}

export default NotFound
