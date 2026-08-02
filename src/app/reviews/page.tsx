import type { Metadata } from "next";
import Icon from "@/components/Icon";
import { apiFetchSafe } from "@/lib/api";
import type { Overview, VendorReview } from "@/lib/vendor";
import ReviewCard from "./ReviewCard";
import ReviewsDownload from "./ReviewsDownload";

export const metadata: Metadata = { title: "Reviews" };

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={15} className={i < n ? "text-brand" : "text-ink/20"} />
      ))}
    </span>
  );
}

export default async function ReviewsPage() {
  const [reviews, overview] = await Promise.all([
    apiFetchSafe<VendorReview[]>("/vendor/reviews"),
    apiFetchSafe<Overview>("/vendor/overview"),
  ]);

  const list = reviews ?? [];
  const average = overview?.rating.average;

  // Distribution is computed from the reviews the API returns — there is no
  // ratings-histogram endpoint, so it is only ever as complete as this list.
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: list.filter((r) => Math.round(r.rating) === stars).length,
  }));
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Reviews</h1>
          <p className="mt-1 text-sm text-ink/55">
            Reply to shoppers and keep your rating high.
          </p>
        </div>
        <ReviewsDownload reviews={list} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-sm text-ink/55">Store rating</p>
          {average == null ? (
            <>
              <p className="mt-3 text-[22px] font-bold leading-tight">Not rated yet</p>
              <p className="mt-4 text-sm text-ink/50">
                Your rating appears once a shopper reviews one of your products.
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 flex items-center gap-3 text-[34px] font-bold leading-none">
                {Number(average).toFixed(1)} <Stars n={Math.round(Number(average))} />
              </p>
              <p className="mt-4 text-sm text-ink/50">
                {overview?.rating.count ?? 0} review
                {(overview?.rating.count ?? 0) === 1 ? "" : "s"}
              </p>
            </>
          )}
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <p className="font-bold">Distribution</p>
          {list.length === 0 ? (
            <p className="mt-4 text-sm text-ink/50">Nothing to chart yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {distribution.map((d) => (
                <div key={d.stars} className="flex items-center gap-3">
                  <span className="w-8 shrink-0 text-sm font-bold text-ink/60">
                    {d.stars}★
                  </span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/8">
                    <span
                      className="block h-full rounded-full bg-brand"
                      style={{ width: `${(d.count / maxCount) * 100}%` }}
                    />
                  </span>
                  <span className="w-6 shrink-0 text-right text-xs text-ink/45">
                    {d.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-ink/20 bg-white p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Icon name="star" size={22} />
          </span>
          <p className="mt-4 font-bold">No reviews yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink/55">
            Once a shopper reviews one of your products it lands here and you can reply
            to it. Nothing to show until then.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {list.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
    </>
  );
}
