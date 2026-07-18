import type { Metadata } from "next";
import PayoutsStep from "@/components/onboarding/steps/PayoutsStep";
import { apiFetchSafe } from "@/lib/api";
import { firstNameOf, fullName } from "@/lib/onboarding";
import { requireJoinStep } from "../guard";

export const metadata: Metadata = { title: "Payout account" };

export type Bank = { name: string; code: string };
export type SavedAccount = {
  id: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  isDefault: boolean;
  verified: boolean;
};

/**
 * OPTIONAL, and deliberately NOT part of the application path.
 *
 * `POST /onboarding/vendor` accepts only businessName + productCategory, so
 * payout details cannot be a precondition for applying — they are stored
 * against the user separately via `POST /me/bank-accounts`.
 *
 * That endpoint currently answers 503 "Bank verification is not configured
 * correctly" on this deployment, because it resolves the account name through a
 * bank name-enquiry provider whose key is not set. The form below still calls
 * it for real and shows whatever the API says; it never invents an account name
 * and never reports a save that did not happen.
 *
 * Reachable to any vendor, at any step — it blocks nothing and unblocks nothing.
 */
export default async function Page() {
  const { me } = await requireJoinStep((s) => s.role === "VENDOR");

  const [banks, accounts] = await Promise.all([
    apiFetchSafe<Bank[]>("/banks"),
    apiFetchSafe<SavedAccount[]>("/me/bank-accounts"),
  ]);

  return (
    <PayoutsStep
      profile={{
        name: fullName(me),
        email: me?.email ?? "",
        phone: me?.phone ?? "",
      }}
      firstName={firstNameOf(me)}
      banks={banks ?? []}
      accounts={accounts ?? []}
      banksUnavailable={banks === null}
    />
  );
}
