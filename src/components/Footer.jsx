import { Link } from "react-router-dom"
import { MessageCircle } from "lucide-react"

const QUICK_LINKS = [
  { label: "Collection", to: "/shop" },
  { label: "About Us", to: "/#about" },
  { label: "Contact Us", to: "/#contact-us" },
]

const ACCOUNT_LINKS = [
  { label: "My Bag", to: "/cart" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Profile", to: "/profile" },
]

const WHATSAPP_URL = "https://wa.me/2348066131958"

const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-black text-white">
      <div className="grid grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 md:grid-cols-4 md:gap-10 md:px-10 md:py-12">
        {/* Brand */}
        <div className="flex flex-col gap-3 sm:col-span-2 md:col-span-1">
          <h2
            className="text-2xl font-semibold tracking-[0.18em] text-gold"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            HOUSE OF ALTHEA
          </h2>

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-stone-400">
            Luxury Ready To Wear
          </p>

          <p className="mt-1 text-sm leading-relaxed text-stone-500">
            Handcrafted with passion. Designed for the extraordinary.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-3.5">
          <h3
            className="text-sm font-semibold tracking-[0.2em] text-gold"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            EXPLORE
          </h3>

          <ul className="flex flex-col gap-2.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-xs uppercase tracking-[0.18em] text-stone-400 transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account Links */}
        <div className="flex flex-col gap-3.5">
          <h3
            className="text-sm font-semibold tracking-[0.2em] text-gold"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            YOUR SPACE
          </h3>

          <ul className="flex flex-col gap-2.5">
            {ACCOUNT_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-xs uppercase tracking-[0.18em] text-stone-400 transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="flex flex-col gap-3.5">
          <h3
            className="text-sm font-semibold tracking-[0.2em] text-gold"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            CONCIERGE
          </h3>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-stone-300 transition-colors hover:text-gold"
          >
            <MessageCircle size={16} className="shrink-0 text-gold" />
            WhatsApp Us
          </a>

          <p className="text-xs leading-5 text-stone-500">
            We typically respond within a few hours.
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 px-4 pb-20 pt-5 sm:px-6 md:px-10 md:py-5">
        <div className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-center">
          <p className="text-[10px] tracking-[0.2em] text-stone-500 md:text-xs">
            © 2026 HOUSE OF ALTHEA. ALL RIGHTS RESERVED.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
            Made With Intention
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
