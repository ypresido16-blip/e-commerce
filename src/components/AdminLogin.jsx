import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import { API_URL } from "../lib/auth";
import hoaLogo from "../assets/hoa aunty tawa.jpg";

const serif = { fontFamily: "Cormorant Garamond, serif" };
const iosSans = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
};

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
  const panelRef = useRef(null);
  const islandRef = useRef(null);
  const badgeRef = useRef(null);
  const sheenRef = useRef(null);
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);
  const orb3Ref = useRef(null);

  // Forgot / Reset Password flow state
  const [mode, setMode] = useState("login"); // login | forgot | reset
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // Resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Visible iOS-style spring entrance + living frosted-glass wallpaper motion
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(orb1Ref.current, {
        x: 45,
        y: 35,
        scale: 1.15,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(orb2Ref.current, {
        x: -50,
        y: -30,
        scale: 1.2,
        duration: 6.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(orb3Ref.current, {
        x: 30,
        y: -40,
        scale: 1.1,
        duration: 4.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      const tl = gsap.timeline({ delay: 0.12 });

      tl.fromTo(
        islandRef.current,
        { scaleX: 0.45, scaleY: 0.75, opacity: 0, y: -18 },
        {
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "back.out(1.7)",
        }
      );

      tl.fromTo(
        cardRef.current,
        { y: 56, scale: 0.92, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: "back.out(1.35)",
        },
        "-=0.45"
      );

      tl.fromTo(
        sheenRef.current,
        { xPercent: -130, opacity: 0.8 },
        {
          xPercent: 230,
          opacity: 0,
          duration: 1.15,
          ease: "power2.inOut",
        },
        "-=0.4"
      );

      tl.fromTo(
        badgeRef.current,
        { scale: 0.5, opacity: 0, rotate: -12 },
        {
          scale: 1,
          opacity: 1,
          rotate: 0,
          duration: 0.65,
          ease: "back.out(2)",
        },
        "-=0.95"
      );

      tl.fromTo(
        ".ios-stagger",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform",
        },
        "-=0.75"
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Smooth GSAP step transition when switching between login / forgot / reset
  useEffect(() => {
    if (!panelRef.current) return;
    const tween = gsap.fromTo(
      panelRef.current,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: "power3.out", clearProps: "transform" }
    );
    return () => tween.kill();
  }, [mode]);

  // Classic iOS passcode wrong-attempt horizontal shake
  const activeError = mode === "login" ? loginError : resetError;
  useEffect(() => {
    if (!activeError || !cardRef.current) return;

    const tween = gsap.fromTo(
      cardRef.current,
      { x: 0 },
      {
        keyframes: [
          { x: -12, duration: 0.055 },
          { x: 12, duration: 0.055 },
          { x: -9, duration: 0.055 },
          { x: 9, duration: 0.055 },
          { x: -5, duration: 0.05 },
          { x: 5, duration: 0.05 },
          { x: 0, duration: 0.05 },
        ],
        ease: "power2.out",
        overwrite: "auto",
      }
    );

    return () => tween.kill();
  }, [activeError]);

  const openForgot = () => {
    setResetEmail(loginEmail || "");
    setResetError("");
    setResetNotice("");
    setMode("forgot");
  };

  const handleSendCode = async (e) => {
    if (e) e.preventDefault();
    setResetError("");
    setResetNotice("");

    try {
      setResetLoading(true);
      const res = await fetch(`${API_URL}/api/auth/admin/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not send verification code.");
      }

      setCooldown(60);
      setResetNotice(
        data.message || "A 6-digit verification code has been sent to your email."
      );
      setMode("reset");
    } catch (err) {
      setResetError(err.message || "Unable to send verification code.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetNotice("");

    try {
      setResetLoading(true);
      const res = await fetch(`${API_URL}/api/auth/admin/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: resetEmail.trim(),
          code: resetCode.trim(),
          newPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not reset password.");
      }

      setLoginEmail(resetEmail.trim());
      setLoginPassword("");
      setResetCode("");
      setNewPassword("");
      setResetNotice(data.message || "Password updated. You can now sign in.");
      setMode("login");
    } catch (err) {
      setResetError(err.message || "Unable to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div
      ref={rootRef}
      style={iosSans}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070709] px-4 py-8 text-white"
    >
      {/* Living iOS blurred wallpaper orbs */}
      <div
        ref={orb1Ref}
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-[8%] h-80 w-80 rounded-full bg-gold/30 blur-[110px]"
      />
      <div
        ref={orb2Ref}
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-[10%] h-96 w-96 rounded-full bg-[#F8EEDF]/15 blur-[130px]"
      />
      <div
        ref={orb3Ref}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-600/20 blur-[120px]"
      />

      {/* Top iOS Navigation + Dynamic Island Pill */}
      <div className="relative z-10 mb-6 flex w-full max-w-[410px] items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-white/[0.08] py-1.5 pl-2 pr-3.5 text-[13px] font-medium text-[#F8EEDF] backdrop-blur-xl transition hover:bg-white/15 active:scale-95"
        >
          <ChevronLeft size={16} strokeWidth={2.2} />
          Store
        </Link>

        {/* Dynamic Island style status pill */}
        <div
          ref={islandRef}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-black/85 px-3.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)] backdrop-blur-xl"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-gold shadow-[0_0_8px_#C9A227]" />
          <span className="text-[11px] font-medium tracking-wide text-stone-200">
            Althea Admin
          </span>
          <ScanFace size={13} className="text-gold" />
        </div>
      </div>

      {/* Main iOS Frosted Glass Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[410px] overflow-hidden rounded-[36px] border border-white/20 bg-[#1C1C1E]/70 p-7 shadow-[0_28px_80px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl sm:p-8"
      >
        {/* Specular glass light sweep */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />

        {/* Brand Crest + Shield Badge */}
        <div className="flex flex-col items-center text-center">
          <div ref={badgeRef} className="relative">
            <div className="rounded-full bg-gradient-to-b from-white/40 to-gold/50 p-[2px] shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
              <img
                src={hoaLogo}
                alt="House of Althea"
                className="h-[72px] w-[72px] rounded-full object-cover"
              />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1C1C1E] bg-gold text-black shadow-md">
              <ShieldCheck size={14} strokeWidth={2.4} />
            </span>
          </div>

          <h1
            className="ios-stagger mt-4 text-[32px] font-semibold leading-tight tracking-tight text-[#F8EEDF]"
            style={serif}
          >
            {mode === "login"
              ? "House of Althea"
              : mode === "forgot"
                ? "Reset Password"
                : "Enter Verification Code"}
          </h1>
          <p className="ios-stagger mt-1 text-[13px] text-stone-300/85">
            {mode === "login"
              ? "Sign in with your administrator credentials"
              : mode === "forgot"
                ? "We'll send a 6-digit verification code to your admin email"
                : `Check ${resetEmail} for your 6-digit code`}
          </p>
        </div>

        {/* Success Notice */}
        {resetNotice && (
          <div
            role="status"
            className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-center text-[13px] font-medium text-emerald-200 backdrop-blur-md"
          >
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{resetNotice}</span>
          </div>
        )}

        {/* Error Banner */}
        {activeError && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-400/35 bg-red-500/15 px-4 py-3 text-center text-[13px] font-medium text-red-200 backdrop-blur-md"
          >
            {activeError}
          </div>
        )}

        <div ref={panelRef}>
          {mode === "login" && (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="ios-stagger overflow-hidden rounded-[20px] border border-white/15 bg-black/35 backdrop-blur-md">
                {/* Email Row */}
                <label className="group relative flex items-center border-b border-white/10 px-4 py-3.5 transition-colors focus-within:bg-white/[0.05]">
                  <Mail
                    size={17}
                    className="mr-3 shrink-0 text-stone-400 transition-colors group-focus-within:text-gold"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-stone-400">
                      Admin Email
                    </span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@houseofalthea.com"
                      className="mt-0.5 w-full bg-transparent text-[15px] text-white outline-none placeholder:text-stone-600"
                    />
                  </div>
                </label>

                {/* Password Row */}
                <label className="group relative flex items-center px-4 py-3.5 transition-colors focus-within:bg-white/[0.05]">
                  <Lock
                    size={17}
                    className="mr-3 shrink-0 text-stone-400 transition-colors group-focus-within:text-gold"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-stone-400">
                      Password
                    </span>
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="mt-0.5 w-full bg-transparent pr-2 text-[15px] text-white outline-none placeholder:text-stone-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword ? "Hide password" : "Show password"
                    }
                    className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-stone-300 transition hover:bg-white/15 hover:text-gold active:scale-90"
                  >
                    {showLoginPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </label>
              </div>

              <div className="ios-stagger flex justify-end">
                <button
                  type="button"
                  onClick={openForgot}
                  className="text-[12px] font-medium text-gold transition hover:text-[#e2be4b]"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="ios-stagger flex w-full items-center justify-center gap-2 rounded-[18px] bg-gold py-3.5 text-[15px] font-semibold text-black shadow-[0_12px_28px_rgba(201,162,39,0.32)] transition-all hover:bg-[#d8b43b] active:scale-[0.97] disabled:opacity-60"
              >
                {loginLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <Lock size={15} strokeWidth={2.4} />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleSendCode} className="mt-6 space-y-4">
              <div className="overflow-hidden rounded-[20px] border border-white/15 bg-black/35 backdrop-blur-md">
                <label className="group relative flex items-center px-4 py-3.5 transition-colors focus-within:bg-white/[0.05]">
                  <Mail
                    size={17}
                    className="mr-3 shrink-0 text-stone-400 transition-colors group-focus-within:text-gold"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-stone-400">
                      Admin Email
                    </span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="admin@houseofalthea.com"
                      className="mt-0.5 w-full bg-transparent text-[15px] text-white outline-none placeholder:text-stone-600"
                    />
                  </div>
                </label>
              </div>

              <button
                type="submit"
                disabled={resetLoading}
                className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-gold py-3.5 text-[15px] font-semibold text-black shadow-[0_12px_28px_rgba(201,162,39,0.32)] transition-all hover:bg-[#d8b43b] active:scale-[0.97] disabled:opacity-60"
              >
                {resetLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                    <span>Sending Code...</span>
                  </>
                ) : (
                  <span>Send Verification Code</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetError("");
                  setMode("login");
                }}
                className="flex w-full items-center justify-center gap-1.5 py-1 text-[13px] text-stone-400 transition hover:text-white"
              >
                <ArrowLeft size={14} />
                Back to Sign In
              </button>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <div className="overflow-hidden rounded-[20px] border border-white/15 bg-black/35 backdrop-blur-md">
                {/* 6-digit Code */}
                <label className="group relative flex items-center border-b border-white/10 px-4 py-3.5 transition-colors focus-within:bg-white/[0.05]">
                  <KeyRound
                    size={17}
                    className="mr-3 shrink-0 text-stone-400 transition-colors group-focus-within:text-gold"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-stone-400">
                      6-Digit Code
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={resetCode}
                      onChange={(e) =>
                        setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="123456"
                      className="mt-0.5 w-full bg-transparent font-mono text-[17px] tracking-[0.25em] text-white outline-none placeholder:tracking-normal placeholder:text-stone-600"
                    />
                  </div>
                </label>

                {/* New Password */}
                <label className="group relative flex items-center px-4 py-3.5 transition-colors focus-within:bg-white/[0.05]">
                  <Lock
                    size={17}
                    className="mr-3 shrink-0 text-stone-400 transition-colors group-focus-within:text-gold"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-stone-400">
                      New Password
                    </span>
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="mt-0.5 w-full bg-transparent pr-2 text-[15px] text-white outline-none placeholder:text-stone-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Hide password" : "Show password"
                    }
                    className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-stone-300 transition hover:bg-white/15 hover:text-gold active:scale-90"
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </label>
              </div>

              <div className="flex items-center justify-between text-[12px]">
                <button
                  type="button"
                  disabled={cooldown > 0 || resetLoading}
                  onClick={() => handleSendCode()}
                  className="font-medium text-gold transition hover:text-[#e2be4b] disabled:text-stone-500"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetError("");
                    setMode("login");
                  }}
                  className="text-stone-400 transition hover:text-white"
                >
                  Back to Sign In
                </button>
              </div>

              <button
                type="submit"
                disabled={resetLoading}
                className="flex w-full items-center justify-center gap-2 rounded-[18px] bg-gold py-3.5 text-[15px] font-semibold text-black shadow-[0_12px_28px_rgba(201,162,39,0.32)] transition-all hover:bg-[#d8b43b] active:scale-[0.97] disabled:opacity-60"
              >
                {resetLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="ios-stagger mt-6 text-center text-[11px] text-stone-400/80">
          Protected by House of Althea · Authorized access only
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
