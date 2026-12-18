import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Phone, Heart, ShoppingCart, Store, Info, ChevronRight } from "lucide-react";
import gsap from "gsap";
import hoaLogo from "../assets/hoa aunty tawa.jpg";

const WHATSAPP_NUMBER = "2348066131958";
const serif = { fontFamily: "Cormorant Garamond, serif" };

const MENU = [
  { label: "Shop", to: "/shop", Icon: Store },
  { label: "Wishlist", to: "/wishlist", Icon: Heart },
  { label: "Cart", to: "/cart", Icon: ShoppingCart },
];

const BELIEFS = [
  { title: "Craftsmanship", text: "Thoughtfully created pieces with attention to every detail." },
  { title: "Quality", text: "Designs made to be treasured and enjoyed for years." },
  { title: "Individuality", text: "Fashion that celebrates your personal expression." },
];

const rowStyle = "flex items-center gap-4 px-4 py-4 text-sm transition hover:text-gold";

const Profile = () => {
  const pageRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".profile-block",
        { y: 25, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power3.out" }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hello House of Althea, I would like to place an order."
  )}`;

  return (
    <main ref={pageRef} id="profile" className="flex min-h-screen flex-col bg-black">

      {/* Brand */}
      <header className="profile-block flex flex-col items-center px-4 pb-6 pt-8 text-center">
        <img
          src={hoaLogo}
          alt="House of Althea logo"
          className="h-24 w-24 rounded-full border border-gold object-cover"
        />

        <h1 className="mt-4 text-2xl text-[#F8EEDF] md:text-4xl" style={serif}>
          House of Althea
        </h1>
        <p className="mt-1 text-xs text-gold">Luxury ready to wear</p>
      </header>

      {/* Menu card */}
      <nav className="profile-block mx-4 max-w-2xl divide-y divide-stone-300 overflow-hidden rounded-2xl bg-[#F8EEDF] text-stone-900 md:w-[40vw] md:mx-auto">
        {MENU.map(({ label, to, Icon }) => (
          <Link key={label} to={to} className={rowStyle}>
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={18} />
          </Link>
        ))}

        <a href={`tel:+${WHATSAPP_NUMBER}`} className={rowStyle}>
          <Phone size={18} />
          <span className="flex-1">Help &amp; Support</span>
          <ChevronRight size={18} />
        </a>

        <a href="#about" className={rowStyle}>
          <Info size={18} />
          <span className="flex-1">About House of Althea</span>
          <ChevronRight size={18} />
        </a>
      </nav>

      {/* WhatsApp button */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noreferrer"
        className="profile-block mx-4 mt-4 flex max-w-2xl md:w-[66vh] items-center justify-center gap-3 rounded-full border border-gold py-3 text-sm text-gold transition hover:bg-gold hover:text-black md:mx-auto"
      >
        <MessageCircle size={18} />
        Order on WhatsApp
      </a>

      {/* About */}
      <section id="about" className="profile-block mt-8 flex-1 rounded-t-[30px] bg-[#F8EEDF] px-6 pt-10 pb-28 text-center text-stone-900">
        <h2 className="text-3xl md:text-4xl" style={serif}>
          More Than a Brand.
          <br />
          A Home for Handmade Stories.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-stone-600">
          House of Althea is a clothing and footwear brand that celebrates
          craftsmanship. Our ready-to-wear pieces and handmade shoes are made
          with care, to be worn often and kept for years.
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {BELIEFS.map((belief) => (
            <div key={belief.title}>
              <h3 className="text-2xl text-gold" style={serif}>
                {belief.title}
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-stone-600">
                {belief.text}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-xs text-stone-500">
        
          Delivery is confirmed through WhatsApp.
        </p>
      </section>

    </main>
  );
};

export default Profile;