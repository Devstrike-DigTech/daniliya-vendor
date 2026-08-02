import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { apiFetchSafe } from "@/lib/api";
import {
  money,
  naira,
  takeRatePct,
  type BankAccount,
  type Overview,
  type Payouts,
} from "@/lib/vendor";
import Countdown from "./Countdown";
import DownloadStatement from "./DownloadStatement";
import PayoutsHistory from "./PayoutsHistory";

export const metadata: Metadata = { title: "Payouts" };

/** "Monday, 4 Aug · 09:00 WAT" — the real next-run instant, in Lagos time. */
function nextRunLabel(iso: string | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const day = d.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "short", timeZone: "Africa/Lagos" });
  const time = d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos" });
  return `${day} · ${time} WAT`;
}

const accentCard = "overflow-hidden rounded-2xl border border-ink/10 bg-white";

export default async function PayoutsPage() {
  const [payouts, overview, banks] = await Promise.all([
    apiFetchSafe<Payouts>("/me/payouts"),
    apiFetchSafe<Overview>("/vendor/overview"),
    apiFetchSafe<BankAccount[]>("/me/bank-accounts"),
  ]);

  const history = payouts?.history ?? [];
  const bank = (banks ?? []).find((b) => b.isDefault) ?? (banks ?? [])[0] ?? null;
  const nextAmount = money(payouts?.walletBalance ?? overview?.walletBalance);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Payouts</h1>
          <p className="mt-1 text-sm text-ink/55">Weekly settlements every Monday at 9am WAT.</p>
        </div>
        <DownloadStatement rows={history} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className={accentCard}>
          <div className="flex items-start justify-between p-6">
            <div>
              <p className="text-sm text-ink/55">Paid to date</p>
              <p className="mt-2 text-[28px] font-bold leading-none">{naira(money(payouts?.lifetimePaid))}</p>
              <p className="mt-2 text-xs text-ink/50">
                {payouts?.payoutsToDate ?? 0} payout{(payouts?.payoutsToDate ?? 0) === 1 ? "" : "s"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
              <Icon name="wallet" size={19} />
            </span>
          </div>
          <span aria-hidden className="block h-1 w-full bg-brand" />
        </div>

        <div className={accentCard}>
          <div className="flex items-start justify-between p-6">
            <div>
              <p className="text-sm text-ink/55">Commission (30d)</p>
              <p className="mt-2 text-[28px] font-bold leading-none">{naira(money(overview?.commission30d))}</p>
              <p className="mt-2 text-xs text-ink/50">{takeRatePct(overview?.takeRateBps)}% flat platform fee</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
              <Icon name="percent" size={19} />
            </span>
          </div>
          <span aria-hidden className="block h-1 w-full bg-brand" />
        </div>
      </div>

      {/* Next payout — the wallet balance is what the next weekly batch settles;
          the schedule comes from the API, so nothing here is invented. */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-coal p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-brand">
            <Icon name="wallet" size={16} /> Next payout
          </p>
          <p className="mt-2 text-4xl font-bold">{naira(nextAmount)}</p>
          <p className="mt-2 text-xs text-white/55">
            Minimum payout: {naira(money(payouts?.minPayout))} · Scheduled {nextRunLabel(payouts?.nextPayoutDate)}
          </p>
        </div>
        {payouts?.nextPayoutDate && (
          <div className="shrink-0 text-4xl font-bold tracking-tight text-white/90 sm:text-5xl">
            <Countdown target={payouts.nextPayoutDate} />
          </div>
        )}
      </div>

      <div className="mt-6">
        <PayoutsHistory rows={history} />
      </div>

      {/* Payout account — from GET /me/bank-accounts. */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
        <p className="font-bold">Payout account</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Icon name="bank" size={20} />
            </span>
            {bank ? (
              <div>
                <p className="text-sm font-bold">
                  {bank.bankName ?? bank.bankCode} · ****{bank.accountNumber.slice(-4)}
                </p>
                <p className="text-xs text-ink/50">{bank.accountName ?? ""}</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-bold">No payout account on file</p>
                <p className="text-xs text-ink/50">Add one from your profile so your settlements can be disbursed.</p>
              </div>
            )}
          </div>
          <Link href="/profile" className="rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5">
            {bank ? "Manage in profile" : "Add bank details"}
          </Link>
        </div>
      </div>
    </>
  );
}
