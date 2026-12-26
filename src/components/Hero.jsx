import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import newbgg from "../assets/new bgg.jpg"
import secondbg from "../assets/second-bg.jpg"
import thirdslidebg from "../assets/third-slide-bg.jpg"

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const SLIDES = [
  {
    id: "arrivals",
    video: "/videos/hero-1-cut.mp4",
    poster: newbgg,
    eyebrow: "01 · Pattern & Cut",
    title: ["Measured & Cut", "From Raw Cloth"],
    cta: "Browse All",
  },
  {
    id: "craft",
    video: "/videos/hero-2-sew.mp4",
    poster: secondbg,
    eyebrow: "02 · Precision Sewing",
    title: ["Sewn Stitch", "By Stitch"],
    cta: "Explore Craft",
  },
  {
    id: "atelier",
    video: "/videos/hero-3-finish.mp4",
    poster: thirdslidebg,
    eyebrow: "03 · Finished Piece",
    title: ["Timeless Style,", "Made for You"],
    cta: "Shop Now",
  },
]

const Hero = () => {
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [touchStart, setTouchStart] = useState(0)
  const sectionRef = useRef(null)
  const videoRefs = useRef([])
  const targetTimesRef = useRef(SLIDES.map(() => 0))
  const currentSlideRef = useRef(0)
  const unlockedRef = useRef(false)

  useEffect(() => {
    currentSlideRef.current = currentSlide
  }, [currentSlide])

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

  // GSAP ScrollTrigger: pins Hero and scrubs the 3 garment-making videos from start to finish
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    // Unlock all 3 videos on first mobile touch/pointer so currentTime scrubbing works on iOS/Android
    const unlockVideos = () => {
      if (unlockedRef.current) return
      unlockedRef.current = true
      videoRefs.current.forEach((video) => {
        if (!video) return
        const p = video.play()
        if (p && typeof p.then === "function") {
          p.then(() => video.pause()).catch(() => {
            unlockedRef.current = false
          })
        }
      })
    }

    window.addEventListener("touchstart", unlockVideos, { passive: true, once: true })
    window.addEventListener("pointerdown", unlockVideos, { passive: true, once: true })

    let rafId = 0
    const syncFrames = () => {
      const idx = currentSlideRef.current
      const video = videoRefs.current[idx]
      if (
        video &&
        video.readyState >= 1 &&
        Number.isFinite(video.duration) &&
        video.duration > 0 &&
        !video.seeking
      ) {
        const target = targetTimesRef.current[idx] || 0
        if (Math.abs(video.currentTime - target) > 0.025) {
          video.currentTime = target
        }
      }
      rafId = requestAnimationFrame(syncFrames)
    }
    rafId = requestAnimationFrame(syncFrames)

    const onLoadedMeta = (e) => {
      e.currentTarget.pause()
      ScrollTrigger.refresh()
    }

    const videos = videoRefs.current.filter(Boolean)
    videos.forEach((v) => v.addEventListener("loadedmetadata", onLoadedMeta))

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => (window.innerWidth < 768 ? "+=180%" : "+=220%"),
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress
          const segment = 1 / SLIDES.length
          const idx = Math.min(SLIDES.length - 1, Math.floor(p / segment))
          const localProgress = Math.min(1, Math.max(0, (p - idx * segment) / segment))

          const video = videoRefs.current[idx]
          if (video && Number.isFinite(video.duration) && video.duration > 0) {
            targetTimesRef.current[idx] = localProgress * Math.max(video.duration - 0.05, 0)
          }

          setCurrentSlide((prev) => (prev === idx ? prev : idx))
        },
      })
    }, sectionRef)

    return () => {
      cancelAnimationFrame(rafId)
      videos.forEach((v) => v.removeEventListener("loadedmetadata", onLoadedMeta))
      window.removeEventListener("touchstart", unlockVideos)
      window.removeEventListener("pointerdown", unlockVideos)
      ctx.revert()
    }
  }, [])

  // Slide text entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const slide = sectionRef.current?.querySelectorAll(".slide")[currentSlide]
      if (!slide) return
      const texts = slide.querySelectorAll(".anim")

      gsap.fromTo(
        texts,
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.12, ease: "power3.out", delay: 0.15 }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [currentSlide])

  return (
    <section
      ref={sectionRef}
      className="relative h-[78vh] min-h-[480px] w-full overflow-hidden bg-black md:h-screen"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides track */}
      <div
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        className="flex h-full transition-transform duration-500 ease-out"
      >
        {SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className="slide relative flex h-full w-full shrink-0 items-end overflow-hidden"
          >
            <video
              ref={(el) => {
                videoRefs.current[index] = el
              }}
              src={slide.video}
              poster={slide.poster}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />

            <div className="relative z-10 max-w-2xl px-6 pb-14 md:p-14 md:pb-16">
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
        className="absolute left-6 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/20 bg-black/30 p-2.5 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black md:block"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/20 bg-black/30 p-2.5 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black md:block"
      >
        <ChevronRight size={22} />
      </button>

      {/* Bottom-center progress indicator bars */}
      <div
        className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 md:bottom-8"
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
        className="absolute bottom-14 right-6 z-10 hidden items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-gold hover:bg-gold hover:text-black md:inline-flex md:right-14"
      >
        <ShoppingBag size={13} />
        View Collection
      </button>

      <div className="pointer-events-none absolute bottom-5 right-6 z-10 text-xs font-medium tracking-[0.2em] text-white/80 tabular-nums md:hidden">
        {String(currentSlide + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
      </div>
    </section>
  )
}

export default Hero