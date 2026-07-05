import type { Metadata } from "next";
import Icon from "@/components/Icon";
import Countdown from "@/components/Countdown";
import { payoutStats, nextPayout, payoutRows, vendor } from "@/lib/dashboard";

export const metadata: Metadata = { title: "Payouts" };

export default function PayoutsPage() {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Payouts</h1>
          <p className="mt-1 text-sm text-ink/55">Your Monday disbursements, net of the 10% platform fee.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-5 py-3 text-sm font-bold transition-colors hover:bg-ink/5">
          <Icon name="download" size={15} /> Download statement
        </button>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {payoutStats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-ink/10 bg-white p-5">
            <p className="text-sm text-ink/55">{s.label}</p>
            <p className="mt-2 text-[26px] font-bold leading-none">{s.value}</p>
            <p className="mt-2 text-xs text-ink/45">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Next payout banner */}
      <div className="relative mt-6 overflow-hidden rounded-2xl bg-[#161616] p-6 text-white">
        <div
          aria-hidden
          className="absolute -bottom-4 -right-4 h-24 w-24 overflow-hidden rounded-full opacity-90"
          style={{ background: "repeating-linear-gradient(45deg, var(--color-brand) 0 8px, transparent 8px 16px)" }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-brand"><Icon name="wallet" size={15} /> Next payout</p>
            <p className="mt-3 text-[30px] font-bold leading-none">{nextPayout.amount}</p>
            <p className="mt-2 text-sm text-white/65">{nextPayout.scheduled} · auto-paid at 9am WAT</p>
          </div>
          <Countdown seconds={nextPayout.seconds} className="font-mono text-[40px] font-bold tracking-tight tabular-nums text-white/85" />
        </div>
      </div>

      {/* Payout history */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="font-bold">Payout history</p>
          <button className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5">
            <Icon name="sort" size={14} /> Filter
          </button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                <th className="pb-3 font-bold">Reference</th>
                <th className="pb-3 font-bold">Date</th>
                <th className="pb-3 font-bold">Orders</th>
                <th className="pb-3 font-bold">Amount</th>
                <th className="pb-3 font-bold">Method</th>
                <th className="pb-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {payoutRows.map((r) => (
                <tr key={r.reference}>
                  <td className="py-3.5 font-bold">{r.reference}</td>
                  <td className="py-3.5 text-ink/60">{r.date}</td>
                  <td className="py-3.5 text-ink/60">{r.orders}</td>
                  <td className="py-3.5 font-bold">{r.amount}</td>
                  <td className="py-3.5 text-ink/60">{r.method}</td>
                  <td className="py-3.5">
                    <span className="rounded-full bg-green-600/12 px-2.5 py-1 text-xs font-bold text-green-700">{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout account */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
        <p className="font-bold">Payout account</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand"><Icon name="bank" size={20} /></span>
            <div>
              <p className="text-sm font-bold">{vendor.bank.name} · {vendor.bank.masked}</p>
              <p className="text-xs text-ink/50">{vendor.bank.accountName}</p>
            </div>
          </div>
          <a href="/profile" className="rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5">
            Update bank details
          </a>
        </div>
      </div>
    </>
  );
}
