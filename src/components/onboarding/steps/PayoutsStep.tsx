"use client";

import Link from "next/link";
import { useActionState } from "react";
import Icon from "@/components/Icon";
import BankAccountFields from "@/components/onboarding/BankAccountFields";
import {
  GatedShell,
  OnboardingAside,
  type Profile,
} from "@/components/onboarding/shells";
import { addBankAccount } from "@/app/join/actions";
import { IDLE } from "@/app/join/action-state";
import type { Bank, SavedAccount } from "@/app/join/payouts/page";

export default function PayoutsStep({
  profile,
  firstName,
  banks,
  accounts,
  banksUnavailable,
}: {
  profile: Profile;
  firstName: string;
  /** The real list from GET /banks — around 250 entries, with sort codes. */
  banks: Bank[];
  accounts: SavedAccount[];
  banksUnavailable: boolean;
}) {
  const [state, formAction, pending] = useActionState(addBankAccount, IDLE);

  // GET /banks ships a handful of duplicate sort codes (Zenith Bank twice,
  // BANKIT under two names, …). Two <option>s with the same key is a React
  // error, and a duplicate row is meaningless to the user, so the first entry
  // for each code wins.
  const uniqueBanks = Array.from(
    new Map(banks.map((b) => [b.code, b])).values(),
  );

  return (
    <GatedShell name={firstName}>
      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <p className="text-lg font-bold">Where do we send your money?</p>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink/60">
              Optional
            </span>
          </div>
          {/* Stated plainly: this is not a gate on the application. */}
          <p className="mt-1 text-sm text-ink/55">
            You don&apos;t need this to apply, and it has no effect on the review
            of your application. Add it whenever you like — before your first
            payout is due.
          </p>

          {accounts.length > 0 && (
            <div className="mt-5 space-y-3">
              {accounts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-ink/10 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold">{a.accountName}</p>
                    <p className="text-xs text-ink/50">
                      {a.bankName} · {a.accountNumber}
                    </p>
                  </div>
                  {a.isDefault && (
                    <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
                      Default
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <form action={formAction} className="mt-5">
            <BankAccountFields banks={uniqueBanks} banksError={banksUnavailable} />

            {state.error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
              >
                {state.error}
              </p>
            )}
            {state.notice && (
              <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                {state.notice}
              </p>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Link
                href="/join"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                <Icon name="arrow-left" size={16} /> Skip for now
              </Link>
              <button
                disabled={pending || banksUnavailable}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? "Saving…" : "Save account"}
              </button>
            </div>
          </form>
        </div>

        <OnboardingAside profile={profile}>
          <div className="rounded-2xl bg-cream p-5">
            <p className="flex items-center gap-2 text-sm font-bold">
              <Icon name="alert" size={14} className="text-brand" />
              Heads up
            </p>
            {/* The known 503 is disclosed up front instead of letting the user
                discover it by hitting Save. */}
            <p className="mt-2 text-xs text-ink/65">
              Bank account verification is not switched on for this environment
              yet, so saving an account may be refused. If it is, the message
              from our servers is shown exactly as-is — nothing is stored.
            </p>
          </div>
        </OnboardingAside>
      </div>
    </GatedShell>
  );
}
