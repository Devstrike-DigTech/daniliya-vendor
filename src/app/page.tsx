import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Card, StatCard } from "@/components/widgets";
import {
  alerts,
  naira,
  orders,
  reviews,
  topSellers,
  overviewStats,
  weeklyRevenue,
} from "@/lib/dashboard";

const maxBar = Math.max(...weeklyRevenue.map((d) => d.value));

const alertTone: Record<string, string> = {
  blue: "border-blue-200 bg-blue-50 text-blue-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  red: "border-red-200 bg-red-50 text-red-600",
};

const orderStatus: Record<string, string> = {
  New: "bg-blue-500/12 text-blue-700",
  Confirmed: "bg-green-600/12 text-green-700",
  Packed: "bg-amber-500/15 text-amber-700",
  Shipped: "bg-indigo-500/12 text-indigo-700",
  Delivered: "bg-green-600/12 text-green-700",
  Cancelled: "bg-red-500/12 text-red-600",
};

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex text-brand">
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" size={13} className={i < n ? "text-brand" : "text-ink/20"} />
      ))}
    </span>
  );
}

export default function OverviewPage() {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Welcome back</h1>
          <p className="mt-1 text-sm text-ink/55">Here&apos;s what&apos;s happening in your store today.</p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="plus" size={16} /> Add products
        </Link>
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Alerts */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {alerts.map((a) => (
          <Link
            key={a.text}
            href={a.href}
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-bold transition-opacity hover:opacity-90 ${alertTone[a.tone]}`}
          >
            <span className="flex items-center gap-2.5">
              <Icon name="alert" size={16} /> {a.text}
            </span>
            <Icon name="chevron-right" size={16} />
          </Link>
        ))}
      </div>

      {/* Revenue + top sellers */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <p className="font-bold">This week&apos;s revenue</p>
          <p className="text-xs text-ink/50">Orders and net revenue after fees</p>
          <div className="mt-6 flex h-56 items-stretch gap-3 sm:gap-6">
            {weeklyRevenue.map((d) => (
              <div key={d.day} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-md bg-brand" style={{ height: `${(d.value / maxBar) * 100}%` }} />
                </div>
                <span className="text-xs text-ink/50">{d.day}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Top sellers (30d)</p>
            <Link href="/products" className="text-sm font-bold text-brand hover:underline">All →</Link>
          </div>
          <div className="mt-4 space-y-4">
            {topSellers.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-ink/5">
                  <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{p.name}</p>
                  <p className="text-xs text-ink/50">{p.sold} sold · {naira(p.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent orders + latest reviews */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Recent orders</p>
            <Link href="/orders" className="text-sm font-bold text-brand hover:underline">View all →</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Order</th>
                  <th className="pb-3 font-bold">Customer</th>
                  <th className="pb-3 font-bold">Total</th>
                  <th className="pb-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {orders.slice(0, 4).map((o) => (
                  <tr key={o.ref}>
                    <td className="py-3.5 font-bold">{o.ref}</td>
                    <td className="py-3.5 text-ink/60">{o.customer.name} · {o.customer.city}</td>
                    <td className="py-3.5 font-bold">{naira(o.subtotal)}</td>
                    <td className="py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${orderStatus[o.status]}`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Latest reviews</p>
            <Link href="/reviews" className="text-sm font-bold text-brand hover:underline">View all →</Link>
          </div>
          <div className="mt-4 space-y-4">
            {reviews.slice(0, 2).map((r) => (
              <div key={r.reviewer + r.date} className="rounded-xl border border-ink/10 p-4">
                <div className="flex items-center justify-between">
                  <Stars n={r.rating} />
                  <span className="text-xs text-ink/45">{r.date}</span>
                </div>
                <p className="mt-2 text-sm text-ink/70">&ldquo;{r.quote}&rdquo;</p>
                <p className="mt-2 text-xs font-bold text-ink/60">{r.reviewer} · {r.product}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
