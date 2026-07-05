import type { Metadata } from "next";
import Image from "next/image";
import Icon from "@/components/Icon";
import { vendor, reviews, ratingDistribution, products } from "@/lib/dashboard";

export const metadata: Metadata = { title: "Reviews" };

const imageFor = (name: string) => products.find((p) => p.name === name)?.image ?? "/images/products/the-daniliya-method.jpg";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={15} className={i < n ? "text-brand" : "text-ink/20"} />
      ))}
    </span>
  );
}

export default function ReviewsPage() {
  const maxCount = Math.max(...ratingDistribution.map((d) => d.count));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Reviews</h1>
          <p className="mt-1 text-sm text-ink/55">Reply to shoppers and keep your rating high.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-5 py-3 text-sm font-bold transition-colors hover:bg-ink/5">
          <Icon name="download" size={15} /> Download statement
        </button>
      </div>

      {/* Rating + distribution */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-sm text-ink/55">Store rating</p>
          <p className="mt-3 flex items-center gap-3 text-[34px] font-bold leading-none">
            {vendor.storeRating} <Stars n={5} />
          </p>
          <p className="mt-4 text-sm text-ink/50">{reviews.length} recent reviews</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <p className="font-bold">Distribution</p>
          <div className="mt-4 space-y-2.5">
            {ratingDistribution.map((d) => (
              <div key={d.stars} className="flex items-center gap-3">
                <span className="w-8 shrink-0 text-sm font-bold text-ink/60">{d.stars}★</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/8">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review cards */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {reviews.map((r) => (
          <div key={r.reviewer + r.date} className="rounded-2xl border border-ink/10 bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                <Image src={imageFor(r.product)} alt="" fill sizes="40px" className="object-cover" />
              </span>
              <p className="text-sm font-bold">{r.product}</p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-lg font-bold">{r.rating.toFixed(1)}</span>
              <Stars n={r.rating} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">&ldquo;{r.quote}&rdquo;</p>
            <p className="mt-3 flex items-center justify-between text-xs">
              <span className="font-bold text-ink/60">{r.reviewer}</span>
              <span className="text-ink/40">{r.date}</span>
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
