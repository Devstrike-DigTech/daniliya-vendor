"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import {
  ORDER_STATUS_STYLE,
  canShip,
  humanise,
  money,
  naira,
  shortDate,
  type VendorOrder,
} from "@/lib/vendor";

const FILTERS = [
  "All",
  "Awaiting despatch",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "COMPLETED",
  "CANCELLED",
  "REFUNDED",
] as const;

/** Paid, not yet despatched — the queue this portal exists to clear. */
const awaitingDespatch = (o: VendorOrder) => canShip(o.status) && !o.shipment;

export default function OrdersView({ orders }: { orders: VendorOrder[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) =>
        filter === "All"
          ? true
          : filter === "Awaiting despatch"
            ? awaitingDespatch(o)
            : o.status === filter,
      )
      .filter(
        (o) =>
          !q ||
          o.ref.toLowerCase().includes(q) ||
          (o.customerName ?? "").toLowerCase().includes(q),
      );
  }, [orders, filter, query]);

  const cards = [
    {
      label: "Awaiting despatch",
      value: orders.filter(awaitingDespatch).length,
      edge: "bg-blue-500",
    },
    {
      label: "Shipped",
      value: orders.filter((o) => o.status === "SHIPPED").length,
      edge: "bg-ink",
    },
    {
      label: "Delivered",
      value: orders.filter((o) => o.status === "DELIVERED" || o.status === "COMPLETED")
        .length,
      edge: "bg-brand",
    },
    {
      label: "Cancelled or refunded",
      value: orders.filter((o) => o.status === "CANCELLED" || o.status === "REFUNDED")
        .length,
      edge: "bg-red-500",
    },
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Orders</h1>
          <p className="mt-1 text-sm text-ink/55">
            {orders.length} paid order{orders.length === 1 ? "" : "s"} containing your
            products
          </p>
        </div>
        {/* The Export CSV button is gone — there is no export endpoint. */}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="overflow-hidden rounded-2xl border border-ink/10 bg-white"
          >
            <div className="p-5">
              <p className="text-sm text-ink/55">{c.label}</p>
              <p className="mt-2 text-[28px] font-bold leading-none">{c.value}</p>
            </div>
            <span aria-hidden className={`block h-1 w-full ${c.edge}`} />
          </div>
        ))}
      </div>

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
                filter === f
                  ? "bg-brand text-white"
                  : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {f === "All" || f === "Awaiting despatch" ? f : humanise(f)}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="mt-8 text-sm text-ink/50">
            {orders.length === 0
              ? "No paid orders yet. Orders appear here once a shopper's payment clears."
              : "No orders match that filter."}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            {/* The "Channel" column is gone — the API doesn't say whether an
                order came via web, an affiliate or an influencer. */}
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Order</th>
                  <th className="pb-3 font-bold">Customer</th>
                  <th className="pb-3 font-bold">Units</th>
                  <th className="pb-3 font-bold">Your lines</th>
                  <th className="pb-3 font-bold">Placed</th>
                  <th className="pb-3 font-bold">Status</th>
                  <th className="pb-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {list.map((o) => (
                  <tr key={o.ref}>
                    <td className="py-3.5 font-bold">{o.ref}</td>
                    <td className="py-3.5 text-ink/60">{o.customerName ?? "—"}</td>
                    <td className="py-3.5 text-ink/60">
                      {o.items.reduce((s, i) => s + i.quantity, 0)}
                    </td>
                    <td className="py-3.5 font-bold">{naira(money(o.vendorSubtotal))}</td>
                    <td className="py-3.5 text-ink/60">{shortDate(o.placedAt)}</td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${ORDER_STATUS_STYLE[o.status] ?? "bg-ink/10 text-ink/55"}`}
                      >
                        {humanise(o.status)}
                      </span>
                      {awaitingDespatch(o) && (
                        <span className="ml-2 text-xs font-bold text-blue-600">
                          to despatch
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/orders/${o.ref}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                      >
                        {awaitingDespatch(o) ? "Despatch" : "View"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-ink/45">
          Amounts shown are your own order lines only. The buyer also paid
          platform-level delivery and tax, which are not part of your earnings.
        </p>
      </div>
    </>
  );
}
