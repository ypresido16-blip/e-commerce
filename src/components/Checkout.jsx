import { useState } from "react"
import { useOutletContext, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"

const WHATSAPP_NUMBER = "2348066131958"

const Checkout = () => {
  const { cart } = useOutletContext()
  const navigate = useNavigate()

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    note: ""
  })

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.qty,
    0
  )

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    })
  }

  const handleCheckout = (e) => {
    e.preventDefault()

    const orderItems = cart.map((item) => {
      return `${item.name}
Quantity: ${item.qty}
Price: ₦${Number(item.price).toLocaleString()}
Total: ₦${(Number(item.price) * item.qty).toLocaleString()}`
    }).join("\n\n")

    const message = `Hello House of Althea, I would like to place an order.

CUSTOMER DETAILS
Name: ${customer.name}
Phone: ${customer.phone}
Address: ${customer.address}
City: ${customer.city}
Delivery Note: ${customer.note || "None"}

ORDER DETAILS
${orderItems}

ORDER TOTAL: ₦${subtotal.toLocaleString()}`

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

    window.open(whatsappUrl, "_blank")
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[rgb(248,246,241)] flex flex-col items-center justify-center px-5 text-center">
        <h2
          className="text-3xl text-stone-800"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          Your showroom is empty
        </h2>

        <button
          onClick={() => navigate("/shop")}
          className="mt-6 bg-black px-8 py-3 text-xs tracking-widest text-white"
        >
          EXPLORE COLLECTION
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[rgb(248,246,241)] px-4 pt-5 pb-32 md:px-12 md:pt-15">

      <div className="mx-auto max-w-5xl">

        <button
          onClick={() => navigate("/cart")}
          className="mb-5  flex items-center gap-2 text-sm text-stone-500 hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to showroom
        </button>

        <div className="mb-8">
          <p className="mb-3 text-[20px]  text-center tracking-[0.4em] text-gold" style={{ fontFamily: "Cormorant Garamond, serif" }}>
            HOUSE OF ALTHEA
          </p>

          <h1
            className="text-3xl text-center font-light text-stone-900 md:text-7xl"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            Complete Your Order
          </h1>

          <p className="mt-3 text-sm text-stone-500">
            Tell us where to deliver your selection.
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-[1fr_350px]">

          {/* Customer Details */}
          <form onSubmit={handleCheckout} className="space-y-6">

            <h2
              className="mb-6 text-3xl text-stone-900"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              Delivery Information
            </h2>

            <div>
              <label className="mb-2 block text-xs tracking-widest text-stone-600">
                FULL NAME
              </label>

              <input
                type="text"
                name="name"
                value={customer.name}
                onChange={handleChange}
                required
                placeholder="Enter your full name"
                className="w-full border border-stone-300 bg-white p-4 text-sm outline-none focus:border-amber-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs tracking-widest text-stone-600">
                PHONE NUMBER
              </label>

              <input
                type="tel"
                name="phone"
                value={customer.phone}
                onChange={handleChange}
                required
                placeholder="Enter your phone number"
                className="w-full border border-stone-300 bg-white p-4 text-sm outline-none focus:border-amber-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs tracking-widest text-stone-600">
                DELIVERY ADDRESS
              </label>

              <textarea
                name="address"
                value={customer.address}
                onChange={handleChange}
                required
                rows="3"
                placeholder="Enter your full delivery address"
                className="w-full resize-none border border-stone-300 bg-white p-4 text-sm outline-none focus:border-amber-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs tracking-widest text-stone-600">
                CITY
              </label>

              <input
                type="text"
                name="city"
                value={customer.city}
                onChange={handleChange}
                required
                placeholder="Enter your city"
                className="w-full border border-stone-300 bg-white p-4 text-sm outline-none focus:border-amber-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs tracking-widest text-stone-600">
                DELIVERY NOTE (OPTIONAL)
              </label>

              <textarea
                name="note"
                value={customer.note}
                onChange={handleChange}
                rows="2"
                placeholder="Any additional delivery instructions?"
                className="w-full resize-none border border-stone-300 bg-white p-4 text-sm outline-none focus:border-amber-700"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gold rounded-3xl py-4 text-xs tracking-[0.2em] text-white transition hover:bg-amber-700 hover:active:bg-amber-800"
            >
              PLACE ORDER ON WHATSAPP
            </button>

          </form>

          {/* Order Summary */}
          <div className="h-fit bg-white rounded-4xl p-6 md:p-8">

            <p className="mb-6 border-b text-center  border-stone-200 pb-5 text-xs tracking-[0.2em] text-stone-600">
              YOUR ORDER
            </p>

            <div className="space-y-5">
              {cart.map((item) => (
                <div key={item._id} className="flex justify-between gap-4">
                  <div>
                    <p className="text-sm text-stone-800">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-stone-400">
                      Quantity: {item.qty}
                    </p>
                  </div>

                  <p className="whitespace-nowrap text-sm text-stone-800">
                    ₦{(Number(item.price) * item.qty).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-stone-200" />

            <div className="flex justify-between text-lg font-semibold text-stone-900">
              <span>Total</span>
              <span>₦{subtotal.toLocaleString()}</span>
            </div>

            <p className="mt-4 text-xs leading-5 text-stone-400">
              Delivery charges will be confirmed by House of Althea.
            </p>

          </div>

        </div>
      </div>
    </div>
  )
}

export default Checkout