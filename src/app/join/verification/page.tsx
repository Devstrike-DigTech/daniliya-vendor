import type { Metadata } from "next";
import VerificationStep from "@/components/onboarding/steps/VerificationStep";
import { firstNameOf, fullName } from "@/lib/onboarding";
import { requireJoinStep } from "../guard";

export const metadata: Metadata = { title: "Identity verification" };

/**
 * OPTIONAL. Document upload works (via the real POST /uploads endpoint), but
 * verification as a whole is still unfinishable platform-wide: the API's KYC
 * submission requires a saved bankAccountId, and bank accounts cannot be saved
 * while the name-enquiry provider is unconfigured (see /join/payouts).
 *
 * So the screen offers a genuine ID-document upload — which honestly surfaces
 * today's 503 until storage keys land — while stating plainly that verification
 * can't be completed yet. It is not a precondition for applying:
 * `POST /onboarding/vendor` accepts no identity data at all.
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
