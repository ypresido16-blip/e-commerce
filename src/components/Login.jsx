import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, Sparkles, X } from "lucide-react";
import { API_URL } from "../lib/auth";
import hoaLogo from "../assets/hoa aunty tawa.jpg";
import heroImage from "../assets/tailor.jpg";

const serif = { fontFamily: "Cormorant Garamond, serif" };

const Login = () => {
  const navigate = useNavigate();
  const { setAuthSession } = useOutletContext() || {};

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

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
            Welcome Back to Althea
          </h1>
          <p className="mt-1.5 text-[13px] leading-5 text-stone-500">
            Sign in to access your saved delivery details, wishlist, and personal sizing for faster ordering.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              {error}
            </div>
          )}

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

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-xl bg-stone-900 py-3 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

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
