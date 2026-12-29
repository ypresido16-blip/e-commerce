const EXPRESS_STATES = new Set([
  "Ogun",
  "Oyo",
  "Osun",
  "Ondo",
  "Ekiti",
  "FCT (Abuja)",
]);

export const LOCAL_ORDERS_KEY = "hoa-orders";

export const ORDER_STATUS_STEPS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

export const ORDER_STATUS_META = {
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-200/80",
    description: "Waiting for House of Althea confirmation.",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-sky-50 text-sky-800 ring-sky-200/80",
    description: "Order confirmed and payment verified.",
  },
  processing: {
    label: "Processing",
    badgeClass: "bg-violet-50 text-violet-800 ring-violet-200/80",
    description: "Your pieces are being prepared & packaged.",
  },
  shipped: {
    label: "Shipped",
    badgeClass: "bg-indigo-50 text-indigo-800 ring-indigo-200/80",
    description: "Dispatched and on the way to you.",
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
    description: "Order delivered successfully.",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-red-50 text-red-700 ring-red-200/80",
    description: "This order was cancelled.",
  },
};

export const calculateDelivery = (state = "", fulfillment = "delivery") => {
  if (fulfillment === "pickup") {
    return {
      fee: 0,
      zone: "Pickup - In-Store",
      estimate: "Ready in 1–2 business days",
    };
  }
  const normalized = state.trim();
  if (!normalized) {
    return {
      fee: 0,
      zone: "Select state",
      estimate: "Choose your state to calculate delivery",
    };
  }
  if (normalized.toLowerCase() === "lagos") {
    return {
      fee: 3500,
      zone: "Lagos Dispatch",
      estimate: "1–2 business days",
    };
  }
  if (EXPRESS_STATES.has(normalized)) {
    return {
      fee: 5500,
      zone: "Southwest & Abuja",
      estimate: "2–4 business days",
    };
  }
  return {
    fee: 7500,
    zone: "Nationwide Delivery",
    estimate: "3–6 business days",
  };
};

export const loadLocalOrders = () => {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveLocalOrder = (order) => {
  try {
    const existing = loadLocalOrders().filter(
      (o) => o.orderNumber !== order.orderNumber
    );
    localStorage.setItem(
      LOCAL_ORDERS_KEY,
      JSON.stringify([order, ...existing].slice(0, 25))
    );
  } catch {
    // ignore storage quota errors
  }
};

export const generateFallbackOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = (Date.now() % 1679616).toString(36).padStart(4, "0").toUpperCase();
  return `HOA-${datePart}-${suffix}`;
};
