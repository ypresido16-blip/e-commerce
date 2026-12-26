import { useState, useRef, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react"
import newbgg from "../assets/new bgg.jpg"

const FRAME_COUNT = 96 // 24fps x 4s per stage = 288 cinema-smooth frames total

const SLIDES = [
  {
    id: "arrivals",
    folder: "cut",
    eyebrow: "01 · Pattern & Cut",
    title: ["Measured & Cut", "From Raw Cloth"],
    cta: "Browse All",
  },
  {
    id: "craft",
    folder: "sew",
    eyebrow: "02 · Precision Sewing",
    title: ["Sewn Stitch", "By Stitch"],
    cta: "Explore Craft",
  },
  {
    id: "atelier",
    folder: "finish",
    eyebrow: "03 · Finished Piece",
    title: ["Timeless Style,", "Made for You"],
    cta: "Shop Now",
  },
]

const frameUrl = (folder, index) =>
  `/hero-frames/${folder}/frame_${String(index + 1).padStart(3, "0")}.webp`

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)

const getDrawableSize = (bmp) => {
  if (!bmp) return { w: 0, h: 0 }
  if ("naturalWidth" in bmp) return { w: bmp.naturalWidth, h: bmp.naturalHeight }
  return { w: bmp.width, h: bmp.height }
}

