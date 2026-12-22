import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { API_URL } from "../lib/auth";
import hoaLogo from "../assets/hoa aunty tawa.jpg";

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
    <main className="min-h-screen bg-[#FFFDF9] px-5 pb-28 pt-6 text-stone-900 md:bg-stone-100 md:py-12 md:pb-16">
      <div className="mx-auto w-full max-w-md bg-[#FFFDF9] md:rounded-3xl md:border md:border-stone-200/80 md:p-8 md:shadow-[0_18px_50px_rgba(28,25,23,0.08)]">
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 transition hover:text-stone-900"
        >
          <ArrowLeft size={15} />
          Back to Profile
        </Link>

        <div className="mt-6 flex flex-col items-center text-center">
          <img
            src={hoaLogo}
            alt="House of Althea logo"
            className="h-16 w-16 rounded-full border border-gold object-cover shadow-sm"
          />
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-gold-dark">
            Welcome Back
          </p>
          <h1 className="mt-1 text-3xl font-medium text-stone-900" style={serif}>
            Sign In
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Access your saved details and personal sizing for faster ordering.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-stone-700">Email Address</span>
            <div className="relative mt-1.5">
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
                placeholder="you@example.com"
                className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-gold"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-stone-700">Password</span>
            <div className="relative mt-1.5">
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
                placeholder="Enter your password"
                className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-11 text-sm text-stone-900 outline-none transition focus:border-gold"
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
            className="mt-2 w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-500">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-stone-900 underline underline-offset-4 hover:text-gold-dark">
            Create one
          </Link>
        </p>

        <div className="mt-6 border-t border-stone-200/80 pt-4 text-center">
          <Link
            to="/admin"
            className="text-[11px] font-medium text-stone-400 transition hover:text-stone-700"
          >
            Store Admin Sign In →
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Login;
