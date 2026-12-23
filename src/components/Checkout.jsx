import { useState, useEffect } from "react"
import { useOutletContext, useNavigate } from "react-router-dom"
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Gift,
  Lock,
  MessageCircle,
  ShoppingBag,
  X,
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

const PAYMENT_OPTIONS = [
  {
    id: "whatsapp",
    label: "WhatsApp Confirmation",
    description: "Confirm availability, delivery fee, and payment details on WhatsApp.",
  },
  {
    id: "transfer",
    label: "Bank Transfer",
    description: "We will share House of Althea account details on WhatsApp after ordering.",
  },
]

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postcode: "",
  note: "",
  isGift: false,
  giftMessage: "",
  fulfillment: "delivery",
  paymentMethod: "whatsapp",
}

const loadSavedCustomer = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return EMPTY_CUSTOMER
    const parsed = JSON.parse(saved)
    return {
      ...EMPTY_CUSTOMER,
      ...parsed,
      fulfillment: parsed.isGift ? "delivery" : parsed.fulfillment || "delivery",
    }
  } catch {
    return EMPTY_CUSTOMER
  }
}

const RadioCircle = ({ selected, disabled = false }) => (
  <span
    aria-hidden="true"
    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
      disabled
        ? "border-stone-200 bg-stone-100"
        : selected
          ? "border-gold bg-gold text-white"
          : "border-stone-300 bg-white"
    }`}
  >
    {selected && !disabled && <Check size={14} strokeWidth={2.75} />}
  </span>
)

const SheetModal = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-label={title}
    onClick={onClose}
  >
    <div
      className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#FAF7F2] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative mb-5 flex items-center justify-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-stone-700 shadow-sm ring-1 ring-stone-200/80 transition hover:bg-stone-50"
        >
          <X size={18} strokeWidth={1.8} />
        </button>
        <h2 className="text-base font-semibold tracking-tight text-stone-900">
          {title}
        </h2>
      </div>
      {children}
    </div>
  </div>
)

const Checkout = () => {
  const { cart } = useOutletContext()
  const navigate = useNavigate()

  const [customer, setCustomer] = useState(loadSavedCustomer)
  const [errors, setErrors] = useState({})
  const [activeSheet, setActiveSheet] = useState(null) // "postcode" | "address" | "payment" | null
  const [showAllItems, setShowAllItems] = useState(false)
  const [orderDraft, setOrderDraft] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customer))
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [customer])

  useEffect(() => {
    if (!activeSheet) return
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setActiveSheet(null)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeSheet])

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.qty,
    0
  )

  const selectedPayment =
    PAYMENT_OPTIONS.find((option) => option.id === customer.paymentMethod) ||
    PAYMENT_OPTIONS[0]

  const isPickup = customer.fulfillment === "pickup" && !customer.isGift
  const hasAddressSummary =
    customer.name.trim() &&
    customer.phone.trim() &&
    (isPickup || (customer.address.trim() && customer.city.trim() && customer.state))

  const handleChange = (e) => {
    const { name, value } = e.target
    setCustomer((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const toggleGift = () => {
    setCustomer((prev) => {
      const nextIsGift = !prev.isGift
      return {
        ...prev,
        isGift: nextIsGift,
        fulfillment: nextIsGift ? "delivery" : prev.fulfillment,
      }
    })
  }

  const selectFulfillment = (method) => {
    if (method === "pickup" && customer.isGift) return
    setCustomer((prev) => ({ ...prev, fulfillment: method }))
    if (method === "pickup") {
      setErrors((prev) => ({ ...prev, address: "", city: "", state: "" }))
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
    if (!isPickup) {
      if (!customer.address.trim()) {
        nextErrors.address = "Please enter your delivery address."
      }
      if (!customer.city.trim()) {
        nextErrors.city = "Please enter your city."
      }
      if (!customer.state) {
        nextErrors.state = "Please select your state."
      }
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

    const deliveryLines = isPickup
      ? `Fulfillment: Pickup - In-Store (House of Althea)`
      : `Fulfillment: Delivery
Address: ${customer.address.trim()}
City: ${customer.city.trim()}
State: ${customer.state}${customer.postcode.trim() ? `\nPostcode: ${customer.postcode.trim()}` : ""}`

    const giftLines = customer.isGift
      ? `\nGift Order: Yes\nGift Message: ${customer.giftMessage.trim() || "Included digitally"}`
      : ""

    return `Hello House of Althea, I would like to place an order.

