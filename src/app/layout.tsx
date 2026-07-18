import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import DashboardShell from "@/components/DashboardShell";
import { apiFetchSafe } from "@/lib/api";
import type { Me, Overview } from "@/lib/vendor";
import "./globals.css";

// Fallback until the real Product Sans files are dropped in public/fonts/.
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-fallback",
});

export const metadata: Metadata = {
  title: {
    default: "Vendor Dashboard",
    template: "%s | Daniliya Vendor",
  },
  description:
    "List products, fulfil orders and track your payouts on the Daniliya vendor platform.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Both null on the auth / join pages (no session, or no vendor profile yet).
  // The shell renders those bare anyway.
  const [me, overview] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<Overview>("/vendor/overview"),
  ]);

  return (
    <html lang="en" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <DashboardShell user={me} businessName={overview?.businessName ?? null}>
          {children}
        </DashboardShell>
      </body>
    </html>
  );
}
