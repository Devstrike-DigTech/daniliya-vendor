// Sibling portal apps the vendor onboarding can redirect to.
export const portals = {
  affiliate: process.env.NEXT_PUBLIC_AFFILIATE_URL || "http://localhost:3001",
  influencer: process.env.NEXT_PUBLIC_INFLUENCER_URL || "http://localhost:3002",
} as const;
