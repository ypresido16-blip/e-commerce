
import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Outlet, useLocation, useOutletContext } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Header from './components/Header'
import Hero from './components/Hero'
import ProductGrid from './components/ProductGrid'
import Footer from './components/Footer'
import About from './components/About'
import Contact from './components/Contact'
import BottomNav from './components/BottomNav'
import ClothLoader from './components/ClothLoader'
import CartDrawer from './components/CartDrawer'
import {
  clearUserSession,
  getStoredUser,
  getStoredUserToken,
  saveUserSession,
} from './lib/auth'

const WHATSAPP_SUPPORT_URL = `https://wa.me/2348066131958?text=${encodeURIComponent(
  "Hello House of Althea, I have a quick question about your collection."
)}`

const FeatureCategory = lazy(() => import('./components/FeatureCategory'))
const Admin = lazy(() => import('./components/Admin'))
const Profile = lazy(() => import('./components/Profile'))
const Cart = lazy(() => import('./components/Cart'))
const Checkout = lazy(() => import('./components/Checkout'))
const Wishlist = lazy(() => import('./components/Wishlist'))
const Shop = lazy(() => import('./components/Shop'))
const Login = lazy(() => import('./components/Login'))
const Register = lazy(() => import('./components/Register'))
const ProductDetail = lazy(() => import('./components/ProductDetail'))
const NotFound = lazy(() => import('./components/NotFound'))

gsap.registerPlugin(ScrollTrigger)

const Layout = () => {
  const [searchTerm, setSearchTerm] = useState("")
  const [token, setToken] = useState(() => getStoredUserToken())
  const [user, setUser] = useState(() => getStoredUser())
  const [toast, setToast] = useState(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const toastTimerRef = useRef(null)
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("hoa-cart")
    return savedCart ? JSON.parse(savedCart) : []
  })

  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = localStorage.getItem("hoa-wishlist")
    return savedWishlist ? JSON.parse(savedWishlist) : []
  })

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(message)
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
      toastTimerRef.current = null
    }, 2200)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Industry-standard Lenis smooth inertia scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])

  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const targetId = hash.slice(1)
    const timer = setTimeout(() => {
      const el = document.getElementById(targetId)
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 120)
    return () => clearTimeout(timer)
  }, [pathname, hash])

  useEffect(() => {
    localStorage.setItem("hoa-cart", JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem("hoa-wishlist", JSON.stringify(wishlist))
  }, [wishlist])

  const getCartKey = (item) => `${item._id}::${item.selectedSize || ""}`

  const addToCart = (product) => {
    const incomingKey = getCartKey(product)
    setCart((prev) => {
      const found = prev.find((item) => getCartKey(item) === incomingKey)

      if (found) {
        return prev.map((item) =>
          getCartKey(item) === incomingKey
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      }

      return [...prev, { ...product, qty: 1 }]
    })
    const sizeSuffix = product?.selectedSize ? ` (${product.selectedSize})` : ""
    showToast(
      product?.name
        ? `Added to cart · ${product.name}${sizeSuffix}`
        : `Added to cart${sizeSuffix}`
    )
  }

  const increaseQty = (product) => {
    const incomingKey = getCartKey(product)
    if (product.selectedSize) {
      addToCart(product)
      return
    }
    setCart((prev) => {
      const exactIdx = prev.findIndex((item) => getCartKey(item) === incomingKey)
      const fallbackIdx =
        exactIdx !== -1 ? exactIdx : prev.findIndex((item) => item._id === product._id)
      if (fallbackIdx === -1) {
        return [...prev, { ...product, qty: 1 }]
      }
      return prev.map((item, idx) =>
        idx === fallbackIdx ? { ...item, qty: item.qty + 1 } : item
      )
    })
  }

  const decreaseQty = (product) => {
    const targetKey = getCartKey(product)
    setCart((prev) => {
      const exactIdx = prev.findIndex((item) => getCartKey(item) === targetKey)
      const targetIdx =
        exactIdx !== -1 || product.selectedSize
          ? exactIdx
          : prev.findIndex((item) => item._id === product._id)
      if (targetIdx === -1) return prev
      return prev.flatMap((item, idx) => {
        if (idx !== targetIdx) return [item]
        if (item.qty <= 1) return []
        return [{ ...item, qty: item.qty - 1 }]
      })
    })
  }

  const toggleWishlist = (product) => {
    const exists = wishlist.some((item) => item._id === product._id)
    setWishlist((prev) => {
      if (prev.some((item) => item._id === product._id)) {
        return prev.filter((item) => item._id !== product._id)
      }

      return [...prev, product]
    })
    showToast(
      exists
        ? product?.name ? `Removed from wishlist · ${product.name}` : "Removed from wishlist"
        : product?.name ? `Saved to wishlist · ${product.name}` : "Saved to wishlist"
    )
  }

  const setAuthSession = (newToken, newUser) => {
    setToken(newToken)
    setUser(newUser)
    saveUserSession(newToken, newUser)
  }

  const logoutUser = () => {
    setToken("")
    setUser(null)
    clearUserSession()
  }

  return (
    <div>
      <Header
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <Suspense fallback={<ClothLoader label="Loading" />}>
        <Outlet context={{
          searchTerm,
          cart,
          setCart,
          addToCart,
          decreaseQty,
          increaseQty,
          wishlist,
          toggleWishlist,
          user,
          token,
          setAuthSession,
          logoutUser
        }} />
      </Suspense>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-36 left-1/2 z-[60] max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate rounded-full border border-gold/40 bg-black/90 px-4 py-2 text-xs font-medium tracking-wide text-white shadow-xl backdrop-blur-md md:bottom-20 md:left-auto md:right-6 md:translate-x-0"
        >
          {toast}
        </div>
      )}

      {/* Floating WhatsApp Support Button */}
      <a
        href={WHATSAPP_SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with House of Althea on WhatsApp"
        title="Chat on WhatsApp"
        className="fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-emerald-600 text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition hover:scale-105 hover:bg-emerald-500 active:scale-95 md:bottom-6 md:right-6 md:h-auto md:w-auto md:gap-2 md:px-4 md:py-2.5"
      >
        <MessageCircle size={20} strokeWidth={2} />
        <span className="hidden text-xs font-semibold tracking-wide md:inline">
          Chat with us
        </span>
      </a>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        increaseQty={increaseQty}
        decreaseQty={decreaseQty}
        setCart={setCart}
      />

      <BottomNav />
    </div>
  )
}

