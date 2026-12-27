import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowDown, ArrowRight, ShoppingBag } from "lucide-react"

const FRAME_COUNT = 360 // Full ~39.5s 6-scene crossfaded atelier film
const FRAME_DIR = "/hero-frames/atelier"

const CHAPTERS = [
  {
    id: "silk",
    eyebrow: "01 · The Fabric",
    title: ["Golden Silk,", "Pure Motion"],
    note: "Hand-selected silk chosen for fluid drape and quiet luminosity.",
    cta: "Explore Collection",
  },
  {
    id: "chalk",
    eyebrow: "02 · Pattern & Chalk",
    title: ["Marked With", "Intention"],
    note: "Every line is drafted by eye to honor silhouette and movement.",
    cta: "Explore Craft",
  },
  {
    id: "cut",
    eyebrow: "03 · The Cut",
    title: ["Tailored", "By Hand"],
    note: "Precision shears shape each panel for an effortless fit.",
    cta: "Browse Pieces",
  },
  {
    id: "stitch",
    eyebrow: "04 · The Stitch",
    title: ["Precision In", "Every Seam"],
    note: "Fine, reinforced stitching built to outlast passing seasons.",
    cta: "Explore Craft",
  },
  {
    id: "drape",
    eyebrow: "05 · The Drape",
    title: ["Shaped To", "Fit You"],
    note: "Steamed, pressed, and sculpted directly on the form.",
    cta: "View Arrivals",
  },
  {
    id: "ready",
    eyebrow: "06 · Ready To Wear",
    title: ["Timeless Style,", "Made for You"],
    note: "House of Althea signatures, finished and ready for your wardrobe.",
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

  const trackRef = useRef(null)
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const progressBarRef = useRef(null)
  const framesRef = useRef(new Array(FRAME_COUNT).fill(null))
  const targetProgressRef = useRef(0)
  const smoothProgressRef = useRef(0)
  const activeChapterRef = useRef(0)
  const scrolledRef = useRef(false)
  const needsDrawRef = useRef(true)

  // Progressive GPU ImageBitmap preloader (instant frame 0 -> keyframes -> full stream)
  useEffect(() => {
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

  // Single continuous 60-120fps canvas scrub driven by sticky scroll + Lenis inertia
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
      const section = sectionRef.current
      const sectionHeight = section ? section.offsetHeight : window.innerHeight
      const stickyTop = section ? parseFloat(getComputedStyle(section).top) || 0 : 0
      const scrollable = Math.max(track.offsetHeight - sectionHeight, 1)
      targetProgressRef.current = clamp((stickyTop - rect.top) / scrollable, 0, 1)
    }

    resize()
    computeScrollProgress()

    window.addEventListener("resize", resize, { passive: true })
    window.addEventListener("scroll", computeScrollProgress, { passive: true })

    let rafId = 0
    const chapterCount = CHAPTERS.length

    const tick = () => {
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

        ctx.fillStyle = "#000"
        ctx.fillRect(0, 0, cw, ch)
        if (bmp) drawCover(ctx, bmp, cw, ch, zoom)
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
    <div
      ref={trackRef}
      className="relative h-[300svh] w-full bg-[#0c0b09] md:h-[620vh] md:bg-black"
    >
      <section
        ref={sectionRef}
        className="sticky top-[56px] flex h-[calc(100svh-56px)] w-full flex-col overflow-hidden bg-[#0c0b09] md:top-[64px] md:block md:h-[calc(100vh-64px)] md:min-h-[540px] md:bg-black"
      >
        {/* Film stage: shorter framed canvas on mobile, full-bleed on desktop */}
        <div
          className="relative min-h-[260px] w-full flex-1 overflow-hidden bg-black md:absolute md:inset-0 md:h-full"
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
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0b09] via-black/10 to-black/20 md:from-black/85 md:via-black/30 md:to-black/25" />
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black/55 via-black/15 to-transparent md:block" />

          {/* Continuous gold scroll progress bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/15 md:h-1 md:bg-white/20">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#e6c35a] via-gold to-[#f3dc8d]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>

        {/* Foreground chapter copy: dedicated editorial panel on mobile, overlaid on desktop */}
        <div className="relative z-10 flex shrink-0 flex-col justify-between bg-[#0c0b09] px-5 pt-5 pb-24 md:h-full md:w-full md:justify-end md:bg-transparent md:p-0">
          <div className="max-w-2xl md:p-14 md:pb-20">
            <div className="mb-2 flex items-center justify-between md:mb-2.5 md:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e6c35a] drop-shadow-sm md:text-xs">
                {chapter.eyebrow}
              </p>
              <span className="text-[10px] font-medium tracking-[0.22em] text-stone-400 md:hidden">
                {String(chapterIndex + 1).padStart(2, "0")} /{" "}
                {String(CHAPTERS.length).padStart(2, "0")}
              </span>
            </div>

            <h1
              key={chapter.id}
              className="text-4xl font-semibold leading-[1.04] text-white drop-shadow sm:text-5xl md:text-7xl"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              {chapter.title[0]} <br /> {chapter.title[1]}
            </h1>

            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-stone-300 md:hidden">
              {chapter.note}
            </p>

            <div className="mt-5 flex items-center justify-between gap-4 md:mt-6 md:block">
              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-900 shadow-lg transition hover:bg-gold hover:text-black active:scale-95 md:px-6 md:py-3"
              >
                {chapter.cta}
                <ArrowRight size={14} />
              </button>

              {/* Mobile scroll cue */}
              <div
                className={`pointer-events-none flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/75 transition-opacity duration-500 md:hidden ${
                  hasScrolled ? "opacity-0" : "opacity-100"
                }`}
              >
                <span>Scroll</span>
                <ArrowDown size={13} className="animate-bounce text-[#e6c35a]" />
              </div>
            </div>

            {/* Mobile 6-chapter step indicator */}
            <div className="mt-5 flex items-center gap-1.5 md:hidden">
              {CHAPTERS.map((item, idx) => (
                <span
                  key={item.id}
                  className={`h-[2px] flex-1 rounded-full transition-colors duration-300 ${
                    idx <= chapterIndex ? "bg-[#e6c35a]" : "bg-white/15"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Desktop subtle scroll cue (fades once scrolling starts) */}
        <div
          className={`pointer-events-none absolute bottom-12 right-14 z-20 hidden items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-white/80 transition-opacity duration-500 md:flex ${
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
          className={`absolute bottom-14 right-14 z-20 hidden items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition-all duration-300 hover:border-gold hover:bg-gold hover:text-black md:inline-flex ${
            hasScrolled ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <ShoppingBag size={13} />
          View Collection
        </button>
      </section>
    </div>
  )
}

export default Hero