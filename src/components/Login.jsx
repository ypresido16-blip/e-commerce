import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  X,
} from "lucide-react";
import { API_URL } from "../lib/auth";
import hoaLogo from "../assets/hoa aunty tawa.jpg";
import heroImage from "../assets/tailor.jpg";

const serif = { fontFamily: "Cormorant Garamond, serif" };

const Login = () => {
  const navigate = useNavigate();
  const { setAuthSession } = useOutletContext() || {};
  const panelRef = useRef(null);

  const [mode, setMode] = useState("login"); // login | forgot | reset
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Reset password state
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!panelRef.current) return;
    const tween = gsap.fromTo(
      panelRef.current,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: "power3.out", clearProps: "transform" }
    );
    return () => tween.kill();
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Could not sign in. Please try again.");
      }

      if (setAuthSession) {
        setAuthSession(data.token, data.user);
      }

      navigate("/profile");
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const openForgot = () => {
    setResetEmail(email || "");
    setError("");
    setNotice("");
    setMode("forgot");
  };

  const handleSendCode = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setNotice("");

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not send verification code.");
      }

      setCooldown(60);
      setNotice(
        data.message || "A 6-digit verification code has been sent to your email."
      );
      setMode("reset");
    } catch (err) {
      setError(err.message || "Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/auth/reset-password`, {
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

      setEmail(resetEmail.trim());
      setPassword("");
      setResetCode("");
      setNewPassword("");
      setNotice(data.message || "Password updated. You can now sign in.");
      setMode("login");
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFFDF9] pb-28 text-stone-900 md:flex md:items-center md:justify-center md:bg-[#F4F1EA] md:px-4 md:py-12 md:pb-16">
      <div className="mx-auto w-full max-w-[440px] overflow-hidden bg-[#FFFDF9] md:rounded-[32px] md:border md:border-stone-200/70 md:shadow-[0_24px_70px_rgba(28,25,23,0.12)]">
        {/* Full-bleed Hero Artwork */}
        <div className="relative h-64 w-full overflow-hidden sm:h-72">
          <img
            src={heroImage}
            alt="House of Althea bespoke embroidery craftsmanship"
            className="h-full w-full object-cover object-center"
          />

          {/* Top subtle scrim for close button */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />

          {/* Bottom soft fade into card surface */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#FFFDF9] via-[#FFFDF9]/80 to-transparent" />

          {/* Circular Close Button */}
          <Link
            to="/profile"
            aria-label="Close sign in"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow-sm backdrop-blur-md transition hover:bg-white active:scale-95"
          >
            <X size={17} strokeWidth={2} />
          </Link>
        </div>

        {/* Content Sheet */}
        <div className="relative -mt-12 px-6 pb-8">
          {/* Dual Brand Mark */}
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-gold-dark">
              <Sparkles size={18} strokeWidth={2} />
            </span>
            <img
              src={hoaLogo}
              alt="House of Althea logo"
              className="h-9 w-9 rounded-xl border border-stone-200 object-cover shadow-sm"
            />
          </div>

          <h1
            className="mt-4 text-[30px] font-semibold leading-tight tracking-tight text-stone-900"
            style={serif}
          >
            {mode === "login"
              ? "Welcome Back to Althea"
              : mode === "forgot"
                ? "Reset Your Password"
                : "Enter Verification Code"}
          </h1>
          <p className="mt-1.5 text-[13px] leading-5 text-stone-500">
            {mode === "login"
              ? "Sign in to access your saved delivery details, wishlist, and personal sizing for faster ordering."
              : mode === "forgot"
                ? "Enter your account email and we will send a 6-digit verification code."
                : `Enter the 6-digit code sent to ${resetEmail} and choose a new password.`}
          </p>

          {notice && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
            >
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          <div ref={panelRef}>
            {mode === "login" && (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                <label className="block">
                  <span className="sr-only">Email Address</span>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="sr-only">Password</span>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-11 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition hover:text-stone-700"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={openForgot}
                    className="text-xs font-medium text-gold-dark transition hover:text-stone-900"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full rounded-xl bg-stone-900 py-3 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black active:scale-[0.99] disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
            )}

            {mode === "forgot" && (
              <form onSubmit={handleSendCode} className="mt-5 space-y-3">
                <label className="block">
                  <span className="sr-only">Email Address</span>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Your account email"
                      className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-stone-900 py-3 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black active:scale-[0.99] disabled:opacity-60"
                >
                  {loading ? "Sending code..." : "Send Verification Code"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("login");
                  }}
                  className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-stone-500 transition hover:text-stone-900"
                >
                  <ArrowLeft size={14} />
                  Back to Sign In
                </button>
              </form>
            )}

            {mode === "reset" && (
              <form onSubmit={handleResetPassword} className="mt-5 space-y-3">
                <label className="block">
                  <span className="sr-only">6-Digit Code</span>
                  <div className="relative">
                    <KeyRound
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    />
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
                      placeholder="6-digit verification code"
                      className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 font-mono text-sm tracking-[0.2em] text-stone-900 placeholder:font-sans placeholder:tracking-normal placeholder:text-stone-400 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="sr-only">New Password</span>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 6 characters)"
                      className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-11 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition hover:text-stone-700"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={() => handleSendCode()}
                    className="font-medium text-gold-dark transition hover:text-stone-900 disabled:text-stone-400"
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setMode("login");
                    }}
                    className="text-stone-500 transition hover:text-stone-900"
                  >
                    Back to Sign In
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-stone-900 py-3 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black active:scale-[0.99] disabled:opacity-60"
                >
                  {loading ? "Updating password..." : "Update Password"}
                </button>
              </form>
            )}
          </div>

          <Link
            to="/register"
            className="mt-2.5 flex w-full items-center justify-center rounded-xl border border-stone-200 bg-white py-3 text-sm font-medium text-stone-900 transition hover:border-stone-300 hover:bg-stone-50"
          >
            Create an Account
          </Link>

          <div className="mt-6 border-t border-stone-200/70 pt-4 text-center">
            <Link
              to="/admin"
              className="text-[11px] font-medium text-stone-400 transition hover:text-stone-700"
            >
              Store Admin Sign In →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;
