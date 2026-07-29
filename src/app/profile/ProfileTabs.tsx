"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import PasswordField from "@/components/PasswordField";
import {
  humanise,
  shortDate,
  takeRatePct,
  type BankAccount,
  type KycMe,
  type Me,
  type OnboardingStatus,
  type Overview,
} from "@/lib/vendor";
import type { Bank } from "@/components/onboarding/BankAccountFields";
import { changePassword, type PasswordState } from "./actions";
import KycModal from "./KycModal";

const TABS = ["Business & KYC", "Security"] as const;
const label = "mb-1.5 block text-sm font-bold";
const card = "rounded-2xl border border-ink/10 bg-white p-6";
const readOnly =
  "w-full rounded-xl border border-ink/15 bg-ink/[0.03] px-4 py-3 text-sm text-ink/70";

function Field({ label: l, value }: { label: string; value: string }) {
  return (
    <div>
      <label className={label}>{l}</label>
      {/* Read-only: the API has no profile-update endpoint, so an editable box
          here would be a lie. */}
      <p className={readOnly}>{value || "—"}</p>
    </div>
  );
}

export default function ProfileTabs({
  me,
  overview,
  status,
  kyc,
  banks,
  bankList,
}: {
  me: Me | null;
  overview: Overview | null;
  status: OnboardingStatus | null;
  kyc: KycMe | null;
  banks: BankAccount[];
  bankList: Bank[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Business & KYC");
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [kycModal, setKycModal] = useState<{ needsKyc: boolean } | null>(null);
  const [state, action, pending] = useActionState<PasswordState, FormData>(
    changePassword,
    null,
  );

  const signOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  const fullName = [me?.firstName, me?.lastName].filter(Boolean).join(" ");

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Profile &amp; KYC</h1>
      <p className="mt-1 text-sm text-ink/55">
        Your account as the platform holds it. These details are read-only here — the
        API has no vendor profile-update endpoint yet.
      </p>

      <div className="mt-6 flex gap-1 rounded-2xl bg-ink/5 p-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
              tab === t ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Business & KYC" && (
        <div className={`mt-6 ${card}`}>
          <p className="font-bold">Personal</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Full name" value={fullName} />
            <Field label="Email" value={me?.email ?? ""} />
            <Field label="Phone" value={me?.phone ?? ""} />
          </div>

          <p className="mt-6 font-bold">Business</p>
          {/* City, website and business address are gone — the API stores
              none of them for a vendor. */}
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Business name" value={overview?.businessName ?? ""} />
            <Field
              label="Platform commission"
              value={overview ? `${takeRatePct(overview.takeRateBps)}%` : ""}
            />
            <Field
              label="Vendor approval"
              value={overview?.isApproved ? "Approved" : "Awaiting admin approval"}
            />
            <Field
              label="Account status"
              value={status ? humanise(status.accountStatus) : ""}
            />
            <Field label="Role" value={me ? humanise(me.role) : ""} />
            <Field label="Member since" value={shortDate(me?.createdAt)} />
          </div>

          <p className="mt-6 font-bold">KYC</p>
          <div className="mt-4 rounded-xl border border-ink/10 p-4">
            <p className="text-sm">
              {kyc?.submitted
                ? `Submitted · ${humanise(kyc.status ?? "PENDING")}`
                : "Not submitted yet."}
            </p>
            {status?.kycReason && (
              <p className="mt-1 text-sm text-red-600">{status.kycReason}</p>
            )}
            {!kyc?.submitted && (
              <button
                onClick={() => setKycModal({ needsKyc: true })}
                className="mt-3 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Complete verification
              </button>
            )}
          </div>

          <p className="mt-6 font-bold">Bank account</p>
          {banks.length === 0 ? (
            <p className="mt-3 text-sm text-ink/55">No bank account on file.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {banks.map((b) => (
                <p key={b.id} className="text-sm">
                  <span className="font-bold">{b.bankName ?? b.bankCode}</span> · ****
                  {b.accountNumber.slice(-4)}
                  {b.accountName ? ` · ${b.accountName}` : ""}
                  {b.isDefault ? " · default" : ""}
                </p>
              ))}
            </div>
          )}
          <button
            onClick={() => setKycModal({ needsKyc: !kyc?.submitted })}
            className="mt-4 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            {banks.length > 0 ? "Add another account" : "Add bank account"}
          </button>
        </div>
      )}

      {kycModal && (
        <KycModal
          bankList={bankList}
          needsKyc={kycModal.needsKyc}
          onClose={() => setKycModal(null)}
        />
      )}

      {tab === "Security" && (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <form action={action} className={card}>
            <p className="font-bold">Change password</p>
            <div className="mt-4 space-y-4">
              <div>
                <label className={label}>Current password</label>
                <PasswordField name="currentPassword" placeholder="Current password" />
              </div>
              <div>
                <label className={label}>New password</label>
                <PasswordField name="newPassword" placeholder="At least 8 characters" />
              </div>
              <div>
                <label className={label}>Confirm new password</label>
                <PasswordField name="confirmPassword" placeholder="Repeat new password" />
              </div>
              {state && (
                <p
                  className={`text-sm font-bold ${state.ok ? "text-green-600" : "text-red-600"}`}
                >
                  {state.message}
                </p>
              )}
              <button
                disabled={pending}
                className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {pending ? "Saving…" : "Save password"}
              </button>
            </div>
          </form>

          {/* Two-factor, active sessions and "close my account" are gone —
              none of them has an endpoint. */}
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="font-bold text-red-600">Sign out</p>
            <p className="mt-1 text-sm text-red-600/80">
              Ends this session and clears your sign-in cookies on this device.
            </p>
            <button
              onClick={signOut}
              disabled={signingOut}
              className="mt-4 rounded-xl border border-red-300 px-5 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60"
            >
              {signingOut ? "Signing out…" : "Log out"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
