import { Home, Store, Heart, ShoppingBag, User } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import gsap from "gsap"

const tabList = [
  { name: "Home", icon: Home, path: "/" },
  { name: "Shop", icon: Store, path: "/shop" },
  { name: "Wishlist", icon: Heart, path: "/wishlist", fills: true },
  { name: "Cart", icon: ShoppingBag, path: "/cart" },
  { name: "Profile", icon: User, path: "/profile", fills: true },
]

// the comet picks one of these colours on every trip
const COMET_COLORS = ["#c5a46d", "#f5d98b", "#e8a87c", "#f2c6b4"]

const BottomNav = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const navRef = useRef(null)
  const trailRef = useRef(null) // holds the glowing dots left behind
  const slideRef = useRef(null) // moves left and right
  const ballRef = useRef(null) // moves up and down, turns to face the way it flies
  const headRef = useRef(null) // the round head (squashes when it lands)
  const timelineRef = useRef(null)
  const firstRun = useRef(true)
  const prevTab = useRef(0)
  const lastPoint = useRef(null)
  const pendingPath = useRef(null) // page to open after the ball lands

  const [activeTab, setActiveTab] = useState(0)
  const [filledTab, setFilledTab] = useState(0)

  // follow the page address
  useEffect(() => {
    const currentTab = tabList.findIndex(
      (tab) => tab.path === location.pathname
    )

    if (currentTab !== -1) {
      setActiveTab(currentTab)
    }
  }, [location.pathname])

  // leave one glowing dot where the comet is right now
  const leaveDot = (color) => {
    if (!ballRef.current || !navRef.current || !trailRef.current) return

    const ball = ballRef.current.getBoundingClientRect()
    const nav = navRef.current.getBoundingClientRect()

    const dot = document.createElement("span")
    dot.style.cssText = `position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:9999px;pointer-events:none;background:${color};box-shadow:0 0 10px 2px ${color};left:${
      ball.left - nav.left + ball.width / 2
    }px;top:${ball.top - nav.top + ball.height / 2}px;`

    trailRef.current.appendChild(dot)

    gsap.to(dot, {
      opacity: 0,
      scale: 0.2,
      duration: 0.5,
      ease: "power1.out",
      onComplete: () => dot.remove(),
    })
  }

  // the comet flight
  useEffect(() => {
    if (timelineRef.current) timelineRef.current.kill()

    const distance = Math.abs(activeTab - prevTab.current)

    // first load, or same tab: just place the ball, no flight
    if (firstRun.current || distance === 0) {
      firstRun.current = false
      prevTab.current = activeTab
      gsap.set(slideRef.current, { xPercent: activeTab * 100, force3D: true })
      gsap.set(ballRef.current, { y: 0, rotation: 0 })
      setFilledTab(activeTab)
      return
    }

    prevTab.current = activeTab
    setFilledTab(-1)

    const color = COMET_COLORS[Math.floor(Math.random() * COMET_COLORS.length)]
    gsap.set(ballRef.current, { color })

    const duration = 0.7 + distance * 0.07 // flight time
    const height = Math.min(90 + distance * 15, 150) // how high it flies
    lastPoint.current = null

    const tl = gsap.timeline({
      defaults: { force3D: true },

      onUpdate: () => {
        const width = slideRef.current.offsetWidth
        const x = (gsap.getProperty(slideRef.current, "xPercent") * width) / 100
        const y = gsap.getProperty(ballRef.current, "y")

        // turn the comet so its head points the way it is flying
        if (lastPoint.current) {
          const dx = x - lastPoint.current.x
          const dy = y - lastPoint.current.y

          if (Math.hypot(dx, dy) > 0.2) {
            gsap.set(ballRef.current, { rotation: (Math.atan2(dy, dx) * 180) / Math.PI })
          }
        }

        lastPoint.current = { x, y }

        // glowing trail in the air
        leaveDot(color)
      },
    })
    timelineRef.current = tl

    // across the bar
    tl.to(slideRef.current, { xPercent: activeTab * 100, duration, ease: "power1.inOut" }, 0)

    // up into the air, then down onto the new icon
    tl.to(ballRef.current, { y: -height, duration: duration * 0.5, ease: "power2.out" }, 0)
    tl.to(ballRef.current, { y: 0, duration: duration * 0.5, ease: "power2.in" }, duration * 0.5)

    // landing: turn upright, squash, settle
    tl.to(ballRef.current, { rotation: 0, duration: 0.05 }, duration)
    tl.to(headRef.current, { scaleX: 1.6, scaleY: 0.55, duration: 0.08, ease: "power1.out" }, duration)
    tl.to(headRef.current, { scaleX: 1, scaleY: 1, duration: 0.25, ease: "elastic.out(1, 0.5)" }, duration + 0.08)

    // gold as it lands, page right after
    tl.call(() => setFilledTab(activeTab), null, duration * 0.95)
    tl.call(() => {
      if (pendingPath.current) {
        navigate(pendingPath.current)
        pendingPath.current = null
      }
    }, null, duration + 0.08)
  }, [activeTab])

  const handleTap = (index) => {
    if (index === activeTab) {
      navigate(tabList[index].path)
      return
    }

    pendingPath.current = tabList[index].path
    setActiveTab(index)
  }

  return (
    <nav
      ref={navRef}
      className="fixed bottom-3 left-4 right-4 z-50 flex transform-gpu items-center rounded-full border border-white/15 bg-black/60 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.4)] backdrop-blur-md md:hidden"
    >

      {/* glowing dots left behind by the comet */}
      <div ref={trailRef} className="pointer-events-none absolute inset-0"></div>

      {/* the comet */}
      <div
        ref={slideRef}
        className="pointer-events-none absolute bottom-1.5 left-0 flex w-1/5 justify-center will-change-transform"
      >
        <div
          ref={ballRef}
          className="relative h-3.5 w-3.5 text-gold will-change-transform"
        >
          {/* head */}
          <span
            ref={headRef}
            className="absolute inset-0 block rounded-full"
            style={{ background: "currentColor", boxShadow: "0 0 16px 4px currentColor" }}
          ></span>
        </div>
      </div>

      {tabList.map((tab, index) => {
        const filled = filledTab === index

        return (
          <button
            key={tab.name}
            aria-label={tab.name}
            onClick={() => handleTap(index)}
            className={`relative z-10 flex flex-1 items-center justify-center py-1 transition-colors duration-200 ${
              filled ? "text-gold" : "text-white/80"
            }`}
          >
            {/* outline icon. Wishlist and Profile also fill with colour when active */}
            <tab.icon
              size={26}
              strokeWidth={1.6}
              className={`transition-opacity duration-200 ${
                filled && tab.fills ? "opacity-0" : "opacity-100"
              }`}
            />
            {tab.fills && (
              <tab.icon
                size={26}
                strokeWidth={1.6}
                fill="currentColor"
                className={`absolute transition-all duration-200 ${
                  filled ? "scale-100 opacity-100" : "scale-75 opacity-0"
                }`}
              />
            )}
          </button>
        )
      })}

    </nav>
  )
}

export default BottomNav