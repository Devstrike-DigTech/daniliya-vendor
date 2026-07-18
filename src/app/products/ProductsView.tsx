"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import {
  PRODUCT_STATUS_STYLE,
  humanise,
  money,
  naira,
  type VendorProduct,
} from "@/lib/vendor";
import { submitProduct, type ProductFormState } from "./actions";

const FILTERS = [
  "All",
  "ACTIVE",
  "DRAFT",
  "PENDING_REVIEW",
  "REJECTED",
  "REMOVED",
] as const;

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
      .filter((p) => filter === "All" || p.status === filter)
      .filter((p) => !q || p.title.toLowerCase().includes(q));
  }, [products, filter, query]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">Products</h1>
          <p className="mt-1 text-sm text-ink/55">
            {products.length} total · listings go to an admin for approval before they go
            live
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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="flex flex-1 items-center gap-2.5 rounded-xl border border-ink/15 px-4 py-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink/35"
            />
            <Icon name="search" size={16} className="text-ink/40" />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                filter === f
                  ? "bg-brand text-white"
                  : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {f === "All" ? "All" : humanise(f)}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="mt-8 text-sm text-ink/50">
            {products.length === 0
              ? "You haven't listed anything yet. Add your first product to get started."
              : "No products match that filter."}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            {/* Columns the API has no data for have been removed: product
                image, SKU, units sold and per-product rating. */}
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Product</th>
                  <th className="pb-3 font-bold">Category</th>
                  <th className="pb-3 font-bold">Price</th>
                  <th className="pb-3 font-bold">Stock</th>
                  <th className="pb-3 font-bold">Status</th>
                  <th className="pb-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5">
                      <p className="font-bold">{p.title}</p>
                      {p.status === "REJECTED" && p.rejectedReason && (
                        <p className="mt-1 text-xs text-red-600">
                          Rejected: {p.rejectedReason}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 text-ink/60">{p.category ?? "—"}</td>
                    <td className="py-3.5 font-bold">{naira(money(p.price))}</td>
                    <td
                      className={`py-3.5 font-bold ${
                        p.stockQuantity === 0 ? "text-red-500" : "text-ink/70"
                      }`}
                    >
                      {p.stockQuantity}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          PRODUCT_STATUS_STYLE[p.status] ?? "bg-ink/10 text-ink/55"
                        }`}
                      >
                        {humanise(p.status)}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <div className="flex justify-end gap-2">
                        {(p.status === "DRAFT" || p.status === "REJECTED") && (
                          <SubmitForReview id={p.id} />
                        )}
                        <Link
                          href={`/products/${p.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          <Icon name="settings" size={13} /> Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
