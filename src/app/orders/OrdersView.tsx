"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { orders, orderStatusCounts, naira, type OrderStatus } from "@/lib/dashboard";

const FILTERS = ["All", "New", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"] as const;

const statusStyle: Record<OrderStatus, string> = {
  New: "bg-blue-500/12 text-blue-700",
  Confirmed: "bg-green-600/12 text-green-700",
  Packed: "bg-amber-500/15 text-amber-700",
  Shipped: "bg-indigo-500/12 text-indigo-700",
  Delivered: "bg-green-600/12 text-green-700",
  Cancelled: "bg-red-500/12 text-red-600",
};

const cards = [
  { label: "New", value: orderStatusCounts.New, edge: "bg-blue-500" },
  { label: "In fulfilment", value: orderStatusCounts["In fulfilment"], edge: "bg-ink" },
  { label: "Delivered", value: orderStatusCounts.Delivered, edge: "bg-brand" },
  { label: "Cancelled", value: orderStatusCounts.Cancelled, edge: "bg-red-500" },
];

export default function OrdersView() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => filter === "All" || o.status === filter)
      .filter((o) => !q || o.ref.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q));
  }, [filter, query]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Orders</h1>
          <p className="mt-1 text-sm text-ink/55">{orders.length} orders in the last 30 days</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-5 py-3 text-sm font-bold transition-colors hover:bg-ink/5">
          <Icon name="download" size={15} /> Export CSV
        </button>
      </div>

      {/* Status cards */}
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

      {/* Table card */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <label className="flex items-center gap-2.5 rounded-xl border border-ink/15 px-4 py-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search orders..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink/35"
          />
          <Icon name="search" size={16} className="text-ink/40" />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                filter === f ? "bg-brand text-white" : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                <th className="pb-3 font-bold">Order</th>
                <th className="pb-3 font-bold">Customer</th>
                <th className="pb-3 font-bold">Items</th>
                <th className="pb-3 font-bold">Channel</th>
                <th className="pb-3 font-bold">Total</th>
                <th className="pb-3 font-bold">Date</th>
                <th className="pb-3 font-bold">Status</th>
                <th className="pb-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {list.map((o) => (
                <tr key={o.ref}>
                  <td className="py-3.5 font-bold">{o.ref}</td>
                  <td className="py-3.5 text-ink/60">{o.customer.name} · {o.customer.city}</td>
                  <td className="py-3.5 text-ink/60">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td className="py-3.5 text-ink/60">{o.channel}</td>
                  <td className="py-3.5 font-bold">{naira(o.subtotal)}</td>
                  <td className="py-3.5 text-ink/60">{o.date}</td>
                  <td className="py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[o.status]}`}>{o.status}</span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Link href={`/orders/${o.ref}`} className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
