import type { Metadata } from "next";
import BusinessStep from "@/components/onboarding/steps/BusinessStep";

export const metadata: Metadata = { title: "Business" };

export default function Page() {
  return <BusinessStep />;
}
