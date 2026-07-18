import { redirect } from "next/navigation";
import {
  getJoinStatusSafe,
  getMeSafe,
  joinPathForStatus,
  type JoinStatus,
  type Me,
} from "@/lib/onboarding";

/**
 * Every gated join screen calls this on each load. It re-reads the server's
 * authoritative status and redirects to the canonical screen unless `allow`
 * says the user genuinely belongs here — which is why you cannot reach
 * /join/review without the server saying your application is under review.
 */
export async function requireJoinStep(
  allow: (status: JoinStatus) => boolean,
): Promise<{ status: JoinStatus; me: Me | null }> {
  const [status, me] = await Promise.all([getJoinStatusSafe(), getMeSafe()]);

  // Proxy already gated on a session; a null status means the token was
  // rejected outright, so send them back to sign in.
  if (!status) redirect("/login");
  if (!allow(status)) redirect(joinPathForStatus(status));

  return { status, me };
}

/**
 * The "What happens next" rail. Deliberately free of any turnaround promise —
 * the API exposes no SLA and the business has not committed to one.
 *
 * Payout and identity details are NOT listed as steps: the API accepts neither
 * as part of a vendor application, and both are currently unfinishable
 * platform-wide (see /join/payouts and /join/verification).
 */
export function nextStepsFor(status: JoinStatus | null) {
  const applied = status?.role === "VENDOR";
  const decided = status?.step === "approved" || status?.step === "rejected";

  return [
    { text: "Tell us your business name and what you sell.", done: applied },
    {
      text: "A Daniliya reviewer goes through your application by hand.",
      done: decided,
    },
    {
      text: "Once you're approved, you can list products and take orders.",
      done: status?.step === "approved",
    },
  ];
}
