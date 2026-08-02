import Link from "next/link";
import Icon from "@/components/Icon";
import { Card } from "@/components/widgets";
import { apiFetchSafe } from "@/lib/api";
import {
  money,
  naira,
  shortDate,
  type Me,
  type Overview,
  type VendorOrder,
  type VendorProduct,
  type VendorReview,
} from "@/lib/vendor";
import RecentOrders from "./RecentOrders";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex text-brand">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={14} className={i < n ? "text-brand" : "text-ink/20"} />
      ))}
    </span>
  );
}

/** KPI card matching the design: icon tile + delta top-right, value, label. */
function Kpi({
  icon,
  value,
  label,
  delta,
  up,
  note,
}: {
  icon: string;
  value: string;
  label: string;
  delta?: string;
  up?: boolean;
  note?: string;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
          <Icon name={icon} size={19} />
        </span>
        {delta ? (
          <span className={`text-sm font-bold ${up ? "text-green-600" : "text-red-500"}`}>{delta}</span>
        ) : note ? (
          <span className="text-sm font-bold text-ink/45">{note}</span>
        ) : null}
      </div>
      <p className="mt-4 text-[26px] font-bold leading-none">{value}</p>
      <p className="mt-2 text-sm text-ink/55">{label}</p>
    </Card>
  );
}

const fmtDelta = (pct: number) => `${pct >= 0 ? "+" : ""}${pct}%`;

export default async function OverviewPage() {
  const [me, overview, orders, reviews, products] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<Overview>("/vendor/overview"),
    apiFetchSafe<VendorOrder[]>("/vendor/orders"),
    apiFetchSafe<VendorReview[]>("/vendor/reviews"),
    apiFetchSafe<VendorProduct[]>("/vendor/products"),
  ]);

  const orderList = orders ?? [];
  const reviewList = reviews ?? [];
  const productList = products ?? [];
  const rating = overview?.rating.average;

  // Stock alerts are computed from the real catalogue (the API has no threshold,
  // so "low" = 1–5 units left). Every alert here reflects actual data.
  const outOfStock = productList.filter((p) => p.status === "ACTIVE" && p.stockQuantity === 0).length;
  const lowStock = productList.filter((p) => p.status === "ACTIVE" && p.stockQuantity > 0 && p.stockQuantity <= 5).length;
  const toConfirm = overview?.orders.awaitingDespatch ?? 0;

  const alerts = [
    toConfirm > 0 && {
      text: `${toConfirm} order${toConfirm === 1 ? "" : "s"} to fulfil`,
      tone: "border-blue-200 text-blue-700",
      icon: "alert",
      href: "/orders",
    },
    lowStock > 0 && {
      text: `${lowStock} product${lowStock === 1 ? "" : "s"} low in stock`,
      tone: "border-amber-200 text-amber-700",
      icon: "alert",
      href: "/products",
    },
    outOfStock > 0 && {
      text: `${outOfStock} product${outOfStock === 1 ? "" : "s"} out of stock`,
      tone: "border-red-200 text-red-600",
      icon: "alert",
      href: "/products",
    },
  ].filter(Boolean) as { text: string; tone: string; icon: string; href: string }[];

  const week = overview?.weeklyRevenue ?? [];
  const peak = Math.max(1, ...week.map((d) => money(d.amount)));
  const topSellers = overview?.topSellers ?? [];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">
            Welcome back{me?.firstName ? `, ${me.firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-ink/55">Here&apos;s what&apos;s happening in your store today.</p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="plus" size={16} /> Add products
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon="trending-up"
          value={naira(money(overview?.revenue7.amount))}
          label="7-day revenue"
          delta={overview ? fmtDelta(overview.revenue7.deltaPct) : undefined}
          up={(overview?.revenue7.deltaPct ?? 0) >= 0}
        />
        <Kpi
          icon="package"
          value={String(overview?.orders7.count ?? 0)}
          label="7-day orders"
          delta={overview ? fmtDelta(overview.orders7.deltaPct) : undefined}
          up={(overview?.orders7.deltaPct ?? 0) >= 0}
        />
        <Kpi
          icon="wallet"
          value={naira(money(overview?.pendingPayout))}
          label="Pending payout"
          note="Mondays"
        />
        <Kpi
          icon="star"
          value={rating == null ? "—" : Number(rating).toFixed(1)}
          label="Store rating"
          note={overview?.rating.count ? `${overview.rating.count} review${overview.rating.count === 1 ? "" : "s"}` : "No reviews"}
        />
      </div>

      {alerts.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {alerts.map((a) => (
            <Link
              key={a.text}
              href={a.href}
              className={`flex items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3.5 text-sm font-bold transition-colors hover:bg-ink/[0.02] ${a.tone}`}
            >
              <span className="flex items-center gap-2.5">
                <Icon name={a.icon} size={16} /> {a.text}
              </span>
              <Icon name="chevron-right" size={16} />
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* This week's revenue — real daily net revenue, oldest → newest. */}
        <Card>
          <p className="font-bold">This week&apos;s revenue</p>
          <p className="text-sm text-ink/50">Net revenue after fees, last 7 days</p>
          <div className="mt-6 flex h-56 items-stretch gap-3">
            {week.map((d, i) => {
              const val = money(d.amount);
              const h = Math.round((val / peak) * 100);
              return (
                <div key={i} className="flex flex-1 flex-col items-center justify-end gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-lg bg-brand transition-all"
                      style={{ height: `${val > 0 ? Math.max(h, 3) : 0}%` }}
                      title={naira(val)}
                    />
                  </div>
                  <span className="text-xs text-ink/50">{d.label}</span>
                </div>
              );
            })}
            {week.length === 0 && (
              <p className="m-auto text-sm text-ink/45">No revenue data yet.</p>
            )}
          </div>
        </Card>

        {/* Top sellers (30d). */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Top sellers <span className="text-ink/45">(30d)</span></p>
            <Link href="/products" className="text-sm font-bold text-brand hover:underline">All →</Link>
          </div>
          <div className="mt-5 space-y-4">
            {topSellers.map((t) => (
              <div key={t.title} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink/5">
                  {t.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.image} alt={t.title} className="h-full w-full object-cover" />
                  ) : (
                    <Icon name="package" size={18} className="text-ink/30" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{t.title}</p>
                  <p className="text-xs text-ink/50">
                    {t.units} sold · {naira(money(t.price))}
                  </p>
                </div>
              </div>
            ))}
            {topSellers.length === 0 && (
              <p className="py-6 text-center text-sm text-ink/45">No sales in the last 30 days.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <RecentOrders orders={orderList} />
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <p className="font-bold">Latest reviews</p>
          <Link href="/reviews" className="text-sm font-bold text-brand hover:underline">View all →</Link>
        </div>
        {reviewList.length === 0 ? (
          <p className="mt-6 text-sm text-ink/50">
            No reviews yet. They appear here once shoppers start rating your products.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {reviewList.slice(0, 2).map((r) => (
              <div key={r.id} className="rounded-xl border border-ink/10 p-4">
                <div className="flex items-center justify-between">
                  <Stars n={r.rating} />
                  <span className="text-xs text-ink/45">{shortDate(r.createdAt)}</span>
                </div>
                {r.product && <p className="mt-2 text-sm font-bold">{r.product.title}</p>}
                {r.body && <p className="mt-1 text-sm text-ink/60">&ldquo;{r.body}&rdquo;</p>}
                <p className="mt-2 text-xs font-bold text-ink/55">{r.authorName ?? "Anonymous"}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
