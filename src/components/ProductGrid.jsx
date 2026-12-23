import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import ClothLoader from "./ClothLoader";
import classicSneakers from "../assets/classicsneakers.jpg";
import backpack from "../assets/backpack.jpg";
import jacket from "../assets/jacket.jpg";
import sneakers from "../assets/sneakers.jpg";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const API_URL = "https://e-commerce-9jtc.onrender.com";
const WHATSAPP_NUMBER = "2348066131958";
const CATEGORIES = ["Clothes", "Bags", "Shoes", "Others"];

const productImages = {
  "sneakers.jpg": sneakers,
  "backpack.jpg": backpack,
  "jacket.jpg": jacket,
  "classicsneakers.jpg": classicSneakers,
};

const ProductGrid = ({
  searchTerm,
  cart,
  addToCart,
  increaseQty,
  decreaseQty,
  wishlist,
  toggleWishlist,
  shopLayout = false,
  activeCategory = "All",
}) => {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const gridRef = useRef(null);

  const loadProducts = useCallback(() => {
    setStatus("loading");

    fetch(`${API_URL}/api/products`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Error fetching products:", error);
        setStatus("error");
      });
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Subtle card entrance on scroll
  useEffect(() => {
    if (status !== "ready") return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".product-card");
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          stagger: { each: 0.06, from: "start" },
          clearProps: "transform",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [products, status, activeCategory]);

  const getCartQty = (product) => {
    return cart.find((item) => item._id === product._id)?.qty || 0;
  };

  const isWishlisted = (product) => {
    return wishlist.some((item) => item._id === product._id);
  };

  // Order product through WhatsApp
  const handleOrder = (product, quantity, totalPrice) => {
    const message = `Hello House of Althea, I want to order:

Product: ${product.name}
Quantity: ${quantity}
Unit Price: ₦${Number(product.price).toLocaleString()}
Total: ₦${totalPrice.toLocaleString()}`;

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");
  };

  const term = (searchTerm || "").trim().toLowerCase();

  const sections = CATEGORIES.map((category) => ({
    category,
    items: products.filter((p) => {
      const productCategory = p.category || "Others";

      if (productCategory !== category) return false;

      return (
        (p.name || "").toLowerCase().includes(term) ||
        productCategory.toLowerCase().includes(term)
      );
    }),
  })).filter(
    (section) =>
      section.items.length > 0 &&
      (activeCategory === "All" || section.category === activeCategory)
  );

  if (status === "loading") {
    return <ClothLoader label="Preparing your collection" showSkeleton />;
  }

  if (status === "error") {
    return (
      <div
        id="shop"
        className="flex flex-col items-center bg-[#0B0B0B] px-4 py-14 text-center text-[#F8EEDF]"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-red-500/50 bg-red-500/10">
          <X size={20} className="text-red-400" strokeWidth={2.5} />
        </div>

        <h2
          className="mt-4 text-2xl font-semibold text-[#F8EEDF]"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          Unable to load products
        </h2>

        <p className="mt-1.5 text-sm text-stone-400">
          Something went wrong. Please try again.
        </p>

        <button
          type="button"
          onClick={loadProducts}
          className="mt-6 rounded-full bg-gold px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-black transition hover:bg-[#d8b43b] active:scale-95"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div id="shop" ref={gridRef} className="bg-[#0B0B0B] py-6 text-[#F8EEDF] md:py-12">
      {sections.length === 0 && (
        <div className="px-6 py-20 text-center">
          <p className="text-sm text-stone-400">
            {term
              ? `No products found for "${searchTerm}".`
              : activeCategory === "All"
                ? "No products yet."
                : `Nothing in ${activeCategory} yet.`}
          </p>
        </div>
      )}

      {/* shopLayout: single responsive grid, 2 columns on mobile, 3 on tablet, 4 on desktop */}
      <div
        className={
          shopLayout
            ? "grid grid-cols-2 gap-3 px-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-5 md:px-8 [&_.product-card]:w-full"
            : ""
        }
      >
        {sections.map(({ category, items }) => (
          <div
            key={category}
            className={
              shopLayout
                ? "contents"
                : "px-3 pb-8 last:pb-2 md:px-8 md:pb-14"
            }
          >
            <div
              className={
                shopLayout
                  ? "hidden"
                  : "mb-4 flex items-end justify-between gap-4 border-b border-white/[0.08] pb-3 md:mb-6"
              }
            >
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold">
                  Collection
                </p>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <h2
                    className="text-2xl font-semibold tracking-tight text-[#F8EEDF] md:text-4xl"
                    style={{ fontFamily: "Cormorant Garamond, serif" }}
                  >
                    {category}
                  </h2>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-stone-400 tabular-nums">
                    {items.length}
                  </span>
                </div>
              </div>

              <Link
                to="/shop"
                className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-stone-300 transition hover:text-gold"
              >
                View all
                <ArrowRight
                  size={13}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            <section
              className={
                shopLayout
                  ? "contents"
                  : "flex gap-3 overflow-x-auto pb-2 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-5 md:overflow-visible md:pb-0"
              }
            >
              {items.map((product) => (
                <ProductCard
                  key={product._id}
                  product={{
                    ...product,
                    image: productImages[product.image] || product.image,
                  }}
                  onAddToCart={addToCart}
                  increaseQty={increaseQty}
                  decreaseQty={decreaseQty}
                  cartQty={getCartQty(product)}
                  onOrder={handleOrder}
                  isWishlisted={isWishlisted(product)}
                  toggleWishlist={toggleWishlist}
                  showCategory={shopLayout}
                />
              ))}
            </section>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductGrid;