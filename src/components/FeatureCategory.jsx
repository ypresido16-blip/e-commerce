import { useRef, useEffect } from "react"
import "@google/model-viewer"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

// the 4 3D boxes
const MODELS = [
  { name: "Clothes", file: "jacket", tile: "clothes-tile", border: "border-gold" },
  { name: "Shoes", file: "sneaker", tile: "shoe-tile", border: "border-stone-200" },
  { name: "Bags", file: "handbag", tile: "shoe-tile", border: "border-stone-200" },
  { name: "Others", file: "sunglasses", tile: "shoe-tile", border: "border-stone-200" },
]

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const FeatureCategory = () => {
  const sectionRef = useRef(null)
  const modelRefs = useRef([])

  useEffect(() => {
    const orbit = { angle: 0 }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "top 10%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })

      tl.fromTo(
        ".category-card",
        { rotationY: 25, z: -400, y: 80, opacity: 0, transformOrigin: "50% 100%" },
        { rotationY: 0, z: 0, y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "power3.out" }
      )

      tl.to([".clothes-tile", ".shoe-tile"], { y: -40, duration: 0.6, ease: "power2.out" }, "+=0.1")

      tl.to(
        orbit,
        {
          angle: 360,
          duration: 1.2,
          ease: "none",
          onUpdate: () => {
            modelRefs.current.forEach((model) => {
              if (model) model.cameraOrbit = `${orbit.angle}deg 75deg 100%`
            })
          },
        },
        "<"
      )

      tl.to([".clothes-tile", ".shoe-tile"], { y: 0, duration: 0.6, ease: "bounce.out" }, "<0.6")
    }, sectionRef)

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener("load", refresh)

    return () => {
      window.removeEventListener("load", refresh)
      ctx.revert()
    }
  }, [])

  return (
    <div ref={sectionRef} className="overflow-hidden bg-[#F8EEDF]">
      <h1
        className="font-bold text-2xl md:text-3xl text-center my-4"
        style={{ fontFamily: "Cormorant Garamond, serif" }}
      >
        FEATURED CATEGORY
      </h1>

      <div
        className="flex gap-3 overflow-x-auto px-4 py-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center md:gap-10"
        style={{ perspective: "1000px" }}
      >
        {MODELS.map((item, index) => (
          <div key={item.name} className="category-card flex shrink-0 flex-col items-center gap-2">
            <div
              className={`${item.tile} ${item.border} w-24 h-24 md:w-28 md:h-28 rounded-2xl border bg-white/60 flex items-center justify-center overflow-hidden`}
            >
              <model-viewer
                ref={(el) => {
                  modelRefs.current[index] = el
                }}
                src={`/models/${item.file}.glb`}
                alt={`${item.name} in 3D`}
                camera-orbit="0deg 75deg 100%"
                environment-image="neutral"
                exposure="1.1"
                style={{ width: "100%", height: "100%", pointerEvents: "none", background: "transparent" }}
              />
            </div>
            <span className="text-sm tracking-wide">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FeatureCategory