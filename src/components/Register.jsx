import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, Phone, Sparkles, User, X } from "lucide-react";
import { API_URL } from "../lib/auth";
import hoaLogo from "../assets/hoa aunty tawa.jpg";
import heroImage from "../assets/third-slide-bg.jpg";

const serif = { fontFamily: "Cormorant Garamond, serif" };

const inputClass =
  "w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/15";

const Register = () => {
  const navigate = useNavigate();
  const { setAuthSession } = useOutletContext() || {};

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Could not create account. Please try again.");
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
        <div className="relative h-52 w-full overflow-hidden sm:h-56">
          <img
            src={heroImage}
            alt="House of Althea atelier showroom"
            className="h-full w-full object-cover object-center"
          />

          {/* Top subtle scrim for close button */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />

          {/* Bottom soft fade into card surface */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#FFFDF9] via-[#FFFDF9]/80 to-transparent" />

          {/* Circular Close Button */}
          <Link
            to="/profile"
            aria-label="Close registration"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-stone-800 shadow-sm backdrop-blur-md transition hover:bg-white active:scale-95"
          >
            <X size={17} strokeWidth={2} />
          </Link>
        </div>

        {/* Content Sheet */}
        <div className="relative -mt-11 px-6 pb-8">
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
            Join House of Althea
          </h1>
          <p className="mt-1.5 text-[13px] leading-5 text-stone-500">
            Create an account to save your contact details and sizing for effortless WhatsApp orders.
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
              <span className="sr-only">Full Name</span>
              <div className="relative">
                <User
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Full name (e.g. Amara Okafor)"
                  className={inputClass}
                />
              </div>
            </label>

            <label className="block">
              <span className="sr-only">Email Address</span>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email address"
                  className={inputClass}
                />
              </div>
            </label>

            <label className="block">
              <span className="sr-only">Phone or WhatsApp (optional)</span>
              <div className="relative">
                <Phone
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone / WhatsApp (optional)"
                  className={inputClass}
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
                  name="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Password (min. 6 characters)"
                  className={`${inputClass} pr-11`}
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

            <label className="block">
              <span className="sr-only">Confirm Password</span>
              <div className="relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className={inputClass}
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-xl bg-stone-900 py-3 text-sm font-medium text-[#F8EEDF] transition hover:bg-gold hover:text-black active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <Link
            to="/login"
            className="mt-2.5 flex w-full items-center justify-center rounded-xl border border-stone-200 bg-white py-3 text-sm font-medium text-stone-900 transition hover:border-stone-300 hover:bg-stone-50"
          >
            Already have an account? Sign In
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Register;
