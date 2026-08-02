"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import PasswordField from "@/components/PasswordField";
import {
  humanise,
  type BankAccount,
  type KycMe,
  type Me,
  type OnboardingStatus,
  type Overview,
} from "@/lib/vendor";
import type { Bank } from "@/components/onboarding/BankAccountFields";
import {
  changePassword,
  updateProfile,
  type PasswordState,
  type ProfileState,
} from "./actions";
import KycModal from "./KycModal";

const TABS = ["Personal & KYC", "Security", "Notifications"] as const;
const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
const readOnly = "w-full rounded-xl border border-ink/15 bg-ink/[0.03] px-4 py-3 text-sm text-ink/60";
const card = "rounded-2xl border border-ink/10 bg-white p-6";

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
  const [tab, setTab] = useState<(typeof TABS)[number]>("Personal & KYC");
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [kycModal, setKycModal] = useState<{ needsKyc: boolean } | null>(null);
  const [profile, profileAction, savingProfile] = useActionState<ProfileState, FormData>(updateProfile, null);
  const [pw, pwAction, savingPw] = useActionState<PasswordState, FormData>(changePassword, null);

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
        Keep your details up to date so payouts and verification go smoothly.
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

      {tab === "Personal & KYC" && (
        <form action={profileAction} className="mt-6 space-y-6">
          <div className={card}>
            <p className="font-bold">Basic details</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Full name</label>
                <input name="fullName" defaultValue={fullName} placeholder="Your name" className={input} required />
              </div>
              <div>
                <label className={label}>Email</label>
                {/* Read-only: email is the login identity — changing it needs re-verification. */}
                <p className={readOnly}>{me?.email ?? "—"}</p>
              </div>
              <div>
                <label className={label}>Phone</label>
                <input name="phone" defaultValue={me?.phone ?? ""} placeholder="+234…" className={input} />
              </div>
            </div>
          </div>

          <div className={card}>
            <p className="font-bold">Business</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Business name</label>
                <input name="businessName" defaultValue={overview?.businessName ?? ""} placeholder="Your store name" className={input} />
              </div>
              <div>
                <label className={label}>Category</label>
                <input name="productCategory" defaultValue={overview?.productCategory ?? ""} placeholder="e.g. Cleaning supplies" className={input} />
              </div>
              <div>
                <label className={label}>City</label>
                <input name="city" defaultValue={overview?.city ?? ""} placeholder="Lagos" className={input} />
              </div>
              <div>
                <label className={label}>Website</label>
                <input name="website" defaultValue={overview?.website ?? ""} placeholder="www.yourstore.com" className={input} />
              </div>
              <div className="sm:col-span-2">
                <label className={label}>Address</label>
                <input name="address" defaultValue={overview?.address ?? ""} placeholder="Street, area" className={input} />
              </div>
            </div>
            <p className="mt-3 text-xs text-ink/45">
              Platform commission {overview ? `${overview.takeRateBps / 100}%` : "—"} ·{" "}
              {overview?.isApproved ? "Vendor approved" : "Awaiting admin approval"}
            </p>
          </div>

          <div className={card}>
            <div className="flex items-center justify-between">
              <p className="font-bold">Verification &amp; bank account</p>
              <span className="rounded-full bg-ink/8 px-3 py-1 text-xs font-bold text-ink/60">
                {kyc?.submitted ? humanise(kyc.status ?? "PENDING") : "Not verified"}
              </span>
            </div>
            {status?.kycReason && <p className="mt-2 text-sm text-red-600">{status.kycReason}</p>}
            {banks.length === 0 ? (
              <p className="mt-3 text-sm text-ink/55">No bank account on file — settlements need one.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {banks.map((b) => (
                  <p key={b.id} className="flex items-center gap-2 text-sm">
                    <Icon name="bank" size={15} className="text-brand" />
                    <span className="font-bold">{b.bankName ?? b.bankCode}</span> · ****{b.accountNumber.slice(-4)}
                    {b.accountName ? ` · ${b.accountName}` : ""}
                    {b.isDefault ? " · default" : ""}
                  </p>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setKycModal({ needsKyc: !kyc?.submitted })}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5"
            >
              <Icon name="plus" size={15} />
              {kyc?.submitted ? (banks.length > 0 ? "Add another account" : "Add bank account") : "Complete verification"}
            </button>
          </div>

          {profile && (
            <p className={`rounded-xl px-4 py-3 text-sm font-bold ${profile.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
              {profile.message}
            </p>
          )}
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-xl bg-brand px-8 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {savingProfile ? "Saving…" : "Save details"}
          </button>
        </form>
      )}

      {kycModal && (
        <KycModal bankList={bankList} needsKyc={kycModal.needsKyc} onClose={() => setKycModal(null)} />
      )}

      {tab === "Security" && (
        <div className="mt-6 space-y-6">
          <div className={card}>
            <p className="flex items-center gap-2 font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/12 text-brand"><Icon name="lock" size={16} /></span>
              Password
            </p>
            <form action={pwAction} className="mt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label}>Current password</label>
                  <PasswordField name="currentPassword" placeholder="Enter your current password" />
                </div>
                <div>
                  <label className={label}>New password</label>
                  <PasswordField name="newPassword" placeholder="Create a new strong password" />
                </div>
                <div>
                  <label className={label}>Confirm password</label>
                  <PasswordField name="confirmPassword" placeholder="Repeat the new password" />
                </div>
              </div>
              {pw && <p className={`mt-3 text-sm font-bold ${pw.ok ? "text-green-600" : "text-red-600"}`}>{pw.message}</p>}
              <button disabled={savingPw} className="mt-4 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
                {savingPw ? "Saving…" : "Save password"}
              </button>
            </form>
          </div>

          <div className={`${card} flex flex-wrap items-center justify-between gap-4`}>
            <div>
              <p className="font-bold">Two-factor authentication</p>
              <p className="mt-0.5 text-sm text-ink/55">Add an extra layer via SMS or authenticator.</p>
            </div>
            <button disabled className="cursor-not-allowed rounded-xl border border-ink/15 px-6 py-2.5 text-sm font-bold text-ink/40" title="Not available yet">
              Coming soon
            </button>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="font-bold text-red-600">Danger zone</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink/80">Sign out</p>
                <p className="text-xs text-ink/55">Ends this session on this device.</p>
              </div>
              <button
                onClick={signOut}
                disabled={signingOut}
                className="rounded-xl border border-red-300 px-6 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60"
              >
                {signingOut ? "Signing out…" : "Log out"}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-red-200 pt-4">
              <div>
                <p className="text-sm font-bold text-ink/80">Close my account</p>
                <p className="text-xs text-ink/55">Contact support to close a vendor account.</p>
              </div>
              <button disabled className="cursor-not-allowed rounded-xl border border-red-200 px-6 py-2.5 text-sm font-bold text-red-300" title="Contact support">
                Coming soon
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "Notifications" && (
        <div className={`mt-6 ${card}`}>
          <p className="font-bold">Email notifications</p>
          <p className="mt-1 text-sm text-ink/55">
            Sent to <span className="font-bold text-ink/70">{me?.email ?? "your email"}</span>.
          </p>
          <ul className="mt-4 space-y-3 text-sm text-ink/70">
            {[
              "A new order comes in for one of your products",
              "An order you fulfilled is delivered",
              "A weekly payout is settled to your account",
              "A shopper leaves a review on your product",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Icon name="check" size={16} className="text-brand" /> {t}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink/45">
            Per-notification preferences aren&apos;t configurable yet — these transactional emails are always on.
          </p>
        </div>
      )}
    </>
  );
}
