import type { Metadata } from "next";
import VerificationStep from "@/components/onboarding/steps/VerificationStep";

export const metadata: Metadata = { title: "Verification" };

export default function Page() {
  return <VerificationStep />;
}
