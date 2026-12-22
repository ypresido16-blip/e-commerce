import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Plus } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import contactbg from "../assets/constact-us-bg.jpg"
import tailorImg from "../assets/tailor.jpg"
import jacketImg from "../assets/jacket.jpg"
import sneakersImg from "../assets/classicsneakers.jpg"

gsap.registerPlugin(ScrollTrigger)

const Paperclip = ({ className = "" }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 44"
    fill="none"
    className={`h-9 w-5 ${className}`}
  >
    <path
      d="M7 14V31C7 35.4183 10.5817 39 15 39C19.4183 39 23 35.4183 23 31V9C23 5.13401 19.866 2 16 2C12.134 2 9 5.13401 9 9V29C9 31.2091 10.7909 33 13 33C15.2091 33 17 31.2091 17 29V13"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
)

const ATELIER_ITEMS = [
  {
    category: "handmade",
    image: tailorImg,
    alt: "Handmade tailoring",
    points: ["Cut & sewn by hand", "Intentional stitching", "Built to endure"],
  },
  {
    category: "fabrics",
    image: jacketImg,
    alt: "Selected luxury jacket fabric",
    points: ["Fine chosen textiles", "Rich textures & drape", "Small-batch drops"],
  },
  {
    category: "footwear",
    image: sneakersImg,
    alt: "Handcrafted sneakers",
    points: ["Everyday comfort", "Clean modern lines", "Signature finishes"],
  },
]

const BRAND_NOTES = [
  {
    tag: "01 · CRAFT",
    title: "100% Handmade Stories",
    body: "Every piece reflects the patience, character, and care of the skilled hands that shaped it.",
  },
  {
    tag: "02 · COMMUNITY",
    title: "Support Local Artisans",
    body: "When you wear House of Althea, you directly sustain independent makers and local craftsmanship.",
  },
  {
    tag: "03 · SERVICE",
    title: "Personal WhatsApp Concierge",
    body: "Sizing help, custom requests, and delivery updates — real people ready to assist you directly.",
  },
]

const GRID_BG_STYLE = {
  backgroundColor: "#F8EEDF",
  backgroundImage:
    "linear-gradient(to right, rgba(201,162,39,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,162,39,0.12) 1px, transparent 1px)",
  backgroundSize: "26px 26px",
}

const About = () => {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".about-card", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 92%",
          once: true,
        },
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "all",
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      style={GRID_BG_STYLE}
      className="relative overflow-hidden border-y border-stone-300/70 px-4 py-16 text-stone-900 sm:px-6 md:px-10 md:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top editorial eyebrow */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-stone-300/80 pb-4">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-gold" />
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-stone-700">
              why house of althea?
            </p>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-500">
            atelier journal · est. 2026
          </p>
        </div>

        {/* 3-Column Scrapbook / Moodboard Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start lg:gap-9">
          {/* LEFT CARD: Polaroid & Brand Intro */}
          <article className="about-card relative rounded-2xl border border-stone-300/90 bg-[#FFFDF8] p-5 shadow-[0_10px_30px_rgba(28,25,23,0.06)] sm:p-6">
            <Paperclip className="pointer-events-none absolute -top-4 left-6 -rotate-6 text-stone-500/80" />

            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-stone-700">
                House of Althea
              </span>
              <span className="font-mono text-[10px] text-stone-400">01/03</span>
            </div>

            <h2
              className="mt-5 text-center text-3xl font-medium tracking-wide text-stone-900 sm:text-4xl"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              our story<span className="text-gold">_</span>
            </h2>

            {/* Polaroid photo frame */}
            <div className="mx-auto mt-5 max-w-[260px] -rotate-1 rounded-sm border border-stone-200 bg-white p-2.5 pb-6 shadow-md transition duration-300 hover:rotate-0">
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200">
                <img
                  src={contactbg}
                  alt="House of Althea handmade studio"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2.5 text-center font-mono text-[10px] tracking-[0.14em] text-stone-500">
                crafted with soul
              </p>
            </div>

            <div className="mt-6 space-y-3 font-mono text-[12px] leading-6 text-stone-600">
              <p>
                More than a brand — we are a home for handmade stories. Every
                piece is created with intention, luxury quality, and respect for
                the hands that made it.
              </p>
              <p>
                From the fabric that shapes it to the person who wears it,
                House of Althea brings timeless craft to everyday confidence.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-dashed border-stone-300 pt-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-stone-900 transition hover:text-gold"
              >
                Explore collection
                <ArrowRight size={13} />
              </Link>
              <span className="font-mono text-[10px] text-gold">●</span>
            </div>
          </article>

          {/* CENTER CARD: Accent Bar + Craftsmanship Moodboard */}
          <article className="about-card relative overflow-hidden rounded-2xl border border-stone-300/90 bg-[#FFFDF8] shadow-[0_10px_30px_rgba(28,25,23,0.06)] md:-mt-4">
            {/* Solid accent header bar inspired by the reference */}
            <div className="flex items-center justify-between bg-stone-900 px-5 py-3.5 text-white">
              <span className="font-mono text-xs tracking-[0.18em] text-[#F8EEDF]">
                inspiration
              </span>
              <Plus size={15} className="text-gold" />
            </div>

            <div className="p-5 sm:p-6">
              <p
                className="mb-4 text-center text-2xl font-medium italic text-stone-800"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Handmade Stories.
              </p>

              {/* Stacked lookbook rows */}
              <div className="space-y-3.5">
                {ATELIER_ITEMS.map((item) => (
                  <div
                    key={item.category}
                    className="flex gap-3.5 rounded-xl border border-stone-200 bg-white p-2.5 transition hover:border-gold/60"
                  >
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 py-0.5">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-900">
                        {item.category}
                      </p>
                      <ul className="mt-1.5 space-y-0.5 font-mono text-[10.5px] leading-4 text-stone-500">
                        {item.points.map((point) => (
                          <li key={point}>• {point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-center">
                <a
                  href="#contact us"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-white transition hover:bg-gold-dark active:scale-[0.99]"
                >
                  Ask About Custom Pieces
                </a>
              </div>
            </div>
          </article>

          {/* RIGHT CARD: Paperclipped Brand Notes */}
          <article className="about-card relative rounded-2xl border border-stone-300/90 bg-[#FFFDF8] p-5 shadow-[0_10px_30px_rgba(28,25,23,0.06)] sm:p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-stone-700">
                House of Althea
              </span>
              <span className="font-mono text-[10px] text-stone-400">03/03</span>
            </div>

            <h2
              className="mt-5 text-center text-3xl font-medium tracking-wide text-stone-900 sm:text-4xl"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              why choose us
            </h2>

            <div className="mt-6 space-y-5">
              {BRAND_NOTES.map((note) => (
                <div
                  key={note.tag}
                  className="relative rounded-xl border border-stone-200 bg-white pt-5 transition hover:border-gold/60"
                >
                  <Paperclip className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-stone-400" />

                  <div className="border-b border-stone-100 px-4 pb-3">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-gold">
                      {note.tag}
                    </p>
                    <p className="mt-1 font-mono text-[13px] font-semibold text-stone-900">
                      {note.title}
                    </p>
                  </div>

                  <p className="px-4 py-3 font-mono text-[11px] leading-5 text-stone-500">
                    {note.body}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

export default About