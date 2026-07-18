import Link from "next/link";
import Icon from "@/components/Icon";
import { Card, StatCard } from "@/components/widgets";
import { apiFetchSafe } from "@/lib/api";
import {
  ORDER_STATUS_STYLE,
  humanise,
  money,
  naira,
  shortDate,
  takeRatePct,
  type Me,
  type Overview,
  type VendorOrder,
  type VendorReview,
} from "@/lib/vendor";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex text-brand">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={13} className={i < n ? "text-brand" : "text-ink/20"} />
      ))}
    </span>
  );
}

export default async function OverviewPage() {
  const [me, overview, orders, reviews] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<Overview>("/vendor/overview"),
    apiFetchSafe<VendorOrder[]>("/vendor/orders"),
    apiFetchSafe<VendorReview[]>("/vendor/reviews"),
  ]);

  const orderList = orders ?? [];
  const reviewList = reviews ?? [];

  // Alerts are derived from the counts the API actually returns. There is no
  // stock threshold in the API, so the "low in stock" alert is gone.
  const alerts = [
    overview?.orders.awaitingDespatch
      ? {
          text: `${overview.orders.awaitingDespatch} order${
            overview.orders.awaitingDespatch === 1 ? "" : "s"
          } awaiting despatch`,
          tone: "border-blue-200 bg-blue-50 text-blue-700",
          href: "/orders",
        }
      : null,
    overview?.products.rejected
      ? {
          text: `${overview.products.rejected} product${
            overview.products.rejected === 1 ? "" : "s"
          } rejected`,
          tone: "border-red-200 bg-red-50 text-red-600",
          href: "/products",
        }
      : null,
    overview?.products.pendingReview
      ? {
          text: `${overview.products.pendingReview} awaiting admin review`,
          tone: "border-amber-200 bg-amber-50 text-amber-700",
          href: "/products",
        }
      : null,
    overview?.products.draft
      ? {
          text: `${overview.products.draft} draft${
            overview.products.draft === 1 ? "" : "s"
          } not yet submitted`,
          tone: "border-amber-200 bg-amber-50 text-amber-700",
          href: "/products",
        }
      : null,
  ].filter(Boolean) as { text: string; tone: string; href: string }[];

  const rating = overview?.rating.average;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">
            Welcome back{me?.firstName ? `, ${me.firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            {overview?.businessName
              ? `${overview.businessName} · ${takeRatePct(overview.takeRateBps)}% platform commission`
              : "Here's what's happening in your store today."}
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="plus" size={16} /> Add products
        </Link>
      </div>

      {/* KPI cards. The API exposes lifetime totals only — there is no
          time-series endpoint, so the "7-day" framing and the % deltas that
          used to sit here are gone. */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross sales"
          value={naira(money(overview?.sales.gross))}
          sub={`${overview?.sales.unitsOrdered ?? 0} units ordered · your lines only`}
          icon="trending-up"
        />
        <StatCard
          label="Pending earnings"
          value={naira(money(overview?.earnings.pending))}
          sub={`Net of the ${takeRatePct(overview?.takeRateBps)}% platform fee`}
          icon="wallet"
        />
        <StatCard
          label="Awaiting despatch"
          value={String(overview?.orders.awaitingDespatch ?? 0)}
          sub="Orders paid and ready to ship"
          icon="truck"
        />
        <StatCard
          label="Store rating"
          value={rating == null ? "No reviews yet" : Number(rating).toFixed(1)}
          sub={
            overview?.rating.count
              ? `${overview.rating.count} review${overview.rating.count === 1 ? "" : "s"}`
              : undefined
          }
          icon="star"
        />
      </div>

      {alerts.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {alerts.map((a) => (
            <Link
              key={a.text}
              href={a.href}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-bold transition-opacity hover:opacity-90 ${a.tone}`}
            >
              <span className="flex items-center gap-2.5">
                <Icon name="alert" size={16} /> {a.text}
              </span>
              <Icon name="chevron-right" size={16} />
            </Link>
          ))}
        </div>
      )}

      {/* The weekly revenue bar chart that used to live here has been removed:
          the API has no sales time-series to draw it from. Catalogue counts
          and earnings are what it does return. */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Catalogue</p>
            <Link href="/products" className="text-sm font-bold text-brand hover:underline">
              Manage →
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(
              [
                ["Active", overview?.products.active ?? 0],
                ["Drafts", overview?.products.draft ?? 0],
                ["In review", overview?.products.pendingReview ?? 0],
                ["Rejected", overview?.products.rejected ?? 0],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-xl border border-ink/10 p-4">
                <p className="text-[26px] font-bold leading-none">{value}</p>
                <p className="mt-2 text-xs text-ink/50">{label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink/50">
            {overview?.products.total ?? 0} product
            {(overview?.products.total ?? 0) === 1 ? "" : "s"} in total. New listings go to
            an admin for approval before they appear on the storefront.
          </p>
        </Card>

        <Card className="flex flex-col justify-center">
          <p className="text-sm text-ink/55">Earnings disbursed</p>
          <p className="mt-1 text-[34px] font-bold leading-none">
            {naira(money(overview?.earnings.disbursed))}
          </p>
          <p className="mt-3 text-sm text-ink/55">
            Wallet balance {naira(money(overview?.walletBalance))}
          </p>
          <Link href="/payouts" className="mt-4 text-sm font-bold text-brand hover:underline">
            View payouts →
          </Link>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Recent orders</p>
            <Link href="/orders" className="text-sm font-bold text-brand hover:underline">
              View all →
            </Link>
          </div>
          {orderList.length === 0 ? (
            <p className="mt-6 text-sm text-ink/50">No paid orders yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                    <th className="pb-3 font-bold">Order</th>
                    <th className="pb-3 font-bold">Customer</th>
                    <th className="pb-3 font-bold">Your lines</th>
                    <th className="pb-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {orderList.slice(0, 4).map((o) => (
                    <tr key={o.ref}>
                      <td className="py-3.5 font-bold">
                        <Link href={`/orders/${o.ref}`} className="hover:underline">
                          {o.ref}
                        </Link>
                      </td>
                      <td className="py-3.5 text-ink/60">{o.customerName ?? "—"}</td>
                      <td className="py-3.5 font-bold">{naira(money(o.vendorSubtotal))}</td>
                      <td className="py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${ORDER_STATUS_STYLE[o.status]}`}
                        >
                          {humanise(o.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Latest reviews</p>
            <Link href="/reviews" className="text-sm font-bold text-brand hover:underline">
              View all →
            </Link>
          </div>
          {reviewList.length === 0 ? (
            <p className="mt-6 text-sm text-ink/50">
              No reviews yet. They appear here once shoppers start rating your products.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviewList.slice(0, 2).map((r) => (
                <div key={r.id} className="rounded-xl border border-ink/10 p-4">
                  <div className="flex items-center justify-between">
                    <Stars n={r.rating} />
                    <span className="text-xs text-ink/45">{shortDate(r.createdAt)}</span>
                  </div>
                  {r.body && <p className="mt-2 text-sm text-ink/70">&ldquo;{r.body}&rdquo;</p>}
                  <p className="mt-2 text-xs font-bold text-ink/60">
                    {r.authorName ?? "Anonymous"}
                    {r.product ? ` · ${r.product.title}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
