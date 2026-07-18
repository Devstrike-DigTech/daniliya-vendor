import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type { VendorOrder } from "@/lib/vendor";
import OrdersView from "./OrdersView";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  const orders = await apiFetchSafe<VendorOrder[]>("/vendor/orders");
  return <OrdersView orders={orders ?? []} />;
}
