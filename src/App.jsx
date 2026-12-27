
import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Outlet, useOutletContext } from 'react-router-dom'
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
import {
  clearUserSession,
  getStoredUser,
  getStoredUserToken,
  saveUserSession,
} from './lib/auth'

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

gsap.registerPlugin(ScrollTrigger)

const Layout = () => {
  const [searchTerm, setSearchTerm] = useState("")
  const [token, setToken] = useState(() => getStoredUserToken())
  const [user, setUser] = useState(() => getStoredUser())
  const [toast, setToast] = useState(null)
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

  useEffect(() => {
    localStorage.setItem("hoa-cart", JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem("hoa-wishlist", JSON.stringify(wishlist))
  }, [wishlist])

  const addToCart = (product) => {
    setCart((prev) => {
      const found = prev.find((item) => item._id === product._id)

      if (found) {
        return prev.map((item) =>
          item._id === product._id
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      }

      return [...prev, { ...product, qty: 1 }]
    })
    showToast(product?.name ? `Added to cart · ${product.name}` : "Added to cart")
  }

  const increaseQty = (product) => addToCart(product)

  const decreaseQty = (product) => {
    setCart((prev) =>
      prev.flatMap((item) => {
        if (item._id !== product._id) return [item]
        if (item.qty <= 1) return []
        return [{ ...item, qty: item.qty - 1 }]
      })
    )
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
      <Header searchTerm={searchTerm} setSearchTerm={setSearchTerm} cart={cart} />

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
          className="pointer-events-none fixed bottom-24 left-1/2 z-[60] max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate rounded-full border border-gold/40 bg-black/90 px-4 py-2 text-xs font-medium tracking-wide text-white shadow-xl backdrop-blur-md md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
        >
          {toast}
        </div>
      )}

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
          <Route path="/Wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/product/:id" element={<ProductDetail />} />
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
