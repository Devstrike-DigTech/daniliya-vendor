"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import {
  GatedShell,
  OnboardingAside,
  type Profile,
} from "@/components/onboarding/shells";

export default function VerificationStep({
  profile,
  firstName,
  kycStatus,
  kycReason,
}: {
  profile: Profile;
  firstName: string;
  kycStatus: "PENDING" | "APPROVED" | "REJECTED" | null;
  kycReason: string | null;
}) {
  return (
    <GatedShell name={firstName}>
      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <p className="text-lg font-bold">Verify your identity</p>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink/60">
              Not available yet
            </span>
          </div>

          {/* No form, no dropzone. There is no file-upload endpoint in the API,
              and KYC submission requires a saved bank account, which cannot be
              saved while name-enquiry is unconfigured. A form here would be a
              form that discards whatever it is given. */}
          <p className="mt-2 text-sm text-ink/55">
            Identity checks aren&apos;t open on Daniliya yet, so there is nothing
            for you to upload on this page and we are not collecting documents.
            Your vendor application does not need them — it is reviewed on your
            business details alone.
          </p>

          <div className="mt-5 rounded-xl bg-cream p-5 text-sm text-ink/65">
            <p className="font-bold text-ink">What this will involve later</p>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li>· A government ID for the business owner.</li>
              <li>· Your CAC / RC number if you trade as a registered company.</li>
              <li>· A payout account we can verify with your bank.</li>
            </ul>
            <p className="mt-3 text-xs">
              We&apos;ll get in touch when it opens. Verification gates payouts,
              not selling.
            </p>
          </div>

          {kycStatus && (
            <div className="mt-5 rounded-xl border border-ink/10 p-5">
              <p className="text-sm font-bold">
                Your verification status:{" "}
                <span className="text-brand">{kycStatus}</span>
              </p>
              {kycReason && (
                <p className="mt-1 text-sm text-ink/60">{kycReason}</p>
              )}
            </div>
          )}

          <Link
            href="/join"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            Back to my application <Icon name="arrow-right" size={16} />
          </Link>
        </div>

        <OnboardingAside profile={profile} />
      </div>
    </GatedShell>
  );
}
