"use client";

import Icon from "@/components/Icon";
import { shortDate, type VendorReview } from "@/lib/vendor";

/** Exports the review list as a CSV — a real client-side download. */
export default function ReviewsDownload({ reviews }: { reviews: VendorReview[] }) {
  const download = () => {
    const header = ["Product", "Rating", "Reviewer", "Comment", "Date", "Replied"];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = reviews.map((r) =>
      [
        esc(r.product?.title ?? ""),
        r.rating,
        esc(r.authorName ?? ""),
        esc(r.body ?? ""),
        shortDate(r.createdAt),
        r.responseBody ? "yes" : "no",
      ].join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reviews.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={download}
      disabled={reviews.length === 0}
      className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-3 text-sm font-bold text-ink/70 transition-colors hover:bg-ink/5 disabled:opacity-50"
    >
      <Icon name="download" size={17} /> Download statement
    </button>
  );
}
