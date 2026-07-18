"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import VendorStepper from "@/components/onboarding/VendorStepper";
import {
  Dots,
  OnboardingTopbar,
  type Profile,
} from "@/components/onboarding/shells";
import { LANDING_URL } from "@/lib/dashboard";

export default function ReviewStep({
  profile,
  firstName,
}: {
  profile: Profile;
  firstName: string;
}) {
  const goHome = () => {
    window.location.href = LANDING_URL;
  };

  const cards: [string, string, string][] = [
    ["mail", "Email", profile.email],
    ...(profile.phone
      ? ([["phone", "Phone", profile.phone]] as [string, string, string][])
      : []),
    ["play", "Next Step", "A reviewer decides"],
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-paper">
      <OnboardingTopbar name={firstName} onExit={goHome} />
      <Dots className="-right-10 top-20" />
      <Dots className="-left-10 bottom-10" />
      <div className="mx-auto max-w-[680px] px-4 py-16 sm:px-6">
        <div className="mb-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
          <VendorStepper current={2} />
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream text-brand">
            <Icon name="clock" size={28} />
          </span>
          <span className="mt-4 inline-block rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white">
            Under Review
          </span>
          <h1 className="mt-4 text-2xl font-bold">
            Your vendor application is with our team
          </h1>
          {/* No turnaround time is promised — the API exposes no SLA and the
              business has not committed to one. */}
          <p className="mx-auto mt-2 max-w-md text-sm text-ink/55">
            Thanks, {firstName}. A Daniliya reviewer reads every application by
            hand. We&apos;ll email you as soon as a decision is made — there is
            nothing else for you to do right now.
          </p>
          <div
            className={`mt-6 grid gap-4 ${cards.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
          >
            {cards.map(([icon, l, v]) => (
              <div key={l} className="rounded-2xl border border-ink/10 p-4 text-left">
                <Icon name={icon} size={18} className="text-brand" />
                <p className="mt-2 text-sm font-bold">{l}</p>
                <p className="truncate text-xs text-ink/50">{v}</p>
              </div>
            ))}
          </div>
          {/* Re-reads /onboarding/status server-side and moves the user on the
              moment the decision lands. */}
          <Link
            href="/join"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            Check for a decision <Icon name="arrow-right" size={16} />
          </Link>
          <button
            onClick={goHome}
            className="mt-3 w-full rounded-xl border border-ink/15 py-3.5 text-sm font-bold transition-colors hover:bg-ink/5"
          >
            Go back home
          </button>
        </div>

        {/* Optional, not gates. Both are listed plainly as "when we can" rather
            than as outstanding tasks the applicant is holding up. */}
        <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-sm font-bold">While you wait</p>
          <p className="mt-1 text-sm text-ink/55">
            Neither of these is needed for your application, and neither affects
            the decision.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link
              href="/join/payouts"
              className="flex items-center justify-between rounded-xl border border-ink/10 px-4 py-3 text-sm font-bold transition-colors hover:bg-ink/5"
            >
              Payout account <Icon name="arrow-right" size={16} />
            </Link>
            <Link
              href="/join/verification"
              className="flex items-center justify-between rounded-xl border border-ink/10 px-4 py-3 text-sm font-bold transition-colors hover:bg-ink/5"
            >
              Identity verification <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
