import { useEffect, useRef } from "react"
import { ArrowRight, Clock, MessageCircle } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import goldbg from "../assets/gold-bg.jpg"

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP_URL = `https://wa.me/2348066131958?text=${encodeURIComponent(
  "Hello House of Althea, I have a question about an order or custom piece."
)}`

const Contact = () => {
  const contactRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".contact-animate", {
        scrollTrigger: {
          trigger: contactRef.current,
          start: "top 90%",
          once: true,
        },
        opacity: 0,
        y: 22,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "all",
      })
    }, contactRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="contact-us"
      ref={contactRef}
      style={{ backgroundImage: `url(${goldbg})` }}
      className="relative overflow-hidden bg-cover bg-center px-5 py-20 text-white md:px-12 md:py-28 lg:px-20"
    >
      {/* Layered luxury dark scrim for crisp readability */}
      <div className="pointer-events-none absolute inset-0 bg-black/65" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/30" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="contact-animate flex items-center gap-3">
          <span className="h-px w-8 bg-gold" />
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
            Get in Touch
          </p>
        </div>

        <h2
          className="contact-animate mt-3 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          Let&apos;s Create Something{" "}
          <span className="italic font-medium text-gold">Timeless.</span>
        </h2>

        <p className="contact-animate mt-4 max-w-xl text-sm leading-7 text-stone-200/90 md:text-base">
          Have a question about an order, sizing, a custom piece, or delivery?
          Reach out directly on WhatsApp — our concierge team is happy to help.
        </p>

        <div className="contact-animate mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gold px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-black shadow-lg transition hover:bg-gold-dark active:scale-[0.98] sm:w-auto"
          >
            <MessageCircle size={17} />
            Chat With Us on WhatsApp
            <ArrowRight size={15} />
          </a>

          <p className="inline-flex items-center gap-2 text-xs tracking-wide text-stone-300">
            <Clock size={14} className="shrink-0 text-gold" />
            Typically responds within a few hours
          </p>
        </div>
      </div>
    </section>
  )
}

export default Contact