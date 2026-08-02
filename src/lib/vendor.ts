/**
 * Response shapes for the vendor endpoints, verified against the running API
 * on 2026-07-18. Every money field arrives as a STRING on the wire — always
 * run it through `money()` before formatting or arithmetic.
 */

/** GET /auth/me */
export type Me = {
  id: string;
  email: string;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string;
  status: string;
  createdAt: string;
};

/** GET /vendor/overview */
export type Overview = {
  businessName: string | null;
  productCategory: string | null;
  city: string | null;
  website: string | null;
  address: string | null;
  isApproved: boolean;
  /** Platform take rate in basis points — 1000 = 10%. */
  takeRateBps: number;
  products: {
    total: number;
    active: number;
    draft: number;
    pendingReview: number;
    rejected: number;
  };
  orders: { awaitingDespatch: number };
  /** `gross` counts ONLY this vendor's order lines, not the order totals. */
  sales: { gross: string; unitsOrdered: number };
  earnings: { pending: string; disbursed: string };
  /** `average` is null until the first review lands — never render "0.0". */
  rating: { average: string | number | null; count: number };
  walletBalance: string;
  /** Net revenue after fees, last 7 days + % change vs the prior 7. */
  revenue7: { amount: string; deltaPct: number };
  /** Orders in the last 7 days + % change vs the prior 7. */
  orders7: { count: number; deltaPct: number };
  /** Confirmed-but-undisbursed earnings — the next payout. */
  pendingPayout: string;
  /** Net revenue per day for the last 7 days, oldest → newest (chart). */
  weeklyRevenue: { label: string; amount: string }[];
  /** Best-selling products by units over the last 30 days. */
  topSellers: { title: string; image: string | null; price: string; units: number }[];
  /** Platform commission taken from this vendor over the last 30 days. */
  commission30d: string;
};

/**
 * A vendor cannot self-publish. DRAFT → submit → PENDING_REVIEW → an admin
 * approves → ACTIVE. REMOVED is the soft-delete state for a product that has
 * order history.
 */
export type ProductStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "ACTIVE"
  | "REJECTED"
  | "REMOVED";

/**
 * GET /vendor/products. Note what is NOT here: no description (the API never
 * returns it, only accepts it on write), no image, no SKU, no units-sold and
 * no per-product rating.
 */
export type VendorProduct = {
  id: string;
  title: string;
  slug: string;
  price: string;
  costPrice: string | null;
  stockQuantity: number;
  category: string | null;
  status: ProductStatus;
  rejectedReason: string | null;
  affiliateEligible: boolean;
  influencerEligible: boolean;
  commissionMode: "INCLUSIVE" | "ADD_ON";
  /** Up to 8 stored image URLs, oldest first. Empty when the product has none. */
  imageUrls: string[];
  /** Units sold across standing orders (list endpoint only). */
  unitsSold: number;
  /** Published-review rating (list endpoint only); average null until first review. */
  rating: { average: string | number | null; count: number };
};

export type OrderStatus =
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "REFUNDED";

/** Present once the order has been despatched, null before that. */
export type Shipment = {
  courier: string;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
};

/** GET /vendor/orders — PENDING orders are excluded (payment hasn't cleared). */
export type OrderChannel = "WEB" | "AFFILIATE" | "INFLUENCER";

export type VendorOrder = {
  ref: string;
  status: OrderStatus;
  /** How the sale was attributed. */
  channel: OrderChannel;
  fulfilmentMode: string;
  placedAt: string;
  confirmedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  customerName: string | null;
  /** ONLY this vendor's lines on the order. */
  items: {
    title: string;
    slug: string;
    image: string | null;
    quantity: number;
    unitPrice: string;
    lineTotal: string;
  }[];
  /**
   * What this vendor's lines come to — NOT the order total. The buyer also
   * paid platform-level delivery and tax, which never reach the vendor.
   */
  vendorSubtotal: string;
  shipment: Shipment | null;
};

/** GET /vendor/orders/:ref — the list shape plus what you need to pack it. */
export type VendorOrderDetail = VendorOrder & {
  /** Free-form JSON from the checkout, typically {street, city, state}. */
  deliveryAddress: Record<string, string> | null;
  contact: { fullName: string | null; email: string | null; phone: string | null } | null;
  notes: string | null;
  /** How the buyer paid — lets the vendor confirm the money cleared. */
  payment: { method: string; status: string; reference: string | null } | null;
};

/** GET /vendor/reviews */
export type VendorReview = {
  id: string;
  rating: number;
  body: string | null;
  status: string;
  authorName: string | null;
  product: { title: string; slug: string; image: string | null } | null;
  responseBody: string | null;
  responseAt: string | null;
  createdAt: string;
};

/** GET /me/payouts */
export type Payouts = {
  walletBalance: string;
  minPayout: string;
  nextPayoutDate: string;
  lifetimePaid: string;
  payoutsToDate: number;
  avgPayout: string;
  history: {
    batch: string;
    amount: string;
    status: string;
    scheduledDate: string | null;
  }[];
};

/** GET /me/bank-accounts — empty for everyone today, see KycMe note below. */
export type BankAccount = {
  id: string;
  accountNumber: string;
  bankCode: string;
  bankName?: string | null;
  accountName?: string | null;
  isDefault: boolean;
};

/** GET /onboarding/status */
export type OnboardingStatus = {
  role: string;
  accountStatus: string;
  kycStatus: string | null;
  kycReason: string | null;
  step: string;
  approved?: boolean;
  rejectedReason?: string | null;
};

/** GET /kyc/me */
export type KycMe = { status: string | null; submitted: boolean };

/* ── Formatting ──────────────────────────────────────────── */

/** Money arrives as a string ("38000"). Coerce safely; bad input reads as 0. */
export const money = (v: string | number | null | undefined): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const naira = (n: number): string => `₦${n.toLocaleString("en-NG")}`;

/** "2026-07-18T20:40:36.380Z" → "18 Jul 2026". Server-rendered, so stable. */
export const shortDate = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
};

/** "PENDING_REVIEW" → "Pending review". The API value stays authoritative. */
export const humanise = (s: string): string =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase().replace(/_/g, " ");

/** 1000 bps → "10%". */
export const takeRatePct = (bps: number | undefined | null): number =>
  Math.round(((bps ?? 0) / 100) * 10) / 10;

/* ── Status → pill styling ───────────────────────────────── */

export const PRODUCT_STATUS_STYLE: Record<ProductStatus, string> = {
  ACTIVE: "bg-green-600/12 text-green-700",
  DRAFT: "bg-ink/10 text-ink/55",
  PENDING_REVIEW: "bg-amber-500/15 text-amber-700",
  REJECTED: "bg-red-500/12 text-red-600",
  REMOVED: "bg-ink/10 text-ink/45",
};

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  CONFIRMED: "bg-blue-500/12 text-blue-700",
  PROCESSING: "bg-amber-500/15 text-amber-700",
  SHIPPED: "bg-indigo-500/12 text-indigo-700",
  DELIVERED: "bg-green-600/12 text-green-700",
  COMPLETED: "bg-green-600/12 text-green-700",
  CANCELLED: "bg-red-500/12 text-red-600",
  REFUNDED: "bg-red-500/12 text-red-600",
};

/**
 * The API refuses to ship an unpaid, cancelled or refunded order with a 400,
 * so the despatch form is never offered for those.
 */
export const SHIPPABLE: OrderStatus[] = [
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "COMPLETED",
];

export const canShip = (status: OrderStatus): boolean =>
  SHIPPABLE.includes(status);