const Home = () => {
  const {
    searchTerm,
    addToCart,
    decreaseQty,
    increaseQty,
    cart,
    wishlist,
    toggleWishlist
  } = useOutletContext()

  return (
    <>
      <Hero />
      <Suspense fallback={<div className="bg-[#F8EEDF] py-12" />}>
        <FeatureCategory />
      </Suspense>
      <div
        className="w-full overflow-hidden bg-black py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#F8EEDF] md:text-[11px]"
        aria-label="Store announcements"
      >
        <div className="animate-marquee-rtl">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              <span className="px-4">Lagos &amp; Nationwide Delivery</span>
              <span className="text-gold">·</span>
              <span className="px-4">Easy WhatsApp Ordering</span>
              <span className="text-gold">·</span>
              <span className="px-4">Luxury Ready To Wear</span>
              <span className="text-gold">·</span>
              <span className="px-4">Lagos &amp; Nationwide Delivery</span>
              <span className="text-gold">·</span>
              <span className="px-4">Easy WhatsApp Ordering</span>
              <span className="text-gold">·</span>
              <span className="px-4">Luxury Ready To Wear</span>
              <span className="text-gold">·</span>
            </div>
          ))}
        </div>
      </div>
      <ProductGrid
        searchTerm={searchTerm}
        addToCart={addToCart}
        increaseQty={increaseQty}
        decreaseQty={decreaseQty}
        cart={cart}
        wishlist={wishlist}
        toggleWishlist={toggleWishlist}
      />
      <About />
      <Contact />
      <Footer />
    </>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="/admin"
          element={
            <Suspense fallback={<ClothLoader label="Loading admin" />}>
              <Admin />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
