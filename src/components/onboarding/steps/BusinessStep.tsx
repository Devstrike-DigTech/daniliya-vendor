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
  { text: "Verification" },
  { text: "Payouts" },
];

const types = ["Sole proprietor", "Registered company", "Cooperative"];
const cats = ["Home & Cleaning", "Laundry", "Kitchen", "Personal care", "Groceries"];
const cities = ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan"];

export default function BusinessStep() {
  const router = useRouter();
  const { profile, firstName } = useOnboarding();
  const [logo, setLogo] = useState<File | null>(null);

  return (
    <GatedShell name={firstName}>
      <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <VendorStepper current={1} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/join/verification");
          }}
        >
          <p className="text-lg font-bold">Tell us about your business</p>
          <p className="text-sm text-ink/55">This is what customers will see on your storefront.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Business name <span className="text-red-500">*</span></label>
              <input className={input} placeholder="Enter business name" required />
            </div>
            <div>
              <label className={label}>Business type <span className="text-red-500">*</span></label>
              <select className={input} defaultValue="" required>
                <option value="" disabled>Select</option>
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Primary category <span className="text-red-500">*</span></label>
              <select className={input} defaultValue="" required>
                <option value="" disabled>Select</option>
                {cats.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>City</label>
              <select className={input} defaultValue="">
                <option value="" disabled>Select a city</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className={label}>Business address <span className="text-red-500">*</span></label>
            <input className={input} placeholder="Enter your business address" required />
          </div>
          <div className="mt-4">
            <label className={label}>Website <span className="font-normal text-ink/40">(optional)</span></label>
            <input className={input} placeholder="https://" />
          </div>
          <div className="mt-4">
            <label className={label}>Upload logo</label>
            <FileDropzone onChange={setLogo} />
            {logo && <p className="mt-1.5 text-xs font-bold text-brand">{logo.name}</p>}
          </div>
          <div className="mt-4">
            <label className={label}>Short description</label>
            <textarea className={`${input} min-h-[90px] resize-y`} placeholder="What does your store sell?" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <button type="button" onClick={() => router.push("/join/role")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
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
