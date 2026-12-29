import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowRight, Check, Mail, MessageCircle } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

const NEWSLETTER_KEY = "hoa-newsletter-email"

const Footer = () => {
  const footerRef = useRef(null)
  const [email, setEmail] = useState("")
  const [subscribedEmail, setSubscribedEmail] = useState(() => {
    try {
      return localStorage.getItem(NEWSLETTER_KEY) || ""
    } catch {
      return ""
    }
  })

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".footer-reveal", {
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 90%",
          once: true,
        },
        opacity: 0,
        y: 22,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
      })
    }, footerRef)
    return () => ctx.revert()
  }, [])

  const handleSubscribe = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes("@")) return
    setSubscribedEmail(trimmed)
    setEmail("")
    try {
      localStorage.setItem(NEWSLETTER_KEY, trimmed)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <footer
      ref={footerRef}
      className="border-t border-gold/25 bg-[#080808] text-[#F8EEDF]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-16 md:grid-cols-2 md:px-12 lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.2fr] lg:px-16">
        {/* Brand */}
        <div className="footer-reveal flex flex-col gap-4">
          <div>
            <h2
              className="text-2xl font-semibold tracking-[0.14em] text-gold"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              HOUSE OF ALTHEA
            </h2>
            <p className="mt-1 text-[10px] tracking-[0.28em] text-[#F8EEDF]/60">
              LUXURY READY TO WEAR
            </p>
          </div>

          <p className="max-w-xs text-xs leading-relaxed text-[#F8EEDF]/60">
            Handcrafted in Lagos with intention. Timeless silhouettes, considered textures, and effortless elegance for every occasion.
          </p>

          {/* Social Links */}
          <div className="mt-1 flex items-center gap-2.5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="House of Althea on Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F8EEDF]/75 transition hover:border-gold hover:text-gold"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[15px] w-[15px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="https://wa.me/2348066131958"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F8EEDF]/75 transition hover:border-emerald-500 hover:text-emerald-400"
            >
              <MessageCircle size={15} />
            </a>
            <a
              href="mailto:concierge@houseofalthea.com"
              aria-label="Email House of Althea"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F8EEDF]/75 transition hover:border-gold hover:text-gold"
            >
              <Mail size={15} />
            </a>
          </div>
        </div>

        {/* Explore */}
        <div className="footer-reveal flex flex-col gap-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            Explore
          </h3>

          <ul className="flex flex-col gap-2.5 text-xs tracking-[0.14em] text-[#F8EEDF]/70">
            <li>
              <Link to="/shop" className="uppercase transition hover:text-gold">
                Shop Collection
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Clothes" className="uppercase transition hover:text-gold">
                Clothes
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Shoes" className="uppercase transition hover:text-gold">
                Shoes
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Bags" className="uppercase transition hover:text-gold">
                Bags
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="uppercase transition hover:text-gold">
                Wishlist
              </Link>
            </li>
          </ul>
        </div>

        {/* Atelier & Concierge */}
        <div className="footer-reveal flex flex-col gap-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            Lagos Atelier
          </h3>

          <div className="space-y-2.5 text-xs leading-relaxed text-[#F8EEDF]/65">
            <p>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#F8EEDF]/90">
                Hours
              </span>
              Mon – Sat · 9:00 AM – 7:00 PM WAT
            </p>
            <p>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#F8EEDF]/90">
                Concierge
              </span>
              <a
                href="https://wa.me/2348066131958"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-gold"
              >
                +234 806 613 1958
              </a>
            </p>
            <p>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-[#F8EEDF]/90">
                Client Care
              </span>
              <Link to="/profile" className="transition hover:text-gold">
                Track Your Order
              </Link>
            </p>
          </div>
        </div>

        {/* Newsletter */}
        <div className="footer-reveal flex flex-col gap-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            The Private List
          </h3>
          <p className="text-xs leading-relaxed text-[#F8EEDF]/65">
            Early access to new drops, capsule edits, and private Lagos trunk shows.
          </p>

          {subscribedEmail ? (
            <div className="flex items-center gap-2 rounded-2xl border border-gold/35 bg-gold/10 px-4 py-3 text-xs text-gold">
              <Check size={15} className="shrink-0" />
              <span className="truncate">You&apos;re on the list · {subscribedEmail}</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address for newsletter"
                className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-[#F8EEDF] placeholder-[#F8EEDF]/40 outline-none transition focus:border-gold"
              />
              <button
                type="submit"
                aria-label="Join newsletter"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-[#d4a024]"
              >
                Join
                <ArrowRight size={13} />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Bottom hairline bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 pb-24 pt-6 text-[10px] uppercase tracking-[0.22em] text-[#F8EEDF]/45 md:flex-row md:px-12 md:py-6 lg:px-16">
          <p>© 2026 House of Althea. All rights reserved.</p>
          <p className="text-gold/75">Lagos · Nationwide Delivery</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
