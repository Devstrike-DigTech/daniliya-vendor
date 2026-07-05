"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { products, naira, type ProductStatus } from "@/lib/dashboard";

const FILTERS = ["All", "Live", "Draft", "Out of stock", "Under review"] as const;

const statusStyle: Record<ProductStatus, string> = {
  Live: "bg-green-600/12 text-green-700",
  Draft: "bg-ink/10 text-ink/55",
  "Out of stock": "bg-red-500/12 text-red-600",
  "Under review": "bg-amber-500/15 text-amber-700",
};

export default function ProductsView() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => filter === "All" || p.status === filter)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }, [filter, query]);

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
        {/* Toolbar */}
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
          <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink/15 px-5 py-3 text-sm font-bold transition-colors hover:bg-ink/5">
            <Icon name="sort" size={14} /> Filter
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                filter === f ? "bg-brand text-white" : "border border-ink/15 text-ink/60 hover:border-ink/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                <th className="pb-3 font-bold">Product</th>
                <th className="pb-3 font-bold">SKU</th>
                <th className="pb-3 font-bold">Price</th>
                <th className="pb-3 font-bold">Stock</th>
                <th className="pb-3 font-bold">Sold</th>
                <th className="pb-3 font-bold">Rating</th>
                <th className="pb-3 font-bold">Status</th>
                <th className="pb-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {list.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                        <Image src={p.image} alt="" fill sizes="40px" className="object-cover" />
                      </span>
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-xs text-ink/45">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 font-mono text-xs text-ink/55">{p.sku}</td>
                  <td className="py-3.5 font-bold">{naira(p.price)}</td>
                  <td className={`py-3.5 font-bold ${p.stock <= p.minStock ? "text-red-500" : "text-ink/70"}`}>
                    {p.stock}
                  </td>
                  <td className="py-3.5 text-ink/60">{p.sold}</td>
                  <td className="py-3.5">
                    {p.ratingCount ? (
                      <span className="inline-flex items-center gap-1 font-bold">
                        <Icon name="star" size={14} className="text-brand" /> {p.rating}
                        <span className="text-xs font-normal text-ink/45">({p.ratingCount})</span>
                      </span>
                    ) : (
                      <span className="text-ink/35">—</span>
                    )}
                  </td>
                  <td className="py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      href={`/products/${p.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                    >
                      <Icon name="settings" size={13} /> Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