/** Draw an ImageBitmap or HTMLImageElement onto canvas with object-fit: cover */
const drawCover = (ctx, bmp, cw, ch, alpha = 1, zoom = 1) => {
  const { w: iw, h: ih } = getDrawableSize(bmp)
  if (!iw || !ih || alpha <= 0.004) return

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

  if (alpha < 0.999) {
    ctx.save()
    ctx.globalAlpha = clamp(alpha, 0, 1)
    ctx.drawImage(bmp, dx, dy, drawW, drawH)
    ctx.restore()
  } else {
    ctx.drawImage(bmp, dx, dy, drawW, drawH)
  }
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
  const [currentSlide, setCurrentSlide] = useState(0)
  const [touchStart, setTouchStart] = useState(0)

  const trackRef = useRef(null)
  const canvasRef = useRef(null)
  const framesRef = useRef(SLIDES.map(() => new Array(FRAME_COUNT).fill(null)))
  const targetProgressRef = useRef(0)
  const smoothProgressRef = useRef(0)
  const activeSlideRef = useRef(0)
  const needsDrawRef = useRef(true)

  const goToSlide = useCallback((index) => {
    const safeIndex = ((index % SLIDES.length) + SLIDES.length) % SLIDES.length
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const trackTop = window.scrollY + rect.top
    const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1)
    const targetProgress = (safeIndex + 0.14) / SLIDES.length
    window.scrollTo({
      top: trackTop + scrollable * targetProgress,
      behavior: "smooth",
    })
  }, [])

  const nextSlide = () => goToSlide(currentSlide + 1)
  const prevSlide = () => goToSlide(currentSlide - 1)

  const handleTouchStart = (e) => setTouchStart(e.touches[0].clientX)

  const handleTouchEnd = (e) => {
    const touchDiff = touchStart - e.changedTouches[0].clientX
    if (touchDiff > 50) nextSlide()
    else if (touchDiff < -50) prevSlide()
  }

  // Progressive GPU ImageBitmap preloader (loads stage 0 key frames first, streams rest)
  useEffect(() => {
    let cancelled = false
    const allFrames = framesRef.current

    const loadOne = async (slideIdx, frameIdx) => {
      if (cancelled || allFrames[slideIdx][frameIdx]) return
      try {
        const bitmap = await fetchDecodedFrame(frameUrl(SLIDES[slideIdx].folder, frameIdx))
        if (cancelled) {
          bitmap.close?.()
          return
        }
        allFrames[slideIdx][frameIdx] = bitmap
        needsDrawRef.current = true
      } catch {
        // Ignore individual frame fetch failure; nearest-frame fallback covers it
      }
    }

    const preload = async () => {
      // 1. First frame of every slide immediately for instant first paint & crossfade
      await Promise.all(SLIDES.map((_, s) => loadOne(s, 0)))

      // 2. Load every 4th frame across all stages next so scrubbing is immediately responsive
      const keyQueue = []
      const restQueue = []
      for (let s = 0; s < SLIDES.length; s++) {
        for (let f = 1; f < FRAME_COUNT; f++) {
          if (f % 4 === 0) keyQueue.push([s, f])
          else restQueue.push([s, f])
        }
      }

      const queue = [...keyQueue, ...restQueue]
      const BATCH = 10
      for (let i = 0; i < queue.length && !cancelled; i += BATCH) {
        const slice = queue.slice(i, i + BATCH)
        await Promise.all(slice.map(([s, f]) => loadOne(s, f)))
      }
    }

    preload()

    return () => {
      cancelled = true
      // Free GPU bitmap memory when leaving the home page
      allFrames.forEach((stage) => {
        stage.forEach((bmp) => bmp?.close?.())
        stage.fill(null)
      })
    }
  }, [])

  // Locked 60-120fps canvas render loop driven by native sticky scroll + Lenis inertia
  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    if (!track || !canvas) return
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true })
    if (!ctx) return

    let cw = 0
    let ch = 0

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
      needsDrawRef.current = true
    }

    const computeScrollProgress = () => {
      const rect = track.getBoundingClientRect()
      const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1)
      targetProgressRef.current = clamp(-rect.top / scrollable, 0, 1)
    }

    resize()
    computeScrollProgress()

    window.addEventListener("resize", resize, { passive: true })
    window.addEventListener("scroll", computeScrollProgress, { passive: true })

    const drawStage = (slideIdx, localProgress, alpha) => {
      const stageFrames = framesRef.current[slideIdx]
      const fIdx = Math.round(clamp(localProgress, 0, 1) * (FRAME_COUNT - 1))
      const zoom = 1.03 - localProgress * 0.03
      const bmp = getNearestFrame(stageFrames, fIdx)
      if (bmp) drawCover(ctx, bmp, cw, ch, alpha, zoom)
    }

    let rafId = 0
    const count = SLIDES.length
    const segment = 1 / count
    const fadeZone = 0.12

    const tick = () => {
      const target = targetProgressRef.current
      const prev = smoothProgressRef.current
      // Tight responsive follow on top of Lenis inertia = zero lag AND zero skip
      const next = prev + (target - prev) * 0.25
      const p = Math.abs(target - next) < 0.00015 ? target : next
      const moved = Math.abs(p - prev) > 0.00005
      smoothProgressRef.current = p

      if (moved || needsDrawRef.current) {
        needsDrawRef.current = false

        const activeIdx = Math.min(count - 1, Math.floor(p / segment))
        const local = clamp((p - activeIdx * segment) / segment, 0, 1)

        // Sync slide label/indicator with crossfade midpoint
        const visualIdx =
          activeIdx < count - 1 && local > 1 - fadeZone * 0.5
            ? activeIdx + 1
            : activeIdx

        if (visualIdx !== activeSlideRef.current) {
          activeSlideRef.current = visualIdx
          setCurrentSlide(visualIdx)
        }

        ctx.fillStyle = "#000"
        ctx.fillRect(0, 0, cw, ch)

        drawStage(activeIdx, local, 1)

        if (activeIdx < count - 1 && local > 1 - fadeZone) {
          const blend = (local - (1 - fadeZone)) / fadeZone
          drawStage(activeIdx + 1, 0, blend)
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

  const slide = SLIDES[currentSlide]

  return (
    <div
      ref={trackRef}
      className="relative h-[320svh] w-full bg-black md:h-[380vh]"
    >
      <section
        className="sticky top-[56px] h-[calc(100svh-56px)] min-h-[460px] w-full overflow-hidden bg-black md:top-[64px] md:h-[calc(100vh-64px)] md:min-h-[540px]"
        style={{ backgroundImage: `url(${newbgg})`, backgroundSize: "cover", backgroundPosition: "center" }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full absolute inset-0"
        />

        {/* Editorial gradient scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />

        {/* Foreground slide copy */}
        <div className="relative z-10 flex h-full w-full items-end">
          <div className="max-w-2xl px-6 pb-14 md:p-14 md:pb-16">
            <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e6c35a] drop-shadow-sm md:text-xs">
              {slide.eyebrow}
            </p>

            <h1
              className="text-4xl font-semibold leading-[1.04] text-white drop-shadow sm:text-5xl md:text-7xl"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              {slide.title[0]} <br /> {slide.title[1]}
            </h1>

            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-900 shadow-lg transition hover:bg-gold hover:text-black active:scale-95 md:mt-6 md:px-6 md:py-3"
            >
              {slide.cta}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Desktop arrow controls */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-6 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/20 bg-black/35 p-2.5 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black md:block"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/20 bg-black/35 p-2.5 text-white backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-black md:block"
        >
          <ChevronRight size={22} />
        </button>

        {/* Bottom-center progress indicator bars */}
        <div
          className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 md:bottom-8"
          role="tablist"
          aria-label="Hero slides"
        >
          {SLIDES.map((s, index) => {
            const active = index === currentSlide
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => goToSlide(index)}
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
          className="absolute bottom-14 right-6 z-20 hidden items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-gold hover:bg-gold hover:text-black md:inline-flex md:right-14"
        >
          <ShoppingBag size={13} />
          View Collection
        </button>

        <div className="pointer-events-none absolute bottom-5 right-6 z-20 text-xs font-medium tracking-[0.2em] text-white/80 tabular-nums md:hidden">
          {String(currentSlide + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
        </div>
      </section>
    </div>
  )
}

export default Hero