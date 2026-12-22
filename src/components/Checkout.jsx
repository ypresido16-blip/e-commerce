import { useState, useEffect } from "react"
import { useOutletContext, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  MessageCircle,
  ShoppingBag,
} from "lucide-react"

const WHATSAPP_NUMBER = "2348066131958"
const STORAGE_KEY = "hoa-checkout-customer"

const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT (Abuja)",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
]

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  note: "",
}

const loadSavedCustomer = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return EMPTY_CUSTOMER
    return { ...EMPTY_CUSTOMER, ...JSON.parse(saved) }
  } catch {
    return EMPTY_CUSTOMER
  }
}

const Checkout = () => {
  const { cart } = useOutletContext()
  const navigate = useNavigate()

  const [customer, setCustomer] = useState(loadSavedCustomer)
  const [errors, setErrors] = useState({})
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [orderDraft, setOrderDraft] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customer))
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [customer])

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.qty,
    0
  )

  const handleChange = (e) => {
    const { name, value } = e.target
    setCustomer((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validate = () => {
    const nextErrors = {}
    if (!customer.name.trim()) {
      nextErrors.name = "Please enter your full name."
    }
    const digitsOnly = customer.phone.replace(/\D/g, "")
    if (!customer.phone.trim()) {
      nextErrors.phone = "Please enter your phone number."
    } else if (digitsOnly.length < 7) {
      nextErrors.phone = "Please enter a valid phone number."
    }
    if (!customer.address.trim()) {
      nextErrors.address = "Please enter your delivery address."
    }
    if (!customer.city.trim()) {
      nextErrors.city = "Please enter your city."
    }
    if (!customer.state) {
      nextErrors.state = "Please select your state."
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const buildOrderMessage = () => {
    const orderItems = cart
      .map((item) => {
        return `${item.name}
Quantity: ${item.qty}
Price: ₦${Number(item.price).toLocaleString()}
Total: ₦${(Number(item.price) * item.qty).toLocaleString()}`
      })
      .join("\n\n")

    return `Hello House of Althea, I would like to place an order.

CUSTOMER DETAILS
Name: ${customer.name.trim()}
Phone: ${customer.phone.trim()}
Address: ${customer.address.trim()}
City: ${customer.city.trim()}
State: ${customer.state}
Delivery Note: ${customer.note.trim() || "None"}

ORDER DETAILS
${orderItems}

ORDER TOTAL: ₦${subtotal.toLocaleString()}`
  }

  const handleCheckout = (e) => {
    e.preventDefault()
    if (!validate()) return

    const message = buildOrderMessage()
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

    setOrderDraft({ message, url })
    setCopied(false)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleCopyOrder = async () => {
    if (!orderDraft) return
    try {
      await navigator.clipboard.writeText(orderDraft.message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback for older browsers or restricted clipboard contexts
      setCopied(false)
    }
  }

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition ${
      errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200"
        : "border-stone-200 focus:border-gold focus:ring-2 focus:ring-gold/20"
    }`

  const renderOrderItems = () => (
    <div className="space-y-4">
      {cart.map((item) => (
        <div key={item._id} className="flex items-center gap-3.5">
          <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-stone-300">
                <ShoppingBag size={18} strokeWidth={1.25} />
              </div>
            )}
            <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-stone-900/85 px-1 text-[10px] font-medium text-white">
              {item.qty}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-stone-800">
              {item.name}
            </p>
            <p className="mt-0.5 text-xs text-stone-400">
              ₦{Number(item.price).toLocaleString()} each
            </p>
          </div>

          <p className="whitespace-nowrap text-sm font-medium text-stone-800">
            ₦{(Number(item.price) * item.qty).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  )

  const renderOrderTotals = () => (
    <>
      <div className="my-5 border-t border-stone-200" />
      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between text-stone-500">
          <span>Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"})</span>
          <span className="text-stone-800">₦{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-stone-500">
          <span>Delivery</span>
          <span className="text-xs font-medium text-amber-800">
            Confirmed on WhatsApp
          </span>
        </div>
      </div>

      <div className="my-5 border-t border-stone-200" />

      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium uppercase tracking-widest text-stone-600">
          Total
        </span>
        <span className="text-xl font-semibold text-stone-900">
          ₦{subtotal.toLocaleString()}
        </span>
      </div>
    </>
  )

  if (cart.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[rgb(248,246,241)] px-5 text-center">
        <ShoppingBag size={44} strokeWidth={1} className="mb-5 text-stone-400" />

        <h2
          className="text-3xl text-stone-800"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          Your bag is empty
        </h2>

        <p className="mt-2 text-sm text-stone-500">
          Add pieces to your bag before checking out.
        </p>

        <button
          onClick={() => navigate("/shop")}
          className="mt-6 rounded-full bg-black px-8 py-3.5 text-xs tracking-[0.2em] text-white transition hover:bg-gold"
        >
          EXPLORE COLLECTION
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[rgb(248,246,241)] px-4 pb-32 pt-5 md:px-12 md:pt-10">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => navigate("/cart")}
          className="mb-6 flex items-center gap-2 text-sm text-stone-500 transition hover:text-stone-900"
        >
          <ArrowLeft size={16} />
          Back to bag
        </button>

        {/* Header */}
        <div className="mb-8 text-center">
          <p
            className="mb-2 text-base tracking-[0.4em] text-gold md:text-lg"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            HOUSE OF ALTHEA
          </p>

          <h1
            className="text-3xl font-light text-stone-900 md:text-5xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Complete Your Order
          </h1>

          <p className="mt-2.5 text-sm text-stone-500">
            Tell us where to deliver your selection.
          </p>

          {/* Step Indicator */}
          <div className="mt-6 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.18em]">
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="text-stone-400 transition hover:text-stone-800"
            >
              1. Bag
            </button>
            <span className="h-px w-6 bg-stone-300" />
            <span className="flex items-center gap-1.5 font-medium text-stone-900">
              <span className="h-2 w-2 rounded-full bg-gold" />
              2. Delivery
            </span>
            <span className="h-px w-6 bg-stone-300" />
            <span className={orderDraft ? "font-medium text-gold" : "text-stone-400"}>
              3. WhatsApp
            </span>
          </div>
        </div>

        {/* Mobile Collapsible Order Summary */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-stone-200 bg-white md:hidden">
          <button
            type="button"
            onClick={() => setSummaryOpen((open) => !open)}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left"
            aria-expanded={summaryOpen}
          >
            <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-stone-700">
              <ShoppingBag size={15} className="text-gold" />
              {summaryOpen ? "Hide order summary" : "Show order summary"}
              {summaryOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
            <span className="text-sm font-semibold text-stone-900">
              ₦{subtotal.toLocaleString()}
            </span>
          </button>

          {summaryOpen && (
            <div className="border-t border-stone-100 px-4 pb-5 pt-4">
              {renderOrderItems()}
              {renderOrderTotals()}
            </div>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-[1fr_380px] md:items-start md:gap-10">
          {/* Customer Details Form */}
          <form
            onSubmit={handleCheckout}
            noValidate
            className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7 md:p-8"
          >
            <div className="mb-6 border-b border-stone-100 pb-4">
              <h2
                className="text-2xl text-stone-900 md:text-3xl"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                Delivery Information
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                Your details are saved on this device for faster future orders.
              </p>
            </div>

            <div className="space-y-5">
              {/* Name & Phone */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-stone-600"
                  >
                    FULL NAME
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={customer.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={inputClass("name")}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-stone-600"
                  >
                    PHONE NUMBER
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="tel"
                    name="phone"
                    autoComplete="tel"
                    value={customer.phone}
                    onChange={handleChange}
                    placeholder="e.g. 0806 613 1958"
                    className={inputClass("phone")}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-stone-600"
                >
                  DELIVERY ADDRESS
                </label>
                <textarea
                  id="checkout-address"
                  name="address"
                  autoComplete="street-address"
                  value={customer.address}
                  onChange={handleChange}
                  rows="3"
                  placeholder="House number, street name, estate or nearest landmark"
                  className={`${inputClass("address")} resize-none`}
                />
                {errors.address && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.address}</p>
                )}
              </div>

              {/* City & State */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-stone-600"
                  >
                    CITY / AREA
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    name="city"
                    autoComplete="address-level2"
                    value={customer.city}
                    onChange={handleChange}
                    placeholder="e.g. Lekki, Wuse II"
                    className={inputClass("city")}
                  />
                  {errors.city && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-state"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-stone-600"
                  >
                    STATE
                  </label>
                  <select
                    id="checkout-state"
                    name="state"
                    autoComplete="address-level1"
                    value={customer.state}
                    onChange={handleChange}
                    className={inputClass("state")}
                  >
                    <option value="">Select state</option>
                    {NIGERIAN_STATES.map((stateName) => (
                      <option key={stateName} value={stateName}>
                        {stateName}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.state}</p>
                  )}
                </div>
              </div>

              {/* Delivery Note */}
              <div>
                <label
                  htmlFor="checkout-note"
                  className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] text-stone-600"
                >
                  DELIVERY NOTE{" "}
                  <span className="font-normal tracking-normal text-stone-400">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="checkout-note"
                  name="note"
                  value={customer.note}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Preferred delivery time or special instructions"
                  className={`${inputClass("note")} resize-none`}
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-gold py-4 text-xs font-medium tracking-[0.2em] text-white shadow-sm transition hover:bg-gold-dark active:scale-[0.99]"
                >
                  <MessageCircle size={17} />
                  PLACE ORDER ON WHATSAPP · ₦{subtotal.toLocaleString()}
                </button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-stone-400">
                  <Lock size={12} className="shrink-0 text-stone-400" />
                  Opens WhatsApp with your order pre-filled. No payment is charged here.
                </p>
              </div>
            </div>

            {/* Post-submit Confirmation & Fallback */}
            {orderDraft && (
              <div className="mt-6 rounded-2xl border border-gold/40 bg-[#F8EEDF]/60 p-4 sm:p-5">
                <p className="text-sm font-medium text-stone-900">
                  Your order message is ready
                </p>
                <p className="mt-1 text-xs leading-5 text-stone-600">
                  If WhatsApp didn&apos;t open automatically, tap below to open it again or copy your order summary to paste manually.
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={orderDraft.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-[11px] font-medium tracking-[0.15em] text-white transition hover:bg-gold"
                  >
                    <MessageCircle size={14} />
                    OPEN WHATSAPP
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-[11px] font-medium tracking-[0.15em] text-stone-700 transition hover:border-gold hover:text-stone-900"
                  >
                    {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                    {copied ? "COPIED" : "COPY SUMMARY"}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Desktop Sticky Order Summary */}
          <aside className="hidden rounded-3xl border border-stone-200/80 bg-white p-7 shadow-sm md:sticky md:top-24 md:block">
            <p className="mb-5 border-b border-stone-100 pb-4 text-center text-xs font-medium tracking-[0.22em] text-stone-600">
              YOUR ORDER
            </p>

            {renderOrderItems()}
            {renderOrderTotals()}

            <div className="mt-5 rounded-xl bg-[rgb(248,246,241)] px-4 py-3 text-center">
              <p className="text-[11px] leading-5 text-stone-500">
                Delivery charges and arrival time will be confirmed with you on WhatsApp by House of Althea.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default Checkout