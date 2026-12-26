
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Outlet, useOutletContext } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Header from './components/Header'
import Hero from './components/Hero'
import ProductGrid from './components/ProductGrid'
import Footer from './components/Footer'
import FeatureCategory from './components/FeatureCategory'
import About from './components/About'
import Contact from './components/Contact'
import BottomNav from './components/BottomNav'
import Admin from './components/Admin'
import Profile from './components/Profile'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import Wishlist from './components/Wishlist'
import Shop from './components/Shop'
import Login from './components/Login'
import Register from './components/Register'
import ProductDetail from './components/ProductDetail'
import {
  clearUserSession,
  getStoredUser,
  getStoredUserToken,
  saveUserSession,
} from './lib/auth'

gsap.registerPlugin(ScrollTrigger)

const Layout = () => {
  const [searchTerm, setSearchTerm] = useState("")
  const [token, setToken] = useState(() => getStoredUserToken())
  const [user, setUser] = useState(() => getStoredUser())
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("hoa-cart")
    return savedCart ? JSON.parse(savedCart) : []
  })

  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist = localStorage.getItem("hoa-wishlist")
    return savedWishlist ? JSON.parse(savedWishlist) : []
  })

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
    setWishlist((prev) => {
      const exists = prev.find((item) => item._id === product._id)

      if (exists) {
        return prev.filter((item) => item._id !== product._id)
      }

      return [...prev, product]
    })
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
      <FeatureCategory />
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
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
