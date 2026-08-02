"use client";

import { useActionState } from "react";
import Icon from "@/components/Icon";
import { shortDate, type VendorReview } from "@/lib/vendor";
import { respondToReview, type RespondState } from "./actions";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={15} className={i < n ? "text-brand" : "text-ink/20"} />
      ))}
    </span>
  );
}

export default function ReviewCard({ review }: { review: VendorReview }) {
  const [state, action, pending] = useActionState<RespondState, FormData>(
    respondToReview.bind(null, review.id),
    null,
  );
  const answered = Boolean(review.responseBody);

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink/5">
          {review.product?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={review.product.image} alt={review.product.title} className="h-full w-full object-cover" />
          ) : (
            <Icon name="package" size={16} className="text-ink/30" />
          )}
        </span>
        <p className="text-sm font-bold">{review.product?.title ?? "Product"}</p>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-lg font-bold">{review.rating.toFixed(1)}</span>
        <Stars n={review.rating} />
      </div>
      {review.body && (
        <p className="mt-3 text-sm leading-relaxed text-ink/70">&ldquo;{review.body}&rdquo;</p>
      )}
      <p className="mt-3 flex items-center justify-between text-xs">
        <span className="font-bold text-ink/60">{review.authorName ?? "Anonymous"}</span>
        <span className="text-ink/40">{shortDate(review.createdAt)}</span>
      </p>

      {answered ? (
        <div className="mt-4 rounded-xl bg-ink/[0.04] p-4">
          <p className="text-xs font-bold text-ink/50">
            Your reply · {shortDate(review.responseAt)}
          </p>
          <p className="mt-1.5 text-sm text-ink/70">{review.responseBody}</p>
        </div>
      ) : (
        <form action={action} className="mt-4">
          <textarea
            name="body"
            required
            maxLength={1000}
            placeholder="Reply to this shopper…"
            className="min-h-[80px] w-full resize-y rounded-xl border border-ink/15 px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              disabled={pending}
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {pending ? "Posting…" : "Post reply"}
            </button>
            <span className="text-xs text-ink/45">One reply per review.</span>
          </div>
          {state && !state.ok && (
            <p className="mt-2 text-xs font-bold text-red-600">{state.message}</p>
          )}
        </form>
      )}
    </div>
  );
}
