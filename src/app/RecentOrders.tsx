"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import {
  ORDER_STATUS_STYLE,
  humanise,
  money,
  naira,
  type VendorOrder,
} from "@/lib/vendor";

const channelLabel: Record<string, string> = {
  WEB: "Web",
  AFFILIATE: "Affiliate",
  INFLUENCER: "Influencer",
};

/** Recent orders with a client-side search over reference + customer. */
export default function RecentOrders({ orders }: { orders: VendorOrder[] }) {
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? orders.filter((o) =>
          `${o.ref} ${o.customerName ?? ""}`.toLowerCase().includes(q),
        )
      : orders;
    return filtered.slice(0, 6);
  }, [orders, query]);

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-bold">Recent orders</p>
          <p className="text-sm text-ink/50">Latest activity across all channels</p>
        </div>
        <div className="relative sm:w-72">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search orders"
            className="h-11 w-full rounded-xl border border-ink/15 bg-white pl-4 pr-11 text-sm outline-none transition-colors placeholder:text-ink/40 focus:border-brand"
          />
          <span className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-brand/15 text-brand">
            <Icon name="search" size={15} />
          </span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
              <th className="pb-3 pr-4 font-bold">Order</th>
              <th className="px-4 pb-3 font-bold">Customer</th>
              <th className="px-4 pb-3 font-bold">Channel</th>
              <th className="px-4 pb-3 text-right font-bold">Total</th>
              <th className="px-4 pb-3 text-right font-bold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/8">
            {rows.map((o) => (
              <tr key={o.ref} className="transition-colors hover:bg-ink/[0.02]">
                <td className="py-4 pr-4">
                  <Link href={`/orders/${o.ref}`} className="font-mono text-xs font-bold text-ink/80 hover:text-brand">
                    {o.ref}
                  </Link>
                </td>
                <td className="px-4 py-4 text-ink/70">{o.customerName ?? "—"}</td>
                <td className="px-4 py-4 text-ink/60">{channelLabel[o.channel] ?? o.channel}</td>
                <td className="px-4 py-4 text-right font-bold tabular-nums">{naira(money(o.vendorSubtotal))}</td>
                <td className="px-4 py-4 text-right">
                  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${ORDER_STATUS_STYLE[o.status]}`}>
                    {humanise(o.status)}
                  </span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-sm text-ink/45">
                  {orders.length === 0 ? "No paid orders yet." : "No orders match your search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
