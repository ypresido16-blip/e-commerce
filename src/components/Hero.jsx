import { useState, useRef, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react"
import goldBg from "../assets/gold-bg.jpg"
import secondBg from "../assets/second-bg.jpg"
import thirdSlideBg from "../assets/third-slide-bg.jpg"
import tailorBg from "../assets/tailor.jpg"

const FRAME_COUNT = 360 // Full ~39.5s 6-scene crossfaded atelier film
const FRAME_DIR = "/hero-frames/atelier"
const MOBILE_SLIDE_INTERVAL = 4500

const MOBILE_SLIDES = [
  {
    id: "gold",
    image: goldBg,
    eyebrow: "House of Althea",
    title: ["Golden Silk,", "Pure Motion"],
    cta: "Explore Collection",
  },
  {
    id: "craft",
    image: tailorBg,
    eyebrow: "Bespoke Craft",
    title: ["Tailored", "By Hand"],
    cta: "Explore Craft",
  },
  {
    id: "second",
    image: secondBg,
    eyebrow: "New Arrivals",
    title: ["Precision In", "Every Seam"],
    cta: "Browse Pieces",
  },
  {
    id: "third",
    image: thirdSlideBg,
    eyebrow: "Ready To Wear",
    title: ["Timeless Style,", "Made for You"],
    cta: "Shop Now",
  },
]

const CHAPTERS = [
  {
    id: "silk",
    eyebrow: "01 · The Fabric",
    title: ["Golden Silk,", "Pure Motion"],
    cta: "Explore Collection",
  },
  {
    id: "chalk",
    eyebrow: "02 · Pattern & Chalk",
    title: ["Marked With", "Intention"],
    cta: "Explore Craft",
  },
  {
    id: "cut",
    eyebrow: "03 · The Cut",
    title: ["Tailored", "By Hand"],
    cta: "Browse Pieces",
  },
  {
    id: "stitch",
    eyebrow: "04 · The Stitch",
    title: ["Precision In", "Every Seam"],
    cta: "Explore Craft",
  },
  {
    id: "drape",
    eyebrow: "05 · The Drape",
    title: ["Shaped To", "Fit You"],
    cta: "View Arrivals",
  },
  {
    id: "ready",
    eyebrow: "06 · Ready To Wear",
    title: ["Timeless Style,", "Made for You"],
    cta: "Shop Now",
  },
]

const frameUrl = (index) =>
  `${FRAME_DIR}/frame_${String(index + 1).padStart(3, "0")}.webp`

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)

const getDrawableSize = (bmp) => {
  if (!bmp) return { w: 0, h: 0 }
  if ("naturalWidth" in bmp) return { w: bmp.naturalWidth, h: bmp.naturalHeight }
  return { w: bmp.width, h: bmp.height }
}

/** Draw an ImageBitmap or HTMLImageElement onto canvas with object-fit: cover */
const drawCover = (ctx, bmp, cw, ch, zoom = 1) => {
  const { w: iw, h: ih } = getDrawableSize(bmp)
  if (!iw || !ih) return

  const canvasRatio = cw / ch
  const imgRatio = iw / ih

  let drawW
  let drawH
  if (imgRatio > canvasRatio) {
    drawH = ch * zoom
    drawW = drawH * imgRatio
  } else {
    drawW = cw * zoom
    drawH = drawW / imgRatio
  }

  const dx = (cw - drawW) * 0.5
  const dy = (ch - drawH) * 0.5

  ctx.drawImage(bmp, dx, dy, drawW, drawH)
}

/** Find nearest decoded frame so fast scrolling never shows a blank flash */
const getNearestFrame = (frames, targetIdx) => {
  if (frames[targetIdx]) return frames[targetIdx]
  for (let offset = 1; offset < frames.length; offset++) {
    if (targetIdx - offset >= 0 && frames[targetIdx - offset]) {
      return frames[targetIdx - offset]
    }
    if (targetIdx + offset < frames.length && frames[targetIdx + offset]) {
      return frames[targetIdx + offset]
    }
  }
  return null
}

