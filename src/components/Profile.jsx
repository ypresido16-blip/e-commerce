import { useEffect, useRef } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  MessageCircle,
  Phone,
  Heart,
  ShoppingCart,
  Store,
  Info,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Truck,
} from "lucide-react";
import gsap from "gsap";
import hoaLogo from "../assets/hoa aunty tawa.jpg";

const WHATSAPP_NUMBER = "2348066131958";
const serif = { fontFamily: "Cormorant Garamond, serif" };

const GRID_BG_STYLE = {
  backgroundColor: "#F8EEDF",
  backgroundImage:
    "linear-gradient(to right, rgba(201,162,39,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,162,39,0.12) 1px, transparent 1px)",
  backgroundSize: "26px 26px",
};

const BELIEFS = [
  {
    tag: "01 · CRAFT",
    title: "Craftsmanship",
    text: "Thoughtfully created pieces with attention to every stitch and finishing detail.",
  },
  {
    tag: "02 · QUALITY",
    title: "Quality",
    text: "Timeless silhouettes and handmade footwear crafted to be treasured for years.",
  },
  {
    tag: "03 · STYLE",
    title: "Individuality",
    text: "Fashion that honours heritage while celebrating your personal expression.",
  },
];

const rowStyle =
  "group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-[#F5E6CF]/70 sm:px-5 sm:py-4";

