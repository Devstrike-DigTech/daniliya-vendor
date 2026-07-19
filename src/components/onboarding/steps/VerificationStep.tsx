"use client";

import Link from "next/link";
import { useState } from "react";
import FileUpload, { type UploadedFile } from "@/components/FileUpload";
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
  // The document uploads through the real /uploads endpoint, but there is
  // nowhere to *submit* it yet — see the caveat below the widget.
  const [docs, setDocs] = useState<UploadedFile[]>([]);

  return (
    <GatedShell name={firstName}>
      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <p className="text-lg font-bold">Verify your identity</p>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink/60">
              Can&apos;t be completed yet
            </span>
          </div>

          <p className="mt-2 text-sm text-ink/55">
            You can upload your ID document below. Note that verification as a
            whole can&apos;t be completed yet: it needs a verified payout account,
            and bank verification is offline while the name-enquiry provider is
            being connected. Your vendor application doesn&apos;t depend on this —
            it&apos;s reviewed on your business details alone.
          </p>

          <div className="mt-5">
            <p className="text-sm font-bold">Identity document</p>
            <p className="mt-1 text-xs text-ink/45">
              A government ID — NIN slip, driver&apos;s licence or voter&apos;s
              card. Image (JPEG, PNG, WebP) or PDF.
            </p>
            <div className="mt-3">
              <FileUpload
                purpose="kyc"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                value={docs}
                onChange={setDocs}
                hint="Image or PDF · up to 10MB"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-cream p-5 text-sm text-ink/65">
            <p className="font-bold text-ink">Why you can&apos;t finish here yet</p>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li>· A payout account we can verify with your bank — currently offline.</li>
              <li>· Your CAC / RC number if you trade as a registered company.</li>
            </ul>
            <p className="mt-3 text-xs">
              We&apos;ll get in touch when verification opens. It gates payouts,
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