/** Fetch and decode a WebP frame straight to a GPU-ready ImageBitmap (with Image fallback) */
const fetchDecodedFrame = async (url) => {
  if (typeof createImageBitmap === "function") {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Frame load failed: ${res.status}`)
    const blob = await res.blob()
    return await createImageBitmap(blob)
  }

  return await new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

const Hero = () => {
  const navigate = useNavigate()
  const [chapterIndex, setChapterIndex] = useState(0)
  const [hasScrolled, setHasScrolled] = useState(false)
  const [mobileSlide, setMobileSlide] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const mobileTimerRef = useRef(null)
  const touchStartXRef = useRef(0)
  const touchStartYRef = useRef(0)
  const swipeAxisRef = useRef(null) // null | "x" | "y"

  const trackRef = useRef(null)
  const canvasRef = useRef(null)
  const progressBarRef = useRef(null)
  const framesRef = useRef(new Array(FRAME_COUNT).fill(null))
  const targetProgressRef = useRef(0)
  const smoothProgressRef = useRef(0)
  const activeChapterRef = useRef(0)
  const scrolledRef = useRef(false)
  const needsDrawRef = useRef(true)

  const startMobileAutoSlide = useCallback(() => {
    if (mobileTimerRef.current) clearInterval(mobileTimerRef.current)
    mobileTimerRef.current = setInterval(() => {
      setMobileSlide((prev) => (prev + 1) % MOBILE_SLIDES.length)
    }, MOBILE_SLIDE_INTERVAL)
  }, [])

  const stopMobileAutoSlide = useCallback(() => {
    if (mobileTimerRef.current) {
      clearInterval(mobileTimerRef.current)
      mobileTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    startMobileAutoSlide()
    return stopMobileAutoSlide
  }, [startMobileAutoSlide, stopMobileAutoSlide])

  const handleMobileTouchStart = (e) => {
    const touch = e.touches[0]
    touchStartXRef.current = touch.clientX
    touchStartYRef.current = touch.clientY
    swipeAxisRef.current = null
    setIsDragging(false)
    setDragOffset(0)
    stopMobileAutoSlide()
  }

  const handleMobileTouchMove = (e) => {
    const touch = e.touches[0]
    const dx = touch.clientX - touchStartXRef.current
    const dy = touch.clientY - touchStartYRef.current

    if (!swipeAxisRef.current) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        swipeAxisRef.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
      }
    }

    if (swipeAxisRef.current === "x") {
      setIsDragging(true)
      setDragOffset(dx)
    }
  }

  const handleMobileTouchEnd = () => {
    if (swipeAxisRef.current === "x") {
      const threshold = 45
      if (dragOffset < -threshold) {
        setMobileSlide((prev) => (prev + 1) % MOBILE_SLIDES.length)
      } else if (dragOffset > threshold) {
        setMobileSlide(
          (prev) => (prev - 1 + MOBILE_SLIDES.length) % MOBILE_SLIDES.length
        )
      }
    }

    swipeAxisRef.current = null
    setIsDragging(false)
    setDragOffset(0)
    startMobileAutoSlide()
  }

  const handleMobileDot = (idx) => {
    setMobileSlide(idx)
    startMobileAutoSlide()
  }

  // Desktop-only chapter arrow navigation (scrolls smoothly to chapter position)
  const goToChapter = (index) => {
    const track = trackRef.current
    if (!track) return
    const safeIdx = ((index % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length
    const rect = track.getBoundingClientRect()
    const trackTop = window.scrollY + rect.top
    const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1)
    const targetProgress = (safeIdx + 0.15) / CHAPTERS.length
    window.scrollTo({
      top: trackTop + scrollable * targetProgress,
      behavior: "smooth",
    })
  }

  // Progressive GPU ImageBitmap preloader (desktop only — mobile uses lightweight carousel)
  useEffect(() => {
    if (!window.matchMedia("(min-width: 768px)").matches) return undefined

    let cancelled = false
    const frames = framesRef.current

    const loadOne = async (frameIdx) => {
      if (cancelled || frames[frameIdx]) return
      try {
        const bitmap = await fetchDecodedFrame(frameUrl(frameIdx))
        if (cancelled) {
          bitmap.close?.()
          return
        }
        frames[frameIdx] = bitmap
        needsDrawRef.current = true
      } catch {
        // Ignore individual frame fetch failure; nearest-frame fallback covers it
      }
    }

    const preload = async () => {
      // 1. Frame 0 immediately for instant first paint
      await loadOne(0)

      // 2. Every 8th frame across the ~40s sequence for immediate responsive scrubbing
      const keyQueue = []
      const restQueue = []
      for (let f = 1; f < FRAME_COUNT; f++) {
        if (f % 8 === 0) keyQueue.push(f)
        else restQueue.push(f)
      }

      const queue = [...keyQueue, ...restQueue]
      const BATCH = 12
      for (let i = 0; i < queue.length && !cancelled; i += BATCH) {
        const slice = queue.slice(i, i + BATCH)
        await Promise.all(slice.map((f) => loadOne(f)))
      }
    }

    preload()

    return () => {
      cancelled = true
      frames.forEach((bmp) => bmp?.close?.())
      frames.fill(null)
    }
  }, [])

  // Desktop-only continuous 60-120fps canvas scrub driven by sticky scroll + Lenis inertia
  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    if (!track || !canvas) return undefined
    const ctx = canvas.getContext("2d")
    if (!ctx) return undefined

    const isDesktopQuery = window.matchMedia("(min-width: 768px)")

    let cw = 0
    let ch = 0
    let lastDrawnBmp = null
    let lastDrawnZoom = -1

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cw = parent.clientWidth
      ch = parent.clientHeight
      canvas.width = Math.max(1, Math.round(cw * dpr))
      canvas.height = Math.max(1, Math.round(ch * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      lastDrawnBmp = null
      needsDrawRef.current = true
    }

    const computeScrollProgress = () => {
      if (!isDesktopQuery.matches) return
      const rect = track.getBoundingClientRect()
      const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1)
      targetProgressRef.current = clamp(-rect.top / scrollable, 0, 1)
    }

    resize()
    computeScrollProgress()

    window.addEventListener("resize", resize, { passive: true })
    window.addEventListener("scroll", computeScrollProgress, { passive: true })

    let rafId = 0
    const chapterCount = CHAPTERS.length

    const tick = () => {
      if (!isDesktopQuery.matches) {
        rafId = requestAnimationFrame(tick)
        return
      }

      const target = targetProgressRef.current
      const prev = smoothProgressRef.current
      const next = prev + (target - prev) * 0.22
      const p = Math.abs(target - next) < 0.0001 ? target : next
      const moved = Math.abs(p - prev) > 0.00004
      smoothProgressRef.current = p

      if (moved || needsDrawRef.current) {
        needsDrawRef.current = false

        const nextScrolled = p > 0.03
        if (nextScrolled !== scrolledRef.current) {
          scrolledRef.current = nextScrolled
          setHasScrolled(nextScrolled)
        }

        const nextChapter = Math.min(
          chapterCount - 1,
          Math.floor(p * chapterCount)
        )
        if (nextChapter !== activeChapterRef.current) {
          activeChapterRef.current = nextChapter
          setChapterIndex(nextChapter)
        }

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p})`
        }

        const fIdx = Math.round(p * (FRAME_COUNT - 1))
        const zoom = 1.04 - p * 0.04
        const bmp = getNearestFrame(framesRef.current, fIdx)

        if (
          bmp &&
          (bmp !== lastDrawnBmp || Math.abs(zoom - lastDrawnZoom) > 0.0001)
        ) {
          drawCover(ctx, bmp, cw, ch, zoom)
          lastDrawnBmp = bmp
          lastDrawnZoom = zoom
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
      window.removeEventListener("scroll", computeScrollProgress)
    }
  }, [])

  const chapter = CHAPTERS[chapterIndex]

  return (
    <>
      {/* MOBILE HERO: Rounded split showcase card inspired by reference (desktop 360-frame film untouched) */}
      <section
        aria-label="Featured collections"
        className="bg-[#F8EEDF] px-4 pt-3 pb-1 md:hidden"
      >
        <div
          onTouchStart={handleMobileTouchStart}
          onTouchMove={handleMobileTouchMove}
          onTouchEnd={handleMobileTouchEnd}
          onTouchCancel={handleMobileTouchEnd}
          className="relative overflow-hidden rounded-3xl border border-stone-200/80 shadow-[0_12px_30px_rgba(28,25,23,0.08)] touch-pan-y select-none"
          style={{
            background:
              "linear-gradient(135deg, #FFFDF9 0%, #F6EDE0 55%, #EBDCBF 100%)",
          }}
        >
          <div
            className={`flex w-full ${
              isDragging ? "transition-none" : "transition-transform duration-500 ease-out"
            }`}
            style={{
              transform: `translateX(calc(-${mobileSlide * 100}% + ${dragOffset}px))`,
            }}
          >
            {MOBILE_SLIDES.map((slide) => (
              <div
                key={slide.id}
                className="flex min-h-[178px] w-full shrink-0 items-center gap-3 p-4 sm:min-h-[200px] sm:p-5"
              >
                {/* Left: Eyebrow, headline & compact pill CTA */}
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
                    {slide.eyebrow}
                  </p>
                  <h1
                    className="mt-1.5 text-[25px] font-semibold leading-[1.05] text-stone-900 sm:text-3xl"
                    style={{ fontFamily: "Cormorant Garamond, serif" }}
                  >
                    {slide.title[0]}
                    <br />
                    {slide.title[1]}
                  </h1>
                  <button
                    type="button"
                    onClick={() => navigate("/shop")}
                    className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-[11px] font-semibold tracking-wide text-[#F8EEDF] shadow-sm transition hover:bg-gold hover:text-black active:scale-95"
                  >
                    {slide.cta}
                    <ArrowRight size={13} />
                  </button>
                </div>

                {/* Right: Framed product/editorial visual */}
                <div className="relative h-[146px] w-[42%] max-w-[155px] shrink-0 overflow-hidden rounded-2xl border-2 border-white/85 bg-[#EFECE6] shadow-[0_10px_24px_rgba(28,25,23,0.14)] sm:h-[164px]">
                  <img
                    src={slide.image}
                    alt={slide.title.join(" ")}
                    draggable={false}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Slide indicators underneath card */}
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {MOBILE_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => handleMobileDot(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={idx === mobileSlide ? "true" : undefined}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === mobileSlide ? "w-6 bg-gold" : "w-1.5 bg-stone-300"
              }`}
            />
          ))}
        </div>
      </section>

      {/* DESKTOP HERO: Sticky 360-frame scroll-scrubbed atelier animation */}
      <div
        ref={trackRef}
        className="relative hidden w-full bg-black md:block md:h-[620vh]"
      >
        <section
          className="md:sticky md:top-[64px] md:h-[calc(100vh-64px)] md:min-h-[540px] w-full overflow-hidden bg-black"
          style={{
            backgroundImage: `url(${frameUrl(0)})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 block h-full w-full"
          />

          {/* Editorial gradient scrims */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/25" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />

          {/* Desktop-only chapter arrow controls */}
          <button
            type="button"
            onClick={() => goToChapter(chapterIndex - 1)}
            aria-label="Previous chapter"
            className="absolute left-6 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black active:scale-95"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            onClick={() => goToChapter(chapterIndex + 1)}
            aria-label="Next chapter"
            className="absolute right-6 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black active:scale-95"
          >
            <ChevronRight size={22} />
          </button>

          {/* Foreground chapter copy */}
          <div className="relative z-10 flex h-full w-full items-end">
            <div className="max-w-2xl p-14 pb-20">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.28em] text-[#e6c35a] drop-shadow-sm">
                {chapter.eyebrow}
              </p>

              <h1
                key={chapter.id}
                className="text-7xl font-semibold leading-[1.04] text-white drop-shadow"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                {chapter.title[0]} <br /> {chapter.title[1]}
              </h1>

              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-900 shadow-lg transition hover:bg-gold hover:text-black active:scale-95"
              >
                {chapter.cta}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Subtle scroll cue (fades once scrolling starts) */}
          <div
            className={`pointer-events-none absolute bottom-12 right-14 z-20 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-white/80 transition-opacity duration-500 ${
              hasScrolled ? "opacity-0" : "opacity-100"
            }`}
          >
            <span>Scroll</span>
            <ArrowDown size={13} className="animate-bounce text-[#e6c35a]" />
          </div>

          {/* Bottom-right quick shop pill on desktop */}
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className={`absolute bottom-14 right-14 z-20 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition-all duration-300 hover:border-gold hover:bg-gold hover:text-black ${
              hasScrolled ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <ShoppingBag size={13} />
            View Collection
          </button>

          {/* Continuous gold scroll progress bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1 bg-white/20">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#e6c35a] via-gold to-[#f3dc8d]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </section>
      </div>
    </>
  )
}

export default Hero