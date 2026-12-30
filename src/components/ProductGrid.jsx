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
import { MessageCircle, Sparkles, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const API_URL = "https://e-commerce-9jtc.onrender.com";
const WHATSAPP_NUMBER = "2348066131958";
const RECENTLY_VIEWED_KEY = "hoa-recently-viewed";
const CATEGORIES = ["Clothes", "Bags", "Shoes", "Others"];

const productImages = {
  "sneakers.jpg": sneakers,
  "backpack.jpg": backpack,
  "jacket.jpg": jacket,
  "classicsneakers.jpg": classicSneakers,
};

const loadRecentlyViewed = () => {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.slice(0, 4) : [];
  } catch {
    return [];
  }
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
  sortBy = "newest",
  priceRange = "all",
}) => {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [recentlyViewed] = useState(loadRecentlyViewed);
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
    let cancelled = false;
    fetch(`${API_URL}/api/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
          setStatus("ready");
        }
      })
      .catch((error) => {
        console.error("Error fetching products:", error);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Product scroll animation
  useEffect(() => {
    if (status !== "ready") return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray("section > *").forEach((card) => {
        gsap.fromTo(
          card,
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
              toggleActions: "play none none none",
            },
          },
        );
      });
    }, gridRef);

    return () => ctx.revert();
  }, [products, status, activeCategory, shopLayout, sortBy, priceRange, searchTerm]);

  const getCartQty = (product) => {
    return cart
      .filter((item) => item._id === product._id)
      .reduce((sum, item) => sum + (item.qty || 0), 0);
  };

  const isWishlisted = (product) => {
    return wishlist.some((item) => item._id === product._id);
  };

  // Order product through WhatsApp
  const handleOrder = (product, quantity, totalPrice) => {
    const sizeLine = product.selectedSize ? `\nSize: ${product.selectedSize}` : "";
    const message = `Hello House of Althea, I want to order:

Product: ${product.name}${sizeLine}
Quantity: ${quantity}
Unit Price: ₦${Number(product.price).toLocaleString()}
Total: ₦${totalPrice.toLocaleString()}`;

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");
  };

  const term = (searchTerm || "").trim().toLowerCase();

  const matchesPriceRange = (price) => {
    const num = Number(price) || 0;
    if (priceRange === "under-25k") return num < 25000;
    if (priceRange === "25k-60k") return num >= 25000 && num <= 60000;
    if (priceRange === "over-60k") return num > 60000;
    return true;
  };

  const sortItems = (list) => {
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  };

  const sections =
    shopLayout && sortBy !== "newest"
      ? [
          {
            category: activeCategory === "All" ? "Sorted" : activeCategory,
            items: sortItems(
              products.filter((p) => {
                const productCategory = p.category || "Others";
                if (activeCategory !== "All" && productCategory !== activeCategory) {
                  return false;
                }
                if (!matchesPriceRange(p.price)) return false;
                return (
                  (p.name || "").toLowerCase().includes(term) ||
                  productCategory.toLowerCase().includes(term)
                );
              })
            ),
          },
        ].filter((section) => section.items.length > 0)
      : CATEGORIES.map((category) => ({
          category,
          items: sortItems(
            products.filter((p) => {
              const productCategory = p.category || "Others";
              if (productCategory !== category) return false;
              if (!matchesPriceRange(p.price)) return false;

              return (
                (p.name || "").toLowerCase().includes(term) ||
                productCategory.toLowerCase().includes(term)
              );
            })
          ),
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
      <div id="shop" className="flex flex-col items-center px-3 py-10 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-red-500">
          <X size={20} className="text-red-500" strokeWidth={2.5} />
        </div>

        <h2 className="mt-3 text-xl font-semibold text-gray-800">
          Unable to load products
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Something went wrong. Please try again.
        </p>

        <button
          onClick={loadProducts}
          className="mt-5 rounded-full bg-gold px-3 py-2 text-sm font-semibold text-black active:scale-95 transition"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div id="shop" ref={gridRef} className="bg-[#F8EEDF] py-3 md:py-6">
      {sections.length === 0 && (
        <div className="mx-3 my-8 rounded-3xl border border-stone-300/80 bg-[#FFFDF8] px-6 py-12 text-center shadow-[0_8px_24px_rgba(28,25,23,0.04)] md:mx-8">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
            <Sparkles size={19} />
          </span>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-gold-dark">
            {term ? "Search Results" : "Coming Soon"}
          </p>
          <h3
            className="mt-1.5 text-2xl font-medium text-stone-900 md:text-3xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            {term
              ? `No matches for "${searchTerm}"`
              : activeCategory === "All"
                ? "New Collection Arriving Soon"
                : `${activeCategory} Collection Coming Soon`}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-stone-500 sm:text-sm">
            {term
              ? "Try a different keyword or browse our available categories."
              : "Our artisans are finishing the next small-batch release. Message our concierge to reserve a piece early."}
          </p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hello House of Althea, please notify me when the ${
                activeCategory !== "All" ? activeCategory : "new"
              } collection drops.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-xs font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black"
          >
            <MessageCircle size={15} />
            Notify Me on WhatsApp
          </a>
        </div>
      )}


      {/* shopLayout: one grid, 2 across on phones, 4 on desktop */}
      <div className={shopLayout ? "grid grid-cols-2 gap-x-3 gap-y-5 px-3 md:grid-cols-4 md:px-8 [&_.product-card]:w-full" : ""}>
        {sections.map(({ category, items }) => (
          <div key={category} className={shopLayout ? "contents" : "px-3 pb-5 md:px-8 md:pb-10"}>
            <div className={shopLayout ? "hidden" : "flex items-center gap-4 mb-3 md:mb-6"}>
              <h2
                className="text-xl md:text-3xl font-semibold"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                {category}
              </h2>
            </div>

            <section className={shopLayout ? "contents" : "flex gap-3 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-x-4 md:gap-y-6 md:overflow-visible"}>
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
                />
              ))}
            </section>
          </div>
        ))}
      </div>

      {/* Recently Viewed Strip (from localStorage) */}
      {recentlyViewed.length > 0 && !term && (
        <section className="mt-6 border-t border-stone-300/60 px-3 pt-7 pb-4 md:px-8 md:pt-10">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                Pick up where you left off
              </p>
              <h2
                className="mt-0.5 text-xl font-semibold text-stone-900 md:text-2xl"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Recently Viewed
              </h2>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-4 md:overflow-visible">
            {recentlyViewed.map((item) => (
              <Link
                key={item._id}
                to={`/product/${item._id}`}
                state={{ product: item }}
                className="group flex w-[46%] shrink-0 snap-start flex-col rounded-2xl border border-stone-200/75 bg-[#FFFDF9] p-2 shadow-[0_6px_18px_rgba(28,25,23,0.06)] transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(28,25,23,0.1)] md:w-auto md:p-2.5"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-xl bg-[#F2ECE1]">
                  <img
                    src={productImages[item.image] || item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="px-1 pb-0.5 pt-2.5">
                  <p className="truncate font-mono text-[9px] uppercase tracking-[0.18em] text-gold-dark">
                    {item.category || "Atelier"}
                  </p>
                  <p
                    className="mt-0.5 truncate text-base text-stone-900 transition group-hover:text-gold-dark"
                    style={{ fontFamily: "Cormorant Garamond, serif" }}
                  >
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-stone-700 tabular-nums">
                    ₦{Number(item.price || 0).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductGrid;