import type { Metadata } from "next";
import VerificationStep from "@/components/onboarding/steps/VerificationStep";
import { firstNameOf, fullName } from "@/lib/onboarding";
import { requireJoinStep } from "../guard";

export const metadata: Metadata = { title: "Identity verification" };

/**
 * OPTIONAL, and currently NOT something the portal can actually do.
 *
 * Identity verification is unfinishable platform-wide: the API's KYC submission
 * requires a saved bankAccountId, and bank accounts cannot be saved while the
 * name-enquiry provider is unconfigured (see /join/payouts). There is also no
 * file-upload endpoint anywhere in the API, so documents have nowhere to go.
 *
 * Rather than present a dropzone that reports success for a file nothing
 * received, this screen states the position plainly and collects nothing. It is
 * not a precondition for applying — `POST /onboarding/vendor` accepts no
 * identity data at all.
 */
export default async function Page() {
  const { status, me } = await requireJoinStep((s) => s.role === "VENDOR");

  return (
    <VerificationStep
      profile={{
        name: fullName(me),
        email: me?.email ?? "",
        phone: me?.phone ?? "",
      }}
      firstName={firstNameOf(me)}
      kycStatus={status.kycStatus}
      kycReason={status.kycReason}
    />
  );
}
