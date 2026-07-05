import type { Metadata } from "next";
import PayoutsStep from "@/components/onboarding/steps/PayoutsStep";

export const metadata: Metadata = { title: "Payouts" };

export default function Page() {
  return <PayoutsStep />;
}
