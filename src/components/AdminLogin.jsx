import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import hoaLogo from "../assets/hoa aunty tawa.jpg";
import tailorImg from "../assets/tailor.jpg";

const serif = { fontFamily: "Cormorant Garamond, serif" };

const AdminLogin = ({
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  showLoginPassword,
  setShowLoginPassword,
  loginLoading,
  loginError,
  onSubmit,
}) => {
  const rootRef = useRef(null);
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const heroImgRef = useRef(null);

  // Staggered GSAP entrance & ambient motion
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroImgRef.current) {
        tl.fromTo(
          heroImgRef.current,
          { scale: 1.1, opacity: 0.7 },
          { scale: 1, opacity: 1, duration: 1.3 },
          0
        );
      }

      tl.fromTo(
        ".admin-showcase-item",
        { x: -24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.7, stagger: 0.1 },
        0.15
      );

      tl.fromTo(
        ".admin-login-stagger",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform",
        },
        0.1
      );

      if (glowRef.current) {
        gsap.to(glowRef.current, {
          scale: 1.16,
          opacity: 0.85,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Subtle horizontal shake when an authentication error occurs
  useEffect(() => {
    if (!loginError || !cardRef.current) return;

    const tween = gsap.fromTo(
      cardRef.current,
      { x: 0 },
      {
        keyframes: [
          { x: -8, duration: 0.06 },
          { x: 8, duration: 0.06 },
          { x: -6, duration: 0.06 },
          { x: 6, duration: 0.06 },
          { x: -3, duration: 0.05 },
          { x: 0, duration: 0.05 },
        ],
        ease: "power2.out",
        overwrite: "auto",
      }
    );

    return () => tween.kill();
  }, [loginError]);

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen overflow-hidden bg-[#08080A] text-[#F8EEDF] lg:grid lg:grid-cols-12"
    >
      {/* Subtle architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Ambient radial gold aura */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-10%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-gold/20 blur-[130px] lg:left-[72%] lg:top-[15%]"
      />

      {/* LEFT PANEL: Editorial Luxury Brand Showcase (Desktop) */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.08] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:col-span-7 xl:p-16">
        <img
          ref={heroImgRef}
          src={tailorImg}
          alt="House of Althea atelier craftsmanship"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />

        {/* Deep obsidian & warm gold vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-black/90 via-[#0C0B09]/75 to-black/95"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-transparent to-transparent"
        />

        {/* Top bar */}
        <div className="admin-showcase-item relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={hoaLogo}
              alt="House of Althea"
              className="h-10 w-10 rounded-full border border-gold/60 object-cover"
            />
            <div>
              <p className="text-sm font-semibold tracking-wide text-[#F8EEDF]">
                House of Althea
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                Atelier Command
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3.5 py-1.5 text-[11px] font-medium text-stone-300 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            Storefront Live
          </span>
        </div>

        {/* Center editorial statement */}
        <div className="relative z-10 my-auto max-w-xl py-12">
          <div className="admin-showcase-item inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gold">
            <Sparkles size={12} />
            Executive Portal
          </div>

          <h2
            className="admin-showcase-item mt-5 text-5xl font-semibold leading-[1.06] tracking-tight text-[#F8EEDF] xl:text-6xl"
            style={serif}
          >
            Curate the Collection with Precision.
          </h2>

          <p className="admin-showcase-item mt-4 max-w-md text-sm leading-relaxed text-stone-300/90">
            Manage bespoke pieces, monitor catalog valuation, and oversee your
            clientele from one unified workspace.
          </p>

          <div className="admin-showcase-item mt-8 flex flex-wrap gap-2.5">
            {["Catalog Control", "Cloudinary Media", "Client Insights"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs text-stone-200 backdrop-blur-md"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </div>

        {/* Bottom security strip */}
        <div className="admin-showcase-item relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-stone-400">
          <span className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-gold" />
            Role-verified administrator access
          </span>
          <span className="font-mono text-[11px] text-stone-500">
            HOA · ADMIN v2
          </span>
        </div>
      </aside>

      {/* RIGHT PANEL: Modern Glassmorphic Sign-In Form */}
      <main className="relative z-10 flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-6 lg:px-12 xl:col-span-5">
        <div className="mx-auto w-full max-w-[430px]">
          {/* Top navigation */}
          <div className="admin-login-stagger mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-stone-300 backdrop-blur-md transition hover:border-gold/40 hover:text-gold"
            >
              <ArrowLeft
                size={14}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              Back to Store
            </Link>

            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-stone-500">
              Admin Access
            </span>
          </div>

          {/* Login Card */}
          <div
            ref={cardRef}
            className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#121215]/90 p-7 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-9"
          >
            {/* Subtle top gold accent hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
            />

            {/* Header */}
            <div className="admin-login-stagger flex flex-col items-center text-center">
              <div className="relative">
                <div className="rounded-full bg-gradient-to-tr from-gold/70 via-gold/20 to-white/20 p-[2px]">
                  <img
                    src={hoaLogo}
                    alt="House of Althea"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#121215] bg-gold text-black shadow-md">
                  <ShieldCheck size={12} strokeWidth={2.5} />
                </span>
              </div>

              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
                Administration
              </p>
              <h1
                className="mt-1 text-3xl font-semibold tracking-tight text-[#F8EEDF] sm:text-[34px]"
                style={serif}
              >
                Welcome Back
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                Sign in with your administrator credentials to manage products
                and customers.
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
              >
                {loginError}
              </div>
            )}

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <label className="admin-login-stagger block">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-400">
                  Admin Email
                </span>
                <div className="group relative mt-1.5">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 transition-colors group-focus-within:text-gold"
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@houseofalthea.com"
                    className="w-full rounded-xl border border-white/10 bg-black/55 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-stone-600 focus:border-gold focus:bg-black/80 focus:ring-2 focus:ring-gold/20"
                  />
                </div>
              </label>

              <label className="admin-login-stagger block">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-400">
                  Password
                </span>
                <div className="group relative mt-1.5">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 transition-colors group-focus-within:text-gold"
                  />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full rounded-xl border border-white/10 bg-black/55 py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-stone-600 focus:border-gold focus:bg-black/80 focus:ring-2 focus:ring-gold/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-500 transition hover:text-gold"
                  >
                    {showLoginPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={loginLoading}
                className="admin-login-stagger group mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-sm font-semibold text-black shadow-[0_10px_30px_rgba(201,162,39,0.28)] transition hover:bg-[#d8b43b] active:scale-[0.99] disabled:opacity-60"
              >
                <span>
                  {loginLoading ? "Verifying credentials..." : "Sign In to Dashboard"}
                </span>
                {!loginLoading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                )}
              </button>
            </form>

            <div className="admin-login-stagger mt-6 flex items-center justify-center gap-2 border-t border-white/[0.08] pt-5 text-[11px] text-stone-500">
              <Lock size={12} className="text-gold/80" />
              <span>Protected area · Authorized personnel only</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLogin;
