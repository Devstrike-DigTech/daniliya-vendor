"use client";

import Link from "next/link";
import { useActionState } from "react";
import Icon from "@/components/Icon";
import VendorStepper from "@/components/onboarding/VendorStepper";
import {
  GatedShell,
  OnboardingAside,
  WhatHappensNext,
  type Profile,
} from "@/components/onboarding/shells";
import { submitVendorApplication } from "@/app/join/actions";
import { IDLE } from "@/app/join/action-state";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";

const cats = [
  "Home & Cleaning",
  "Laundry",
  "Kitchen",
  "Personal care",
  "Groceries",
  "Beauty & Skincare",
  "Baby & Kids",
  "Other",
];

export default function BusinessStep({
  profile,
  firstName,
  reapplying,
  rejectedReason,
  nextSteps,
}: {
  profile: Profile;
  firstName: string;
  reapplying: boolean;
  rejectedReason: string | null;
  nextSteps: { text: string; done?: boolean }[];
}) {
  const [state, formAction, pending] = useActionState(
    submitVendorApplication,
    IDLE,
  );

  return (
    <GatedShell name={firstName}>
      <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <VendorStepper current={1} />
      </div>

      {reapplying && (
        <div className="mt-6 rounded-2xl bg-red-50 p-5">
          <p className="text-sm font-bold">
            Your last application was <span className="text-red-500">not approved</span>
          </p>
          {/* The reviewer's own words — never a substitute we invented. */}
          <p className="mt-1 text-sm text-ink/65">
            {rejectedReason?.trim()
              ? rejectedReason
              : "No reason was recorded by the reviewer. Update your details below and submit again."}
          </p>
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form
          action={formAction}
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
        >
          <p className="text-lg font-bold">Tell us about your business</p>
          <p className="text-sm text-ink/55">
            Every vendor application is read by a Daniliya reviewer before your
            storefront goes live.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="businessName">
                Business name <span className="text-red-500">*</span>
              </label>
              <input
                id="businessName"
                name="businessName"
                className={input}
                placeholder="Enter business name"
                required
              />
            </div>
            <div>
              <label className={label} htmlFor="productCategory">
                Primary category <span className="text-red-500">*</span>
              </label>
              <select
                id="productCategory"
                name="productCategory"
                className={input}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select
                </option>
                {cats.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Business type, address, city, website, logo and store description
              were on this form before it was wired up. The API's vendor
              application accepts ONLY these two fields, so collecting the rest
              would mean throwing the answers away — they are asked for later,
              once there is somewhere to put them. */}
          <p className="mt-4 rounded-xl bg-cream px-4 py-3 text-xs text-ink/60">
            That&apos;s everything we need to review you. Your storefront address,
            logo and description are set up after approval.
          </p>

          {state.error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
            >
              {state.error}
            </p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Link
              href="/join/role"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              <Icon name="arrow-left" size={16} /> Go Back
            </Link>
            <button
              disabled={pending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Submitting…" : "Submit application"}
              {!pending && <Icon name="arrow-right" size={16} />}
            </button>
          </div>
        </form>

        <OnboardingAside profile={profile}>
          <WhatHappensNext steps={nextSteps} />
        </OnboardingAside>
      </div>
    </GatedShell>
  );
}
