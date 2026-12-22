import { useEffect, useRef, useState } from "react"
import gsap from "gsap"

const ClothLoader = ({
  fullScreen = false,
  label = "Preparing your collection",
  showSkeleton = false,
}) => {
  const loaderRef = useRef(null)
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Gentle billowing cloth pleats
      gsap.to(".cloth-fold", {
        scaleY: 1.08,
        y: -4,
        opacity: 0.95,
        duration: 1.1,
        ease: "sine.inOut",
        stagger: {
          each: 0.14,
          from: "center",
          repeat: -1,
          yoyo: true,
        },
      })

      // Flowing golden sewing thread draw loop
      const thread = loaderRef.current?.querySelector(".cloth-thread")
      if (thread && typeof thread.getTotalLength === "function") {
        const len = thread.getTotalLength()
        gsap.set(thread, { strokeDasharray: len, strokeDashoffset: len })
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.25 })
          .to(thread, {
            strokeDashoffset: 0,
            duration: 1.45,
            ease: "power2.inOut",
          })
          .to(thread, {
            strokeDashoffset: -len,
            duration: 1.1,
            ease: "power2.in",
          })
      }

      // Needle gliding along the stitch line
      gsap.fromTo(
        ".cloth-needle",
        { x: -38, y: 2, rotate: -18 },
        {
          x: 38,
          y: -4,
          rotate: -8,
          duration: 1.45,
          ease: "power2.inOut",
          repeat: -1,
          yoyo: true,
        }
      )

      // Subtle silk sheen sweep across the swatch
      gsap.fromTo(
        ".cloth-sheen",
        { xPercent: -120 },
        {
          xPercent: 220,
          duration: 1.8,
          ease: "power1.inOut",
          repeat: -1,
          repeatDelay: 0.4,
        }
      )

      // Soft pulsing woven dots
      gsap.to(".cloth-dot", {
        y: -3,
        opacity: 1,
        duration: 0.45,
        stagger: { each: 0.14, repeat: -1, yoyo: true },
        ease: "sine.inOut",
      })
    }, loaderRef)

    return () => ctx.revert()
  }, [])

  const containerClass = fullScreen
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8EEDF] px-6 text-center"
    : "flex flex-col items-center justify-center bg-[#F8EEDF] px-4 py-12 text-center md:py-16"

  return (
    <div
      id={fullScreen ? undefined : "shop"}
      ref={loaderRef}
      className={containerClass}
      role="status"
      aria-live="polite"
    >
      {/* Draped Cloth Swatch + Golden Stitch Animation */}
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-24 w-36 items-end justify-center gap-1.5 overflow-hidden rounded-2xl border border-gold/30 bg-[#FFFDF8] p-3 shadow-[0_12px_30px_rgba(28,25,23,0.07)]">
          {/* Silk sheen sweep */}
          <div
            aria-hidden="true"
            className="cloth-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-gold/20 to-transparent"
          />

          {/* Woven fabric folds / pleats */}
          {[
            "h-14 bg-[#EDE1CC]",
            "h-16 bg-[#E5D5BA]",
            "h-18 bg-[#DECBA8]",
            "h-16 bg-[#E5D5BA]",
            "h-14 bg-[#EDE1CC]",
          ].map((tone, i) => (
            <span
              key={i}
              className={`cloth-fold w-4 origin-bottom rounded-t-full opacity-80 ${tone}`}
            />
          ))}

          {/* Animated golden stitch thread & needle */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 48"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-12 w-full -translate-y-1/2 overflow-visible"
            fill="none"
          >
            <path
              className="cloth-thread"
              d="M8 28 Q26 10, 44 26 T80 24 T112 20"
              stroke="#C9A227"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <g className="cloth-needle" transform="translate(60, 18)">
              <rect
                x="-12"
                y="-1.2"
                width="24"
                height="2.4"
                rx="1.2"
                fill="#1C1917"
              />
              <circle cx="-9" cy="0" r="1.4" fill="#F8EEDF" />
              <polygon points="12,-1.2 18,0 12,1.2" fill="#1C1917" />
            </g>
          </svg>
        </div>

        {/* Brand & Status Copy */}
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
          House of Althea
        </p>

        <h2
          className="mt-1 text-2xl font-medium text-stone-900 md:text-3xl"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {label}
          <span className="ml-1 inline-flex items-center gap-0.5 align-middle">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="cloth-dot inline-block h-1 w-1 rounded-full bg-gold opacity-40"
              />
            ))}
          </span>
        </h2>

        <p className="mt-1.5 min-h-4 font-mono text-[11px] text-stone-500">
          {isSlow
            ? "Waking up our showroom, just a moment…"
            : "Tailored pieces loading shortly"}
        </p>
      </div>

      {/* Optional shimmering fabric-card skeletons matching the product grid */}
      {showSkeleton && (
        <div className="mt-10 grid w-full max-w-6xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
          {[0, 1, 2, 3].map((card) => (
            <div
              key={card}
              className="overflow-hidden rounded-2xl border border-stone-200/70 bg-white/70 p-2.5 shadow-sm"
            >
              <div className="aspect-[3/4] w-full animate-pulse rounded-xl bg-gradient-to-b from-[#EDE1CC] via-[#F4ECDE] to-[#E6D8C0]" />
              <div className="mt-3 h-3 w-3/4 animate-pulse rounded-full bg-stone-200/90" />
              <div className="mt-2 h-3 w-1/2 animate-pulse rounded-full bg-gold/25" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ClothLoader
