import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight, Clock, MapPin, MessageCircle } from "lucide-react"
import goldbg from "../assets/gold-bg.jpg"

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP_CONCIERGE_URL = `https://wa.me/2348066131958?text=${encodeURIComponent(
  "Hello House of Althea Concierge, I'd love assistance with an order or styling request."
)}`

const Contact = () => {
  const contactRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".contact-animate", {
        scrollTrigger: {
          trigger: contactRef.current,
          start: "top 82%",
          once: true,
        },
        opacity: 0,
        y: 28,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
      })
    }, contactRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="contact-us"
      ref={contactRef}
      style={{ backgroundImage: `url(${goldbg})` }}
      className="relative overflow-hidden border-t border-gold/25 bg-cover bg-center px-6 py-20 text-[#F8EEDF] md:px-14 lg:px-20 lg:py-24"
    >
      {/* Layered dark luxury vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/90 via-black/80 to-black/70" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        {/* Editorial Left Copy */}
        <div className="flex flex-col items-start gap-4">
          <div className="contact-animate inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gold" />
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
              Private Concierge
            </p>
          </div>

          <h2
            className="contact-animate text-4xl font-light leading-[1.08] tracking-wide text-[#F8EEDF] sm:text-5xl lg:text-6xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Tailored service,
            <br />
            <span className="italic text-gold">one message away.</span>
          </h2>

          <p className="contact-animate max-w-xl text-sm leading-relaxed text-[#F8EEDF]/75 md:text-base">
            Have a question about sizing, custom fittings, express Lagos dispatch, or nationwide delivery? Speak directly with our styling team on WhatsApp.
          </p>

          <div className="contact-animate mt-2 flex flex-wrap items-center gap-4">
            <a
              href={WHATSAPP_CONCIERGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 rounded-full bg-gold px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black shadow-[0_10px_28px_rgba(184,134,11,0.28)] transition hover:bg-[#d4a024] active:scale-[0.98]"
            >
              <MessageCircle size={16} strokeWidth={2} />
              WhatsApp Concierge
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>

            <span className="text-[11px] uppercase tracking-[0.2em] text-[#F8EEDF]/60">
              Replies in under 2 hours
            </span>
          </div>
        </div>

        {/* Lagos Atelier Info Panel */}
        <div className="contact-animate rounded-3xl border border-gold/25 bg-black/55 p-6 backdrop-blur-md md:p-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-gold">
            Lagos Atelier
          </p>
          <h3
            className="mt-1.5 text-2xl font-light text-[#F8EEDF]"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Hours &amp; Dispatch
          </h3>

          <div className="mt-6 space-y-5 border-t border-white/10 pt-5 text-sm">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#F8EEDF]">
                  Opening Hours
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#F8EEDF]/70">
                  Monday – Saturday · 9:00 AM – 7:00 PM WAT
                  <br />
                  Sunday · Private appointments &amp; WhatsApp
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#F8EEDF]">
                  Delivery Coverage
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#F8EEDF]/70">
                  Same-day dispatch across Lagos
                  <br />
                  Tracked nationwide delivery (2–5 business days)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact