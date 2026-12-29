import { useState, useEffect, useRef, useCallback } from "react";
import ProductCard from "./ProductCard";
import ClothLoader from "./ClothLoader";
import classicSneakers from "../assets/classicsneakers.jpg";
import backpack from "../assets/backpack.jpg";
import jacket from "../assets/jacket.jpg";
import sneakers from "../assets/sneakers.jpg";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { X } from "lucide-react";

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
  sortBy = "newest",
  priceRange = "all",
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
        <p className="px-6 py-20 text-center text-gray-500">
          {term ? `No products found for "${searchTerm}".` : activeCategory === "All" ? "No products yet." : `Nothing in ${activeCategory} yet.`}
        </p>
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

            <section className={shopLayout ? "contents" : "flex gap-3 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-x-0.5 md:gap-y-8 md:overflow-visible"}>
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
    </div>
  );
};

export default ProductGrid;