const Profile = () => {
  const pageRef = useRef(null);
  const context = useOutletContext() || {};
  const cart = context.cart || [];
  const wishlist = context.wishlist || [];

  const cartCount = cart.reduce((total, item) => total + (item.qty || 1), 0);
  const wishlistCount = wishlist.length;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".profile-block",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello House of Althea, I would like to place an order."
  )}`;

  const menuItems = [
    {
      label: "Shop Collection",
      subtitle: "Explore ready-to-wear & footwear",
      to: "/shop",
      Icon: Store,
    },
    {
      label: "Wishlist",
      subtitle: "Pieces you have saved for later",
      to: "/wishlist",
      Icon: Heart,
      count: wishlistCount,
    },
    {
      label: "Shopping Bag",
      subtitle: "Review items ready to order",
      to: "/cart",
      Icon: ShoppingCart,
      count: cartCount,
    },
  ];

  return (
    <main ref={pageRef} id="profile" className="flex min-h-screen flex-col bg-black text-white">
      {/* Upper dark hero + quick concierge section */}
      <div className="relative overflow-hidden px-4 pb-10 pt-8 sm:px-6 md:pt-12">
        {/* Subtle radial gold glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-xl">
          {/* Brand Header */}
          <header className="profile-block flex flex-col items-center text-center">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-1.5 rounded-full border border-gold/40"
              />
              <img
                src={hoaLogo}
                alt="House of Althea logo"
                className="relative h-24 w-24 rounded-full border border-gold object-cover shadow-[0_0_30px_rgba(201,162,39,0.2)] sm:h-28 sm:w-28"
              />
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              <Sparkles size={11} />
              Luxury Ready To Wear
            </p>

            <h1
              className="mt-1.5 text-3xl font-medium tracking-wide text-[#F8EEDF] sm:text-4xl md:text-5xl"
              style={serif}
            >
              House of Althea
            </h1>

            <p className="mt-2 max-w-sm text-xs leading-5 text-stone-400 sm:text-sm">
              Your personal concierge for handmade pieces, saved favourites, and effortless ordering.
            </p>
          </header>

          {/* Live Quick Stats */}
          <div className="profile-block mt-6 grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm">
            <Link
              to="/cart"
              className="flex flex-col items-center px-3 py-3.5 text-center transition hover:bg-white/[0.05]"
            >
              <span className="text-lg font-medium text-[#F8EEDF] sm:text-xl" style={serif}>
                {cartCount}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                In Bag
              </span>
            </Link>

            <Link
              to="/wishlist"
              className="flex flex-col items-center px-3 py-3.5 text-center transition hover:bg-white/[0.05]"
            >
              <span className="text-lg font-medium text-[#F8EEDF] sm:text-xl" style={serif}>
                {wishlistCount}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                Saved
              </span>
            </Link>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center px-3 py-3.5 text-center transition hover:bg-white/[0.05]"
            >
              <span className="text-lg font-medium text-gold sm:text-xl" style={serif}>
                Direct
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                WhatsApp
              </span>
            </a>
          </div>

          {/* Menu Card */}
          <nav
            aria-label="Profile navigation"
            className="profile-block mt-6 divide-y divide-stone-200/90 overflow-hidden rounded-2xl border border-stone-200 bg-[#F8EEDF] text-stone-900 shadow-[0_14px_35px_rgba(0,0,0,0.35)]"
          >
            {menuItems.map(({ label, subtitle, to, Icon, count }) => (
              <Link key={label} to={to} className={rowStyle}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-900 text-gold transition group-hover:bg-gold group-hover:text-black">
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-stone-900">{label}</span>
                  <span className="block truncate text-xs text-stone-500">{subtitle}</span>
                </span>
                {typeof count === "number" && count > 0 && (
                  <span className="rounded-full bg-gold/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-stone-900">
                    {count}
                  </span>
                )}
                <ChevronRight
                  size={18}
                  className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-900"
                />
              </Link>
            ))}

            <a href={`tel:+${WHATSAPP_NUMBER}`} className={rowStyle}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-900 text-gold transition group-hover:bg-gold group-hover:text-black">
                <Phone size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-stone-900">Help &amp; Support</span>
                <span className="block truncate text-xs text-stone-500">+{WHATSAPP_NUMBER}</span>
              </span>
              <ChevronRight
                size={18}
                className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-900"
              />
            </a>

            <a href="#about" className={rowStyle}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-900 text-gold transition group-hover:bg-gold group-hover:text-black">
                <Info size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-stone-900">
                  About House of Althea
                </span>
                <span className="block truncate text-xs text-stone-500">
                  Our story, craft &amp; values
                </span>
              </span>
              <ChevronRight
                size={18}
                className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-900"
              />
            </a>
          </nav>

          {/* Primary Concierge Actions */}
          <div className="profile-block mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2.5 rounded-full bg-gold px-5 py-3 text-sm font-medium text-black transition hover:bg-gold-dark active:scale-[0.99]"
            >
              <MessageCircle size={18} />
              Order on WhatsApp
            </a>

            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="flex items-center justify-center gap-2.5 rounded-full border border-gold/60 px-5 py-3 text-sm font-medium text-gold transition hover:bg-gold/10 active:scale-[0.99]"
            >
              <Phone size={17} />
              Call Concierge
            </a>
          </div>
        </div>
      </div>

      {/* Editorial About Sheet */}
      <section
        id="about"
        style={GRID_BG_STYLE}
        className="profile-block flex-1 rounded-t-[32px] border-t border-stone-300/70 px-5 pb-28 pt-10 text-stone-900 sm:px-8 md:pb-16 md:pt-14"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-stone-600">
              atelier journal · est. 2026
            </p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-4xl md:text-5xl" style={serif}>
              More Than a Brand.
              <br />
              A Home for Handmade Stories.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-stone-600">
              House of Althea is a clothing and footwear brand that celebrates craftsmanship.
              Our ready-to-wear pieces and handmade shoes are made with care, to be worn often
              and kept for years.
            </p>
          </div>

          {/* Belief Cards */}
          <div className="mt-10 grid gap-4 sm:gap-5 md:grid-cols-3">
            {BELIEFS.map((belief) => (
              <article
                key={belief.title}
                className="rounded-2xl border border-stone-300/80 bg-[#FFFDF8] p-5 text-left shadow-[0_8px_24px_rgba(28,25,23,0.05)] transition hover:border-gold/70"
              >
                <p className="font-mono text-[10px] tracking-[0.18em] text-gold">{belief.tag}</p>
                <h3 className="mt-2 text-2xl text-stone-900" style={serif}>
                  {belief.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-stone-600">{belief.text}</p>
              </article>
            ))}
          </div>

          {/* Delivery Note Footer Strip */}
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-stone-300/80 bg-stone-900 px-5 py-4 text-[#F8EEDF] sm:flex-row sm:px-6">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                <Truck size={17} />
              </span>
              <p className="text-xs leading-5 text-stone-300">
                Delivery timing and custom sizing are confirmed personally through WhatsApp.
              </p>
            </div>

            <Link
              to="/shop"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-black transition hover:bg-gold-dark"
            >
              Explore Shop
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Profile;