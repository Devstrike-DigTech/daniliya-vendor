"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import {
  canShip,
  money,
  naira,
  type OrderStatus,
  type VendorOrder,
} from "@/lib/vendor";

/** Our order states, mapped to the buyer-facing labels + colours in the design. */
const DISPLAY: Record<OrderStatus, { label: string; style: string }> = {
  CONFIRMED: { label: "New", style: "bg-indigo-100 text-indigo-700" },
  PROCESSING: { label: "Packed", style: "bg-amber-100 text-amber-700" },
  SHIPPED: { label: "Shipped", style: "bg-purple-100 text-purple-700" },
  DELIVERED: { label: "Delivered", style: "bg-green-100 text-green-700" },
  COMPLETED: { label: "Completed", style: "bg-green-100 text-green-700" },
  CANCELLED: { label: "Cancelled", style: "bg-red-50 text-red-600" },
  REFUNDED: { label: "Refunded", style: "bg-red-50 text-red-600" },
};

const channelLabel: Record<string, string> = {
  WEB: "Web",
  AFFILIATE: "Affiliate",
  INFLUENCER: "Influencer",
};

// Pill → the underlying statuses it selects.
const PILLS: { label: string; match: OrderStatus[] | null }[] = [
  { label: "All", match: null },
  { label: "New", match: ["CONFIRMED"] },
  { label: "Packed", match: ["PROCESSING"] },
  { label: "Shipped", match: ["SHIPPED"] },
  { label: "Delivered", match: ["DELIVERED", "COMPLETED"] },
  { label: "Cancelled", match: ["CANCELLED", "REFUNDED"] },
];

const units = (o: VendorOrder) => o.items.reduce((s, i) => s + i.quantity, 0);
const awaitingDespatch = (o: VendorOrder) => canShip(o.status) && !o.shipment;

const dateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      })
    : "—";

export default function OrdersView({ orders }: { orders: VendorOrder[] }) {
  const [pill, setPill] = useState("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = PILLS.find((p) => p.label === pill)?.match ?? null;
    return orders
      .filter((o) => !match || match.includes(o.status))
      .filter((o) => !q || `${o.ref} ${o.customerName ?? ""}`.toLowerCase().includes(q));
  }, [orders, pill, query]);

  const count = (s: OrderStatus[]) => orders.filter((o) => s.includes(o.status)).length;
  const cards = [
    { label: "New", value: count(["CONFIRMED"]), edge: "bg-brand" },
    { label: "In fulfillment", value: count(["PROCESSING", "SHIPPED"]), edge: "bg-ink" },
    { label: "Delivered", value: count(["DELIVERED", "COMPLETED"]), edge: "bg-green-500" },
    { label: "Cancelled", value: count(["CANCELLED", "REFUNDED"]), edge: "bg-red-500" },
  ];

  const exportCsv = () => {
    const header = ["Order", "Customer", "Items", "Channel", "Total", "Placed", "Status"];
    const rows = list.map((o) =>
      [o.ref, o.customerName ?? "", units(o), o.channel, money(o.vendorSubtotal), o.placedAt ?? "", DISPLAY[o.status].label].join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Orders</h1>
          <p className="mt-1 text-sm text-ink/55">
            {orders.length} order{orders.length === 1 ? "" : "s"} containing your products
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-3 text-sm font-bold text-ink/70 transition-colors hover:bg-ink/5"
        >
          <Icon name="download" size={17} /> Export CSV
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <div className="p-5">
              <p className="text-sm text-ink/55">{c.label}</p>
              <p className="mt-2 text-[28px] font-bold leading-none">{c.value}</p>
            </div>
            <span aria-hidden className={`block h-1 w-full ${c.edge}`} />
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search orders"
            className="h-12 w-full rounded-xl border border-ink/15 bg-white pl-4 pr-14 text-sm outline-none transition-colors placeholder:text-ink/40 focus:border-brand"
          />
          <span className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-brand/15 text-brand">
            <Icon name="search" size={17} />
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PILLS.map((p) => (
            <button
              key={p.label}
              onClick={() => setPill(p.label)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                pill === p.label ? "bg-brand text-white" : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="mt-8 text-center text-sm text-ink/50">
            {orders.length === 0
              ? "No paid orders yet. Orders appear here once a shopper's payment clears."
              : "No orders match that filter."}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 pr-4 font-bold">Order</th>
                  <th className="px-4 pb-3 font-bold">Customer</th>
                  <th className="px-4 pb-3 text-right font-bold">Items</th>
                  <th className="px-4 pb-3 font-bold">Channel</th>
                  <th className="px-4 pb-3 text-right font-bold">Total</th>
                  <th className="px-4 pb-3 font-bold">Date placed</th>
                  <th className="px-4 pb-3 font-bold">Status</th>
                  <th className="px-4 pb-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {list.map((o) => {
                  const d = DISPLAY[o.status];
                  return (
                    <tr key={o.ref} className="transition-colors hover:bg-ink/[0.02]">
                      <td className="py-4 pr-4 font-mono text-xs font-bold text-ink/80">{o.ref}</td>
                      <td className="px-4 py-4 text-ink/70">{o.customerName ?? "—"}</td>
                      <td className="px-4 py-4 text-right tabular-nums text-ink/70">{units(o)}</td>
                      <td className="px-4 py-4 text-ink/60">{channelLabel[o.channel] ?? o.channel}</td>
                      <td className="px-4 py-4 text-right font-bold tabular-nums">{naira(money(o.vendorSubtotal))}</td>
                      <td className="px-4 py-4 text-ink/60">{dateTime(o.placedAt)}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${d.style}`}>{d.label}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/orders/${o.ref}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          {awaitingDespatch(o) ? "Fulfil" : "View"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-ink/45">
          Totals shown are your own order lines only — the buyer also paid platform-level
          delivery and tax, which are not part of your earnings.
        </p>
      </div>
    </>
  );
}
