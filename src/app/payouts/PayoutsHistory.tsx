"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { humanise, money, naira, shortDate } from "@/lib/vendor";

export type PayoutRow = {
  batch: string;
  amount: string;
  status: string;
  scheduledDate: string | null;
};

const statusStyle = (s: string) =>
  s === "PAID"
    ? "bg-green-100 text-green-700"
    : s === "FAILED"
      ? "bg-red-50 text-red-600"
      : "bg-amber-100 text-amber-700";

const FILTERS = ["All", "PAID", "SCHEDULED", "PENDING", "FAILED"] as const;

/**
 * Payout history with a status filter. Payouts are bank transfers to the
 * vendor's payout account (shown on their profile), so "Method" is a constant
 * label rather than per-row data the payout payload doesn't carry. Orders-per-
 * batch isn't in the payload either, so that column is omitted.
 */
export default function PayoutsHistory({ rows }: { rows: PayoutRow[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const list = useMemo(
    () => (filter === "All" ? rows : rows.filter((r) => r.status.toUpperCase() === filter)),
    [rows, filter],
  );

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-bold">Payout history</p>
          <p className="text-sm text-ink/50">All amounts in ₦ after Daniliya commission</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                filter === f ? "bg-brand text-white" : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {f === "All" ? "All" : humanise(f)}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="mt-8 text-center text-sm text-ink/50">
          {rows.length === 0
            ? "No payouts yet. Once the platform runs a disbursement batch that includes your earnings it will be listed here."
            : "No payouts match that filter."}
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                <th className="pb-3 pr-4 font-bold">Ref</th>
                <th className="px-4 pb-3 font-bold">Date</th>
                <th className="px-4 pb-3 text-right font-bold">Amount</th>
                <th className="px-4 pb-3 font-bold">Method</th>
                <th className="px-4 pb-3 text-right font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {list.map((r) => (
                <tr key={r.batch} className="transition-colors hover:bg-ink/[0.02]">
                  <td className="py-4 pr-4 font-mono text-xs font-bold text-ink/80">{r.batch}</td>
                  <td className="px-4 py-4 text-ink/60">{shortDate(r.scheduledDate)}</td>
                  <td className="px-4 py-4 text-right font-bold tabular-nums">{naira(money(r.amount))}</td>
                  <td className="px-4 py-4 text-ink/60">
                    <span className="inline-flex items-center gap-1.5"><Icon name="bank" size={14} /> Bank transfer</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(r.status.toUpperCase())}`}>
                      {humanise(r.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
