import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react"
import gsap from "gsap"
import newbgg from "../assets/new bgg.jpg"
import secondbg from "../assets/second-bg.jpg"
import thirdslidebg from "../assets/third-slide-bg.jpg"

const SLIDES = [
  {
    id: "arrivals",
    image: newbgg,
    eyebrow: "New Season",
    title: ["Ready to Wear", "Collection"],
    cta: "Browse All",
  },
  {
    id: "craft",
    image: secondbg,
    eyebrow: "Artisan Made",
    title: ["Handmade Shoes", "& Tailored Pieces"],
    cta: "Explore Craft",
  },
  {
    id: "atelier",
    image: thirdslidebg,
    eyebrow: "House of Althea",
    title: ["Timeless Style,", "Made for You"],
    cta: "Shop Now",
  },
]

const Hero = () => {
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [touchStart, setTouchStart] = useState(0)
  const sectionRef = useRef(null)

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
  }

  const handleTouchStart = (e) => {
    setTouchStart(e.touches[0].clientX)
  }

  const handleTouchEnd = (e) => {
    const touchEnd = e.changedTouches[0].clientX
    const touchDiff = touchStart - touchEnd

    if (touchDiff > 50) {
      nextSlide()
    } else if (touchDiff < -50) {
      prevSlide()
    }
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      const slide = sectionRef.current?.querySelectorAll(".slide")[currentSlide]
      if (!slide) return
      const texts = slide.querySelectorAll(".anim")

      gsap.fromTo(
        texts,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.12, ease: "power3.out", delay: 0.2 }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [currentSlide])

  return (
    <section
      ref={sectionRef}
      className="relative h-[45vh] min-h-[380px] w-full overflow-hidden bg-black md:h-[82vh]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides track */}
      <div
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        className="flex h-full transition-transform duration-500 ease-out"
      >
        {SLIDES.map((slide) => (
          <div
            key={slide.id}
            style={{ backgroundImage: `url(${slide.image})` }}
            className="slide relative flex h-full w-full shrink-0 items-end bg-cover bg-center"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15" />

            <div className="relative max-w-2xl px-6 pb-14 md:p-14 md:pb-16">
              <p className="anim mb-2.5 text-[10px] font-medium uppercase tracking-[0.28em] text-gold md:text-xs">
                {slide.eyebrow}
              </p>

              <h1
                className="anim text-4xl font-semibold leading-[1.04] text-white sm:text-5xl md:text-7xl"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                {slide.title[0]} <br /> {slide.title[1]}
              </h1>

              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="anim mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-900 shadow-lg transition hover:bg-gold hover:text-black active:scale-95 md:mt-6 md:px-6 md:py-3"
              >
                {slide.cta}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop arrow controls */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-6 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/20 bg-black/30 p-2.5 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black md:block"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-6 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/20 bg-black/30 p-2.5 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black md:block"
      >
        <ChevronRight size={22} />
      </button>

      {/* Bottom-center progress indicator bars */}
      <div
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 md:bottom-8"
        role="tablist"
        aria-label="Hero slides"
      >
        {SLIDES.map((slide, index) => {
          const active = index === currentSlide
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => setCurrentSlide(index)}
              className={`h-1 rounded-full transition-all duration-300 ${
                active ? "w-8 bg-white" : "w-3.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          )
        })}
      </div>

      {/* Bottom-right view collection pill (desktop) / compact counter (mobile) */}
      <button
        type="button"
        onClick={() => navigate("/shop")}
        className="absolute bottom-14 right-6 hidden items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-gold hover:bg-gold hover:text-black md:inline-flex md:right-14"
      >
        <ShoppingBag size={13} />
        View Collection
      </button>

      <div className="pointer-events-none absolute bottom-5 right-6 text-xs font-medium tracking-[0.2em] text-white/80 tabular-nums md:hidden">
        {String(currentSlide + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
      </div>
    </section>
  )
}

export default Hero