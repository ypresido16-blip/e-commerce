import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight,
  Award,
  HeartHandshake,
  ShoppingBag,
  Sparkles,
} from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import contactbg from "../assets/constact-us-bg.jpg"

gsap.registerPlugin(ScrollTrigger)

const PILLARS = [
  {
    title: "100% Handmade",
    subtitle: "Crafted with care & soul",
    icon: Sparkles,
  },
  {
    title: "Luxury Quality",
    subtitle: "Thoughtfully chosen fabrics",
    icon: Award,
  },
  {
    title: "Local Artisans",
    subtitle: "Supporting skilled hands",
    icon: HeartHandshake,
  },
  {
    title: "Ready To Wear",
    subtitle: "Effortless, timeless pieces",
    icon: ShoppingBag,
  },
]

const About = () => {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".about-reveal", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="overflow-hidden bg-[#F8EEDF] px-5 py-20 text-stone-900 md:px-12 md:py-28 lg:px-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 lg:gap-16">
        {/* Left: Editorial Copy & Pillars */}
        <div className="flex flex-col gap-6">
          <div className="about-reveal flex items-center gap-3">
            <span className="h-px w-8 bg-gold" />
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
              Why House of Althea?
            </p>
          </div>

          <h2
            className="about-reveal text-4xl font-semibold leading-[1.1] tracking-tight text-stone-900 sm:text-5xl lg:text-[54px]"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            More than a brand…
            <br />
            A home for{" "}
            <span className="italic font-medium text-gold">
              Handmade Stories.
            </span>
          </h2>

          <p className="about-reveal max-w-lg text-sm leading-7 text-stone-600 md:text-[15px]">
            We connect you with pieces crafted by hand, with intention, quality,
            and soul. Every garment tells a story of the hands that made it, the
            fabric that shapes it, and the person who wears it.
          </p>

          {/* Modern Pillar Cards */}
          <div className="about-reveal mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PILLARS.map(({ title, subtitle, icon: Icon }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-stone-200/80 bg-white/75 p-4 shadow-sm backdrop-blur-sm transition hover:border-gold/50 hover:bg-white"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold">
                  <Icon size={17} strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-stone-900">{title}</p>
                  <p className="mt-0.5 text-xs text-stone-500">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="about-reveal mt-2 flex flex-wrap items-center gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold active:scale-[0.98]"
            >
              Explore Collection
              <ArrowRight size={15} />
            </Link>

            <a
              href="#contact us"
              className="inline-flex items-center gap-1.5 border-b border-stone-400 pb-1 text-xs font-medium uppercase tracking-[0.18em] text-stone-700 transition hover:border-gold hover:text-gold"
            >
              Get in Touch
            </a>
          </div>
        </div>

        {/* Right: Editorial Image Frame */}
        <div className="about-reveal relative mx-auto w-full max-w-lg md:max-w-none">
          {/* Decorative offset frame on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute -bottom-4 -right-4 h-full w-full rounded-3xl border border-gold/45"
          />

          <div className="relative h-[420px] w-full overflow-hidden rounded-3xl bg-stone-200 shadow-lg sm:h-[480px] lg:h-[540px]">
            <img
              src={contactbg}
              alt="House of Althea handmade craftsmanship"
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 hover:scale-105"
            />

            {/* Soft bottom gradient for readable badge */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/20 bg-white/15 px-4 py-3 text-white backdrop-blur-md">
              <p className="text-[10px] uppercase tracking-[0.25em] text-gold">
                House of Althea
              </p>
              <p
                className="mt-0.5 text-lg font-medium leading-snug"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Crafted by hand, worn with timeless confidence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About