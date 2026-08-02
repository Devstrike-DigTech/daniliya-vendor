"use client";

import Icon from "@/components/Icon";
import { money, shortDate } from "@/lib/vendor";
import type { PayoutRow } from "./PayoutsHistory";

/** Exports the payout history as a CSV statement — a real client-side download. */
export default function DownloadStatement({ rows }: { rows: PayoutRow[] }) {
  const download = () => {
    const header = ["Ref", "Date", "Amount", "Method", "Status"];
    const lines = rows.map((r) =>
      [r.batch, shortDate(r.scheduledDate), money(r.amount), "Bank transfer", r.status].join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payout-statement.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={download}
      disabled={rows.length === 0}
      className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-3 text-sm font-bold text-ink/70 transition-colors hover:bg-ink/5 disabled:opacity-50"
    >
      <Icon name="download" size={17} /> Download statement
    </button>
  );
}
