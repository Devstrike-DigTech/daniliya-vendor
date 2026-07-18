import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { apiFetchSafe } from "@/lib/api";
import {
  humanise,
  money,
  naira,
  shortDate,
  takeRatePct,
  type BankAccount,
  type Overview,
  type Payouts,
} from "@/lib/vendor";

export const metadata: Metadata = { title: "Payouts" };

const statusStyle = (s: string) =>
  s === "PAID"
    ? "bg-green-600/12 text-green-700"
    : s === "FAILED"
      ? "bg-red-500/12 text-red-600"
      : "bg-amber-500/15 text-amber-700";

export default async function PayoutsPage() {
  const [payouts, overview, banks] = await Promise.all([
    apiFetchSafe<Payouts>("/me/payouts"),
    apiFetchSafe<Overview>("/vendor/overview"),
    apiFetchSafe<BankAccount[]>("/me/bank-accounts"),
  ]);

  const history = payouts?.history ?? [];
  const bank = (banks ?? []).find((b) => b.isDefault) ?? (banks ?? [])[0] ?? null;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Payouts</h1>
          <p className="mt-1 text-sm text-ink/55">
            Your disbursements, net of the {takeRatePct(overview?.takeRateBps)}% platform
            fee.
          </p>
        </div>
        {/* "Download statement" is gone — there is no statement endpoint. */}
      </div>

      {/* The countdown-to-next-payout banner is gone: the API exposes no payout
          schedule, only a wallet balance and a history of batches. */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/55">Wallet balance</p>
          <p className="mt-2 text-[26px] font-bold leading-none">
            {naira(money(payouts?.walletBalance ?? overview?.walletBalance))}
          </p>
          <p className="mt-2 text-xs text-ink/45">Available to be paid out</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/55">Pending earnings</p>
          <p className="mt-2 text-[26px] font-bold leading-none">
            {naira(money(overview?.earnings.pending))}
          </p>
          <p className="mt-2 text-xs text-ink/45">
            Earned on orders, not yet disbursed
          </p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <p className="text-sm text-ink/55">Disbursed to date</p>
          <p className="mt-2 text-[26px] font-bold leading-none">
            {naira(money(overview?.earnings.disbursed))}
          </p>
          <p className="mt-2 text-xs text-ink/45">
            {history.length} payout{history.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <p className="font-bold">Payout history</p>
        {history.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">
            No payouts yet. Once the platform runs a disbursement batch that includes
            your earnings it will be listed here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            {/* Orders-per-batch and the destination bank are not in the payout
                payload, so those columns are gone. */}
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Batch</th>
                  <th className="pb-3 font-bold">Scheduled</th>
                  <th className="pb-3 font-bold">Amount</th>
                  <th className="pb-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {history.map((r) => (
                  <tr key={r.batch}>
                    <td className="py-3.5 font-bold">{r.batch}</td>
                    <td className="py-3.5 text-ink/60">{shortDate(r.scheduledDate)}</td>
                    <td className="py-3.5 font-bold">{naira(money(r.amount))}</td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(r.status)}`}
                      >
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

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
        <p className="font-bold">Payout account</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Icon name="bank" size={20} />
            </span>
            {/* The hardcoded "Access Bank ****7890" is gone — this reflects
                GET /me/bank-accounts. Adding one is currently impossible
                platform-wide: POST /me/bank-accounts returns 503 because no
                bank name-enquiry provider is configured. */}
            {bank ? (
              <div>
                <p className="text-sm font-bold">
                  {bank.bankName ?? bank.bankCode} · ****
                  {bank.accountNumber.slice(-4)}
                </p>
                <p className="text-xs text-ink/50">{bank.accountName ?? ""}</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-bold">No payout account on file</p>
                <p className="text-xs text-ink/50">
                  Adding a bank account is unavailable right now — the platform&apos;s
                  bank verification provider isn&apos;t configured yet.
                </p>
              </div>
            )}
          </div>
          <Link
            href="/profile"
            className="rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5"
          >
            View profile
          </Link>
        </div>
      </div>
    </>
  );
}
