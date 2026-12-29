import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, User, Heart, ShoppingCart, X } from "lucide-react";

const Header = ({ searchTerm, setSearchTerm, cart, onOpenCart }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + item.qty, 0);

  // search only works on pages that show products
  const { pathname } = useLocation();
  const canSearch = pathname === "/" || pathname === "/shop";

  // close the search box when you move to another page
  useEffect(() => {
    setIsSearchOpen(false);
  }, [pathname]);

  const searchIsOpen = canSearch && isSearchOpen;

  return (
    <div className="sticky top-0 z-50 bg-black text-white">
      <nav className="grid grid-cols-3 items-center gap-2 px-4 py-3 md:gap-3 md:px-8">

        {/* Left: Search on mobile, nav links on desktop */}
        <div
          className={`flex items-center justify-start gap-6 text-sm tracking-wide md:order-1 ${
            searchIsOpen ? "hidden md:flex" : "flex"
          }`}
        >
          {canSearch && !isSearchOpen && (
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="hover:text-amber-600 transition-colors md:hidden"
            >
              <Search size={20} />
            </button>
          )}

          <div className="hidden items-center gap-6 md:flex">
            <Link to="/shop" className="hover:text-amber-600 transition-colors">
              Shop
            </Link>

            <Link to="/#about" className="hover:text-amber-600 transition-colors">
              About Us
            </Link>

            <Link to="/#contact-us" className="hover:text-amber-600 transition-colors">
              Contact Us
            </Link>
          </div>
        </div>

        {/* Center: Brand Logo (hidden on mobile while searching) */}
        <Link
          to="/"
          className={`flex-col items-center justify-self-center text-center md:order-2 md:flex ${
            searchIsOpen ? "hidden" : "flex"
          }`}
        >
          <span
            className="text-gold font-bold tracking-widest whitespace-nowrap text-xs sm:text-base md:text-xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            HOUSE OF ALTHEA
          </span>

          <span className="text-white tracking-widest whitespace-nowrap text-[8px] sm:text-[10px]">
            LUXURY READY TO WEAR
          </span>
        </Link>

        {/* Right: Cart on mobile, Search/Profile/Wishlist/Cart on desktop */}
        <div
          className={`flex min-w-0 items-center justify-end gap-3 md:order-3 md:col-span-1 md:gap-4 ${
            searchIsOpen ? "col-span-3" : ""
          }`}
        >
          {/* Search box, opens inside the header row */}
          {searchIsOpen && (
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-gray-600 px-3 py-1.5 md:flex-none">
              <Search size={16} className="shrink-0 text-gray-400" />
              <input
                autoFocus
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder-gray-400 md:w-48"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="shrink-0 transition-colors hover:text-amber-600"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {canSearch && !isSearchOpen && (
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="hidden hover:text-amber-600 transition-colors md:block"
            >
              <Search size={20} />
            </button>
          )}

          <Link to="/profile" aria-label="Profile" className="hidden shrink-0 hover:text-amber-600 transition-colors md:block">
            <User size={20} />
          </Link>

          <Link to="/wishlist" aria-label="Wishlist" className="hidden shrink-0 hover:text-amber-600 transition-colors md:block">
            <Heart size={20} />
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping bag"
            className="relative shrink-0 transition-transform hover:text-amber-600 active:scale-95"
          >
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-black">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Header;