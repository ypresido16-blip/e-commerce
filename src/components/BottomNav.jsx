import { Home, Store, Heart, ShoppingBag, User } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import gsap from "gsap"

const BottomNav = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const pillRef = useRef(null)

  const tabList = [
    { name: "Home", icon: Home, path: "/" },
    { name: "Shop", icon: Store, path: "/shop" },
    { name: "Wishlist", icon: Heart, path: "/wishlist" },
    { name: "Cart", icon: ShoppingBag, path: "/cart" },
    { name: "Profile", icon: User, path: "/profile" },
  ]

  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    const currentTab = tabList.findIndex(
      (tab) => tab.path === location.pathname
    )

    if (currentTab !== -1) {
      setActiveTab(currentTab)
    }
  }, [location.pathname])

  useEffect(() => {
    gsap.to(pillRef.current, {
      xPercent: activeTab * 100,
      duration: 0.5,
      ease: "power3.out",
    })
  }, [activeTab])

  return (
    <nav className="fixed bottom-3 left-3 right-3 z-50 flex items-center rounded-full bg-black py-2 shadow-[0_8px_30px_rgba(0,0,0,0.45)] md:hidden">

      {/* sliding pill */}
      <div
        ref={pillRef}
        className="pointer-events-none absolute left-0 top-0 flex h-full w-1/5 items-center justify-center"
      >
        <span className="h-14 w-[4.5rem] rounded-full bg-gold/20"></span>
      </div>

      {tabList.map((tab, index) => (
        <button
          key={index}
          onClick={() => {
            setActiveTab(index)
            navigate(tab.path)
          }}
          className={`relative z-10 flex flex-1 flex-col items-center justify-center py-1 transition-colors duration-300 ${
            activeTab === index ? "text-gold" : "text-stone-400"
          }`}
        >
          <tab.icon size={22} />

          <span className="mt-0.5 text-[11px]">{tab.name}</span>
        </button>
      ))}

    </nav>
  )
}

export default BottomNav