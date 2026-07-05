// Dummy data for the Daniliya vendor portal. Vendors list products, fulfil
// orders, and get paid net of a flat 10% platform commission every Monday.

export const vendor = {
  firstName: "Jane",
  fullName: "Jane Winslet",
  initials: "JW",
  code: "VND-71BT",
  email: "jane@sparklehome.ng",
  phone: "0813 857 3848",
  dob: "08/09/1996",
  businessName: "Sparkle Home Essentials",
  category: "Home & Cleaning",
  city: "Lagos",
  website: "sparklehome.ng",
  address: "12 Admiralty Way, Lekki, Lagos",
  storeRating: 4.8,
  commission: 10, // % platform fee
  bank: { name: "Access Bank", masked: "**** 7890", accountName: "Sparkle Home Ltd" },
};

export const LANDING_URL =
  process.env.NEXT_PUBLIC_LANDING_URL || "http://localhost:3000";

export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/* ── Sidebar nav ─────────────────────────────────────────── */
export const dashboardNav = [
  { href: "/", label: "Overview", icon: "grid" },
  { href: "/orders", label: "Orders", icon: "receipt" },
  { href: "/products", label: "Products", icon: "package" },
  { href: "/payouts", label: "Payouts", icon: "wallet" },
  { href: "/reviews", label: "Reviews", icon: "star" },
];

/* ── Overview ────────────────────────────────────────────── */
export const overviewStats = [
  { label: "7-day revenue", value: "₦1,015,000", delta: "+18.4%", up: true, icon: "trending-up" },
  { label: "7-day orders", value: "91", delta: "+18.4%", up: true, icon: "receipt" },
  { label: "Pending payout", value: "₦35,550", sub: "Mon 9am", icon: "wallet" },
  { label: "Store rating", value: "4.8", sub: "100 reviews", icon: "star" },
];

export const alerts = [
  { text: "1 new order to confirm", tone: "blue" as const, href: "/orders" },
  { text: "1 product low in stock", tone: "amber" as const, href: "/products" },
  { text: "1 product out of stock", tone: "red" as const, href: "/products" },
];

export const weeklyRevenue = [
  { day: "Mon", value: 120 },
  { day: "Tue", value: 95 },
  { day: "Wed", value: 150 },
  { day: "Thur", value: 78 },
  { day: "Fri", value: 138 },
  { day: "Sat", value: 200 },
  { day: "Sun", value: 110 },
];

/* ── Products ────────────────────────────────────────────── */
export type ProductStatus = "Live" | "Draft" | "Out of stock" | "Under review";
export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  sold: number;
  rating: number;
  ratingCount: number;
  status: ProductStatus;
  image: string;
  description: string;
};

export const products: Product[] = [
  {
    id: "p1", name: "Eco Dish Soap 500ml", sku: "SKU-ECO-500", category: "Cleaning",
    price: 4500, cost: 2430, stock: 320, minStock: 40, sold: 142, rating: 4.9, ratingCount: 214,
    status: "Live", image: "/images/products/executive-hygiene-bundle.jpg",
    description: "Plant-based dishwashing liquid that cuts grease fast and is gentle on hands.",
  },
  {
    id: "p2", name: "Marble Polish Concentrate 1L", sku: "SKU-MRB-1L", category: "Cleaning",
    price: 12500, cost: 6750, stock: 8, minStock: 25, sold: 88, rating: 4.7, ratingCount: 96,
    status: "Live", image: "/images/products/premium-laundry-starter-kit.jpg",
    description: "Professional-grade marble and granite polish for a streak-free shine.",
  },
  {
    id: "p3", name: "Premium Laundry Starter Kit", sku: "SKU-LND-KIT", category: "Laundry",
    price: 19000, cost: 10260, stock: 54, minStock: 20, sold: 61, rating: 4.8, ratingCount: 130,
    status: "Live", image: "/images/products/branded-uniform-set.jpg",
    description: "Everything you need to start a dry-cleaning side hustle from home.",
  },
  {
    id: "p4", name: "Glass & Mirror Spray 750ml", sku: "SKU-GLS-750", category: "Cleaning",
    price: 3800, cost: 2050, stock: 0, minStock: 30, sold: 47, rating: 4.6, ratingCount: 58,
    status: "Out of stock", image: "/images/products/affiliate-success-course.jpg",
    description: "Ammonia-free glass cleaner for windows, mirrors and screens.",
  },
  {
    id: "p5", name: "Bamboo Scrub Set (3-pack)", sku: "SKU-BMB-3PK", category: "Home",
    price: 6200, cost: 3350, stock: 120, minStock: 20, sold: 0, rating: 0, ratingCount: 0,
    status: "Draft", image: "/images/products/ghost-boys.jpg",
    description: "Biodegradable bamboo scrub brushes for kitchen and bathroom.",
  },
  {
    id: "p6", name: "Fabric Freshener 500ml", sku: "SKU-FAB-500", category: "Laundry",
    price: 5500, cost: 2970, stock: 76, minStock: 25, sold: 0, rating: 0, ratingCount: 0,
    status: "Under review", image: "/images/products/the-daniliya-method.jpg",
    description: "Long-lasting fabric freshener with a clean cotton scent.",
  },
];

