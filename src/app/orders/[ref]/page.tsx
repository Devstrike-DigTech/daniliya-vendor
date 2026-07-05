import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { orders, orderByRef } from "@/lib/dashboard";
import OrderDetail from "./OrderDetail";

export function generateStaticParams() {
  return orders.map((o) => ({ ref: o.ref }));
}

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const order = orderByRef(ref);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}