CUSTOMER DETAILS
Name: ${customer.name.trim()}
Phone: ${customer.phone.trim()}
${deliveryLines}
Payment: ${selectedPayment.label}${giftLines}
Delivery Note: ${customer.note.trim() || "None"}

ORDER DETAILS
${orderItems}

ORDER TOTAL: ₦${subtotal.toLocaleString()}`
  }

  const handlePlaceOrder = () => {
    if (!validate()) {
      setActiveSheet("address")
      return
    }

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
      setCopied(false)
    }
  }

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition ${
      errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200"
        : "border-stone-200 focus:border-gold focus:ring-2 focus:ring-gold/20"
    }`

  if (cart.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] px-5 text-center">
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

  const visibleItems = showAllItems ? cart : cart.slice(0, 1)
  const hiddenCount = Math.max(0, cart.length - 1)
  const locationLabel = [customer.postcode.trim(), customer.state]
    .filter(Boolean)
    .join(" · ")

  return (
    <div className="min-h-screen bg-[#F4F1EA] px-4 pb-36 pt-5 sm:px-6 md:pt-8">
      <div className="mx-auto max-w-[460px]">
        {/* Top Bar */}
        <header className="relative mb-6 flex items-center justify-center">
          <button
            type="button"
            onClick={() => navigate("/cart")}
            aria-label="Close checkout"
            className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-white text-stone-800 shadow-[0_2px_10px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition hover:bg-stone-50 active:scale-95"
          >
            <X size={19} strokeWidth={1.75} />
          </button>

          <h1 className="text-[17px] font-semibold tracking-tight text-stone-900">
            Checkout
          </h1>
        </header>

        <div className="space-y-3.5">
          {/* Gift Card */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-stone-200/60">
            <button
              type="button"
              onClick={toggleGift}
              aria-pressed={customer.isGift}
              className="flex w-full items-center gap-3.5 px-4 py-4 text-left transition hover:bg-stone-50/70"
            >
              <RadioCircle selected={customer.isGift} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[15px] font-semibold text-stone-900">
                  <Gift size={16} strokeWidth={2} className="shrink-0 text-gold" />
                  This order is a gift
                </p>
                <p className="mt-0.5 text-xs leading-4 text-stone-500">
                  Includes a digital gift message. Pickup is unavailable for gift items.
                </p>
              </div>
            </button>

            {customer.isGift && (
              <div className="border-t border-stone-100 px-4 pb-4 pt-3">
                <label
                  htmlFor="checkout-gift-message"
                  className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-stone-500"
                >
                  GIFT MESSAGE (OPTIONAL)
                </label>
                <textarea
                  id="checkout-gift-message"
                  name="giftMessage"
                  value={customer.giftMessage}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Write a personal note for the recipient..."
                  className={`${inputClass("giftMessage")} resize-none`}
                />
              </div>
            )}
          </div>

          {/* Postcode / State Card */}
          <button
            type="button"
            onClick={() => setActiveSheet("postcode")}
            className="flex w-full items-center gap-4 rounded-2xl bg-white px-4 py-3.5 text-left shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-stone-200/60 transition hover:bg-stone-50/70"
          >
            <span className="w-24 shrink-0 text-[13px] font-medium text-stone-900">
              Postcode
            </span>
            <span
              className={`min-w-0 flex-1 truncate text-[14px] ${
                locationLabel ? "text-stone-700" : "text-stone-400"
              }`}
            >
              {locationLabel || "Add postcode or state"}
            </span>
            <ChevronRight size={17} className="shrink-0 text-stone-400" />
          </button>

          {/* Items & Fulfillment Card */}
          <section className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-stone-200/60">
            <div className="divide-y divide-stone-100">
              {visibleItems.map((item) => (
                <div key={item._id} className="flex items-start gap-3.5 px-4 py-4">
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-stone-300">
                        <ShoppingBag size={18} strokeWidth={1.3} />
                      </div>
                    )}
                    {item.qty > 1 && (
                      <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-stone-900/85 px-1 text-[9px] font-medium text-white">
                        {item.qty}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="truncate text-[14px] font-medium text-stone-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Qty {item.qty} · ₦{Number(item.price).toLocaleString()} each
                    </p>
                  </div>

                  <p className="whitespace-nowrap pt-0.5 text-[14px] font-medium text-stone-900">
                    ₦{(Number(item.price) * item.qty).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={() => setShowAllItems((prev) => !prev)}
                className="flex w-full items-center justify-between border-t border-stone-100 px-4 py-2.5 text-xs font-medium text-stone-500 transition hover:bg-stone-50 hover:text-stone-800"
              >
                <span>
                  {showAllItems
                    ? "Show fewer items"
                    : `+ ${hiddenCount} more ${hiddenCount === 1 ? "item" : "items"} in bag`}
                </span>
                {showAllItems ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
            )}

            {/* Delivery Radio Row */}
            <button
              type="button"
              onClick={() => selectFulfillment("delivery")}
              aria-pressed={!isPickup}
              className="flex w-full items-center gap-3.5 border-t border-stone-100 px-4 py-3.5 text-left transition hover:bg-stone-50/70"
            >
              <RadioCircle selected={!isPickup} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-stone-900">
                  Delivery
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                  Nationwide dispatch · Fee confirmed on WhatsApp
                </p>
              </div>
            </button>

            {/* Pickup Radio Row */}
            <button
              type="button"
              onClick={() => selectFulfillment("pickup")}
              disabled={customer.isGift}
              aria-pressed={isPickup}
              className={`flex w-full items-center gap-3.5 border-t border-stone-100 px-4 py-3.5 text-left transition ${
                customer.isGift
                  ? "cursor-not-allowed opacity-50"
                  : "hover:bg-stone-50/70"
              }`}
            >
              <RadioCircle selected={isPickup} disabled={customer.isGift} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-stone-900">
                  Pickup - In-Store
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                  {customer.isGift
                    ? "Unavailable for gift orders."
                    : "Collect at House of Althea showroom."}
                </p>
              </div>
            </button>
          </section>

          {/* Address & Payment Card */}
          <section className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-stone-200/60">
            <button
              type="button"
              onClick={() => setActiveSheet("address")}
              className="flex w-full items-start gap-4 px-4 py-4 text-left transition hover:bg-stone-50/70"
            >
              <span className="w-24 shrink-0 pt-0.5 text-[13px] font-normal text-stone-400">
                {isPickup ? "Contact Details" : "Shipping Address"}
              </span>

              <div className="min-w-0 flex-1 text-[13.5px] leading-5">
                {hasAddressSummary ? (
                  <div className="text-stone-900">
                    <p className="font-medium">{customer.name.trim()}</p>
                    <p className="text-stone-600">{customer.phone.trim()}</p>
                    {!isPickup && (
                      <>
                        <p className="truncate text-stone-700">
                          {customer.address.trim()}
                        </p>
                        <p className="text-stone-700">
                          {[customer.city.trim(), customer.postcode.trim()]
                            .filter(Boolean)
                            .join(" ")}
                        </p>
                        <p className="text-stone-700">{customer.state}</p>
                      </>
                    )}
                  </div>
                ) : (
                  <p
                    className={
                      Object.keys(errors).length > 0
                        ? "font-medium text-red-500"
                        : "text-stone-400"
                    }
                  >
                    {isPickup
                      ? "Add your name and phone number"
                      : "Add your name, phone and address"}
                  </p>
                )}
              </div>

              <ChevronRight size={17} className="mt-0.5 shrink-0 text-stone-400" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet("payment")}
              className="flex w-full items-center gap-4 border-t border-stone-100 px-4 py-4 text-left transition hover:bg-stone-50/70"
            >
              <span className="w-24 shrink-0 text-[13px] font-normal text-stone-400">
                Payment
              </span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-stone-900">
                {selectedPayment.label}
              </span>
              <ChevronRight size={17} className="shrink-0 text-stone-400" />
            </button>

            <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3.5 text-[13px]">
              <span className="text-stone-400">
                Total ({totalItems} {totalItems === 1 ? "item" : "items"})
              </span>
              <span className="text-[15px] font-semibold text-stone-900">
                ₦{subtotal.toLocaleString()}
              </span>
            </div>
          </section>

          {/* Place Order CTA */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-[15px] font-semibold tracking-tight text-white shadow-[0_6px_18px_rgba(201,162,39,0.32)] transition hover:bg-gold-dark active:scale-[0.99]"
            >
              <MessageCircle size={17} />
              Place Order · ₦{subtotal.toLocaleString()}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-stone-500">
              <Lock size={12} className="shrink-0 text-stone-400" />
              Opens WhatsApp with your order pre-filled. No payment is charged here.
            </p>
          </div>

          {/* Post-submit Confirmation & Fallback */}
          {orderDraft && (
            <div className="rounded-2xl border border-gold/40 bg-[#F8EEDF] p-4">
              <p className="text-sm font-semibold text-stone-900">
                Your order message is ready
              </p>
              <p className="mt-1 text-xs leading-5 text-stone-600">
                If WhatsApp didn&apos;t open automatically, tap below to open it again or copy your order summary to paste manually.
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2.5">
                <a
                  href={orderDraft.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-[11px] font-medium tracking-[0.12em] text-white transition hover:bg-gold"
                >
                  <MessageCircle size={14} />
                  OPEN WHATSAPP
                </a>

                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-[11px] font-medium tracking-[0.12em] text-stone-700 transition hover:border-gold hover:text-stone-900"
                >
                  {copied ? (
                    <Check size={14} className="text-green-600" />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copied ? "COPIED" : "COPY SUMMARY"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Postcode / State Sheet */}
      {activeSheet === "postcode" && (
        <SheetModal title="Delivery Area" onClose={() => setActiveSheet(null)}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="sheet-postcode"
                className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
              >
                POSTCODE (OPTIONAL)
              </label>
              <input
                id="sheet-postcode"
                type="text"
                inputMode="numeric"
                name="postcode"
                value={customer.postcode}
                onChange={handleChange}
                placeholder="e.g. 101245"
                className={inputClass("postcode")}
              />
            </div>

            <div>
              <label
                htmlFor="sheet-state"
                className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
              >
                STATE
              </label>
              <select
                id="sheet-state"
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

            <button
              type="button"
              onClick={() => setActiveSheet(null)}
              className="mt-2 w-full rounded-full bg-gold py-3.5 text-sm font-semibold text-white transition hover:bg-gold-dark"
            >
              Done
            </button>
          </div>
        </SheetModal>
      )}

      {/* Shipping Address / Contact Details Sheet */}
      {activeSheet === "address" && (
        <SheetModal
          title={isPickup ? "Contact Details" : "Shipping Address"}
          onClose={() => setActiveSheet(null)}
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="checkout-name"
                className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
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
                className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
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

            {!isPickup && (
              <>
                <div>
                  <label
                    htmlFor="checkout-address"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
                  >
                    STREET ADDRESS
                  </label>
                  <textarea
                    id="checkout-address"
                    name="address"
                    autoComplete="street-address"
                    value={customer.address}
                    onChange={handleChange}
                    rows="2"
                    placeholder="House number, street name, estate or landmark"
                    className={`${inputClass("address")} resize-none`}
                  />
                  {errors.address && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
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
                      placeholder="e.g. Lekki"
                      className={inputClass("city")}
                    />
                    {errors.city && (
                      <p className="mt-1.5 text-xs text-red-500">{errors.city}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-postcode"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
                    >
                      POSTCODE
                    </label>
                    <input
                      id="checkout-postcode"
                      type="text"
                      inputMode="numeric"
                      name="postcode"
                      value={customer.postcode}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={inputClass("postcode")}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-state"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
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
              </>
            )}

            <div>
              <label
                htmlFor="checkout-note"
                className="mb-1.5 block text-[11px] font-medium tracking-[0.16em] text-stone-500"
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
                placeholder="Preferred time or special instructions"
                className={`${inputClass("note")} resize-none`}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                if (validate()) setActiveSheet(null)
              }}
              className="mt-2 w-full rounded-full bg-gold py-3.5 text-sm font-semibold text-white transition hover:bg-gold-dark"
            >
              Save Details
            </button>
          </div>
        </SheetModal>
      )}

      {/* Payment Sheet */}
      {activeSheet === "payment" && (
        <SheetModal title="Payment Method" onClose={() => setActiveSheet(null)}>
          <div className="space-y-2.5">
            {PAYMENT_OPTIONS.map((option) => {
              const selected = customer.paymentMethod === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setCustomer((prev) => ({ ...prev, paymentMethod: option.id }))
                    setActiveSheet(null)
                  }}
                  className={`flex w-full items-start gap-3.5 rounded-2xl bg-white p-4 text-left ring-1 transition ${
                    selected ? "ring-gold" : "ring-stone-200/70 hover:bg-stone-50"
                  }`}
                >
                  <div className="mt-0.5">
                    <RadioCircle selected={selected} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-stone-900">
                      {option.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-stone-500">
                      {option.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </SheetModal>
      )}
    </div>
  )
}

export default Checkout