"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { money, naira, type VendorProduct } from "@/lib/vendor";
import { submitProduct, type ProductFormState } from "./actions";

/** Buyer-facing status derived from the product's state + stock. */
type Display = "Live" | "Draft" | "Out of stock" | "Under review" | "Rejected" | "Removed";

const displayOf = (p: VendorProduct): Display => {
  if (p.status === "ACTIVE") return p.stockQuantity === 0 ? "Out of stock" : "Live";
  if (p.status === "DRAFT") return "Draft";
  if (p.status === "PENDING_REVIEW") return "Under review";
  if (p.status === "REJECTED") return "Rejected";
  return "Removed";
};

const STATUS_STYLE: Record<Display, string> = {
  Live: "bg-green-100 text-green-700",
  "Out of stock": "bg-red-50 text-red-600",
  "Under review": "bg-amber-100 text-amber-700",
  Draft: "bg-ink/8 text-ink/55",
  Rejected: "bg-red-50 text-red-600",
  Removed: "bg-ink/8 text-ink/45",
};

const FILTERS = ["All", "Live", "Draft", "Out of stock", "Under review"] as const;

/** DRAFT and REJECTED are the only statuses the API lets a vendor submit. */
function SubmitForReview({ id }: { id: string }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(
    submitProduct.bind(null, id),
    null,
  );
  return (
    <form action={action} className="inline">
      <button
        disabled={pending}
        title={state && !state.ok ? state.message : undefined}
        className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-2 text-xs font-bold transition-colors hover:bg-ink/5 disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}

export default function ProductsView({ products }: { products: VendorProduct[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => filter === "All" || displayOf(p) === filter)
      .filter((p) => !q || `${p.title} ${p.category ?? ""}`.toLowerCase().includes(q));
  }, [products, filter, query]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Products</h1>
          <p className="mt-1 text-sm text-ink/55">
            {products.length} total · manage catalogue, pricing and inventory
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="plus" size={16} /> Add products
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              className="h-12 w-full rounded-xl border border-ink/15 bg-white pl-4 pr-14 text-sm outline-none transition-colors placeholder:text-ink/40 focus:border-brand"
            />
            <span className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-brand/15 text-brand">
              <Icon name="search" size={17} />
            </span>
          </div>
          <button className="inline-flex h-12 items-center gap-2 rounded-xl border border-ink/15 px-5 text-sm font-bold text-ink/70 transition-colors hover:bg-ink/5">
            <Icon name="sort" size={17} /> Filter
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                filter === f ? "bg-brand text-white" : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="mt-8 text-center text-sm text-ink/50">
            {products.length === 0
              ? "You haven't listed anything yet. Add your first product to get started."
              : "No products match that filter."}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 pr-4 font-bold">Product</th>
                  <th className="px-4 pb-3 font-bold">Price</th>
                  <th className="px-4 pb-3 text-right font-bold">Stock</th>
                  <th className="px-4 pb-3 text-right font-bold">Sold</th>
                  <th className="px-4 pb-3 font-bold">Rating</th>
                  <th className="px-4 pb-3 font-bold">Status</th>
                  <th className="px-4 pb-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {list.map((p) => {
                  const d = displayOf(p);
                  const avg = p.rating.average;
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-ink/[0.02]">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink/5">
                            {p.imageUrls[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.imageUrls[0]} alt={p.title} className="h-full w-full object-cover" />
                            ) : (
                              <Icon name="package" size={18} className="text-ink/30" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold">{p.title}</p>
                            <p className="truncate text-xs text-ink/50">{p.category ?? "Uncategorised"}</p>
                            {d === "Rejected" && p.rejectedReason && (
                              <p className="mt-0.5 text-xs text-red-600">Rejected: {p.rejectedReason}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-bold tabular-nums">{naira(money(p.price))}</td>
                      <td className={`px-4 py-4 text-right font-bold tabular-nums ${p.stockQuantity <= 5 ? "text-red-500" : "text-ink/70"}`}>
                        {p.stockQuantity}
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums text-ink/70">{p.unitsSold}</td>
                      <td className="px-4 py-4">
                        {p.rating.count > 0 && avg != null ? (
                          <span className="inline-flex items-center gap-1.5 font-bold">
                            <Icon name="star" size={15} className="text-brand" />
                            {Number(avg).toFixed(1)}
                            <span className="font-normal text-ink/45">({p.rating.count})</span>
                          </span>
                        ) : (
                          <span className="text-ink/35">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[d]}`}>
                          {d}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {(p.status === "DRAFT" || p.status === "REJECTED") && <SubmitForReview id={p.id} />}
                          <Link
                            href={`/products/${p.id}/edit`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                          >
                            <Icon name="settings" size={14} /> Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