export const productById = (id: string) => products.find((p) => p.id === id);

export const topSellers = products
  .filter((p) => p.sold > 0)
  .sort((a, b) => b.sold - a.sold)
  .slice(0, 3);

/* ── Orders ──────────────────────────────────────────────── */
export type OrderStatus = "New" | "Confirmed" | "Packed" | "Shipped" | "Delivered" | "Cancelled";
export type Order = {
  ref: string;
  customer: { name: string; city: string; address: string; phone: string };
  channel: "Web" | "Affiliate" | "Influencer";
  items: { name: string; qty: number; unitPrice: number }[];
  subtotal: number;
  date: string;
  status: OrderStatus;
  payment: { method: string; status: string };
  fulfilment: string;
};

const ord = (
  ref: string, name: string, city: string, channel: Order["channel"],
  items: Order["items"], date: string, status: OrderStatus,
): Order => ({
  ref, customer: { name, city, address: `${city}, Nigeria`, phone: "+234 803 843 8473" },
  channel, items, subtotal: items.reduce((s, i) => s + i.qty * i.unitPrice, 0),
  date, status, payment: { method: "Card · Paystack", status: "Paid" }, fulfilment: "Standard Shipping",
});

export const orders: Order[] = [
  ord("ORD-88214", "Chioma E.", "Lagos", "Web", [{ name: "Eco Dish Soap 500ml", qty: 2, unitPrice: 4500 }, { name: "Glass & Mirror Spray 750ml", qty: 1, unitPrice: 3800 }], "2026-07-04", "New"),
  ord("ORD-88213", "Tunde A.", "Abuja", "Affiliate", [{ name: "Premium Laundry Starter Kit", qty: 1, unitPrice: 19000 }], "2026-07-04", "Confirmed"),
  ord("ORD-88212", "Ada O.", "Lagos", "Web", [{ name: "Marble Polish Concentrate 1L", qty: 1, unitPrice: 12500 }], "2026-07-03", "Packed"),
  ord("ORD-88210", "Ngozi M.", "Port Harcourt", "Influencer", [{ name: "Eco Dish Soap 500ml", qty: 4, unitPrice: 4500 }], "2026-07-02", "Shipped"),
  ord("ORD-88206", "Emeka K.", "Lagos", "Web", [{ name: "Fabric Freshener 500ml", qty: 2, unitPrice: 5500 }], "2026-07-01", "Delivered"),
  ord("ORD-88201", "Hauwa S.", "Kano", "Web", [{ name: "Bamboo Scrub Set (3-pack)", qty: 1, unitPrice: 6200 }], "2026-06-30", "Cancelled"),
];

export const orderByRef = (ref: string) => orders.find((o) => o.ref === ref);

export const orderStatusCounts = {
  New: orders.filter((o) => o.status === "New").length,
  "In fulfilment": orders.filter((o) => ["Confirmed", "Packed", "Shipped"].includes(o.status)).length,
  Delivered: orders.filter((o) => o.status === "Delivered").length,
  Cancelled: orders.filter((o) => o.status === "Cancelled").length,
};

/* ── Reviews ─────────────────────────────────────────────── */
export const reviews = [
  { product: "Eco Dish Soap 500ml", rating: 5, reviewer: "Chioma E.", avatar: 1, quote: "Cuts grease instantly and lasts forever. Repurchasing for sure.", date: "2026-07-03" },
  { product: "Premium Laundry Starter Kit", rating: 5, reviewer: "Tunde A.", avatar: 2, quote: "Everything arrived neatly packed. Great value for a starter.", date: "2026-07-02" },
  { product: "Marble Polish Concentrate 1L", rating: 4, reviewer: "Ada O.", avatar: 3, quote: "Nice shine, though I wish the bottle were bigger.", date: "2026-06-30" },
  { product: "Eco Dish Soap 500ml", rating: 5, reviewer: "Ngozi M.", avatar: 4, quote: "Gentle on my hands and smells lovely.", date: "2026-06-28" },
];

export const ratingDistribution = [
  { stars: 5, count: 72 },
  { stars: 4, count: 18 },
  { stars: 3, count: 6 },
  { stars: 2, count: 3 },
  { stars: 1, count: 1 },
];

/* ── Payouts ─────────────────────────────────────────────── */
export const payoutStats = [
  { label: "Paid to date", value: "₦1,337,100", sub: "4 payouts" },
  { label: "Commission (30d)", value: "₦30,100", sub: "10% flat platform fee" },
];

export const nextPayout = {
  amount: "₦35,550",
  scheduled: "Scheduled Mon, Jul 6",
  seconds: 12 * 3600 - 10,
};

export const payoutRows = Array.from({ length: 4 }, (_, i) => ({
  reference: `DAN-VND-440${8 - i}`,
  date: "2026-06-12",
  orders: 8 + i * 2,
  amount: "₦334,275",
  method: "Access Bank ****7890",
  status: "Paid",
}));

/* ── Profile ─────────────────────────────────────────────── */
export const notificationPrefs = [
  ["New order", "When a customer places an order", true],
  ["Payout day", "Every Monday when your earnings are disbursed", true],
  ["New review", "When a shopper reviews one of your products", false],
  ["Payment confirmed", "When a customer's payment clears", true],
] as const;
