"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import VendorStepper from "@/components/onboarding/VendorStepper";
import { GatedShell, OnboardingAside, WhatHappensNext } from "@/components/onboarding/shells";
import { useOnboarding } from "@/components/onboarding/OnboardingContext";
import { nigerianBanks } from "@/lib/data";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";

const NEXT = [
  { text: "Business information", done: true },
  { text: "Verification", done: true },
  { text: "Payouts", done: true },
];

export default function PayoutsStep() {
  const router = useRouter();
  const { profile, firstName } = useOnboarding();
  const [bank, setBank] = useState("");
  const [account, setAccount] = useState("");
  const [agree, setAgree] = useState(false);

  const accountName = bank && account.length === 10 ? "SPARKLE HOME LTD" : "";

  return (
    <GatedShell name={firstName}>
      <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <VendorStepper current={3} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (agree) router.push("/join/review");
          }}
        >
          <p className="text-lg font-bold">Where do we send your money?</p>
          <p className="text-sm text-ink/55">Payouts land here every Monday, net of the 10% platform fee.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Bank <span className="text-red-500">*</span></label>
              <select value={bank} onChange={(e) => setBank(e.target.value)} className={input} required>
                <option value="" disabled>Select your bank</option>
                {nigerianBanks.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Account number <span className="text-red-500">*</span></label>
              <input
                value={account}
                onChange={(e) => setAccount(e.target.value.replace(/\D/g, "").slice(0, 10))}
                inputMode="numeric"
                placeholder="10-digit account number"
                className={input}
                required
              />
            </div>
          </div>
          <div className="mt-4">
            <label className={label}>Account name</label>
            <input value={accountName} readOnly placeholder="Your account name will display here" className={`${input} bg-ink/[0.03] text-ink/70`} />
          </div>

          <label className="mt-5 flex items-start gap-3 rounded-xl bg-cream p-4 text-sm text-ink/70">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required className="mt-0.5 h-4 w-4 accent-brand" />
            I agree to the Vendor Terms, the 10% platform commission, Daniliya&apos;s quality standards, and the Monday payout schedule.
          </label>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <button type="button" onClick={() => router.push("/join/verification")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
              <Icon name="arrow-left" size={16} /> Go Back
            </button>
            <button
              disabled={!agree}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/40"
            >
              Submit <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </form>

        <OnboardingAside profile={profile}>
          <WhatHappensNext steps={NEXT} />
        </OnboardingAside>
      </div>
    </GatedShell>
  );
}
