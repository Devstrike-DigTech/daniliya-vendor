"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import FileDropzone from "@/components/FileDropzone";
import VendorStepper from "@/components/onboarding/VendorStepper";
import { GatedShell, OnboardingAside, WhatHappensNext } from "@/components/onboarding/shells";
import { useOnboarding } from "@/components/onboarding/OnboardingContext";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";

const NEXT = [
  { text: "Business information", done: true },
  { text: "Verification", done: true },
  { text: "Payouts" },
];

const idTypes = ["NIN slip", "Driver's licence", "International passport", "Voter's card"];

export default function VerificationStep() {
  const router = useRouter();
  const { profile, firstName } = useOnboarding();
  const [proof, setProof] = useState<File | null>(null);

  return (
    <GatedShell name={firstName}>
      <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <VendorStepper current={2} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/join/payouts");
          }}
        >
          <p className="text-lg font-bold">Verify your identity</p>
          <p className="text-sm text-ink/55">Required by regulators. Reviewed immediately.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Owner ID type <span className="text-red-500">*</span></label>
              <select className={input} defaultValue="" required>
                <option value="" disabled>Select ID type</option>
                {idTypes.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>RC / CAC number</label>
              <input className={input} placeholder="e.g. RC 1234567" />
            </div>
          </div>
          <div className="mt-4">
            <label className={label}>Proof of ownership <span className="text-red-500">*</span></label>
            <FileDropzone onChange={setProof} />
            {proof && <p className="mt-1.5 text-xs font-bold text-brand">{proof.name}</p>}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <button type="button" onClick={() => router.push("/join/business")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
              <Icon name="arrow-left" size={16} /> Go Back
            </button>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
              Proceed <Icon name="arrow-right" size={16} />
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
