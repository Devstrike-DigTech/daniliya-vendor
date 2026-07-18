import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetchSafe } from "@/lib/api";
import type { Overview, VendorOrderDetail } from "@/lib/vendor";
import OrderDetail from "./OrderDetail";

export const metadata: Metadata = { title: "Order" };

// No generateStaticParams: order refs are per-vendor and live. The API 404s an
// order that contains none of this vendor's items, and so do we.
export default async function OrderPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const [order, overview] = await Promise.all([
    apiFetchSafe<VendorOrderDetail>(`/vendor/orders/${encodeURIComponent(ref)}`),
    apiFetchSafe<Overview>("/vendor/overview"),
  ]);
  if (!order) notFound();
  return <OrderDetail order={order} takeRateBps={overview?.takeRateBps ?? 0} />;
}
