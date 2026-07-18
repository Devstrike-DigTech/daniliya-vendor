import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type {
  BankAccount,
  KycMe,
  Me,
  OnboardingStatus,
  Overview,
} from "@/lib/vendor";
import ProfileTabs from "./ProfileTabs";

export const metadata: Metadata = { title: "Profile & KYC" };

export default async function ProfilePage() {
  const [me, overview, status, kyc, banks] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<Overview>("/vendor/overview"),
    apiFetchSafe<OnboardingStatus>("/onboarding/status"),
    apiFetchSafe<KycMe>("/kyc/me"),
    apiFetchSafe<BankAccount[]>("/me/bank-accounts"),
  ]);

  return (
    <ProfileTabs
      me={me}
      overview={overview}
      status={status}
      kyc={kyc}
      banks={banks ?? []}
    />
  );
}
