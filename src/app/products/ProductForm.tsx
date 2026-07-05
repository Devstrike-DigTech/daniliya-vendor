"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import { naira, type Product } from "@/lib/dashboard";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
const card = "rounded-2xl border border-ink/10 bg-white p-6 sm:p-8";

const categories = ["Cleaning supplies", "Laundry", "Home", "Kitchen", "Personal care"];

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const edit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [sale, setSale] = useState(product ? String(product.price) : "");
  const [cost, setCost] = useState(product ? String(product.cost) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [minStock, setMinStock] = useState(product ? String(product.minStock) : "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [photos, setPhotos] = useState<string[]>([]);

  const sku = product?.sku ?? (name ? `SPRK-${name.replace(/\s/g, "").slice(0, 3).toUpperCase()}` : "");
  const saleN = Number(sale) || 0;
  const costN = Number(cost) || 0;
  const margin = saleN > 0 ? Math.round((1 - costN / saleN) * 100) : 0;
  const profit = saleN - costN;

  const setPhoto = (i: number, fileName: string) =>
    setPhotos((p) => {
      const next = [...p];
      next[i] = fileName;
      return next;
    });

  return (
    <>
      <Link href="/products" className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5">
        <Icon name="chevron-left" size={16} /> Go back
      </Link>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">{edit ? "Edit a product" : "Add a product"}</h1>
          <p className="mt-1 text-sm text-ink/55">
            {edit ? "Update this listing on your Daniliya storefront." : "Create a new listing for your Daniliya storefront."}
          </p>
        </div>
        {edit && (
          <button className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
            Save changes
          </button>
        )}
      </div>

      <form
        className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]"
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/products");
        }}
      >
        {/* Left: fields */}
        <div className="flex flex-col gap-6">
          <div className={card}>
            <p className="font-bold">{edit ? "Basics" : "Product details"}</p>
            <div className="mt-4">
              <label className={label}>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter product name" className={input} />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={input}>
                  <option value="" disabled>Select a category</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label}>SKU</label>
                <input value={sku} readOnly placeholder="AUTO GENERATED" className={`${input} bg-ink/[0.03] font-mono text-ink/55`} />
              </div>
            </div>
          </div>

          <div className={card}>
            <p className="font-bold">Pricing &amp; inventory</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Sale price (₦)</label>
                <input value={sale} onChange={(e) => setSale(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="0" className={input} />
              </div>
              <div>
                <label className={label}>Cost price (₦)</label>
                <input value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="0" className={input} />
              </div>
              <div>
                <label className={label}>{edit ? "Stock on hand" : "Initial stock"}</label>
                <input value={stock} onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Enter your current stock level" className={input} />
              </div>
              <div>
                <label className={label}>Minimum stock level</label>
                <input value={minStock} onChange={(e) => setMinStock(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Enter your minimum stock level" className={input} />
              </div>
            </div>
            {edit && (
              <div className="mt-4 flex items-center justify-between rounded-xl bg-brand/[0.06] px-4 py-3">
                <span className="text-sm font-bold">Est. margin</span>
                <span className="text-sm font-bold text-brand">
                  {margin}% · Profit per unit {naira(profit)}
                </span>
              </div>
            )}
          </div>

          <div className={card}>
            <p className="font-bold">Description</p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product for shoppers"
              className={`${input} mt-4 min-h-[110px] resize-y`}
            />
          </div>

          <div className={card}>
            <p className="font-bold">Photos</p>
            <p className="text-xs text-ink/50">Add up to 4. The first is your cover image.</p>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <label
                  key={i}
                  className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-ink/20 text-center transition-colors hover:border-brand"
                >
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && setPhoto(i, e.target.files[0].name)}
                  />
                  {product?.image && i === 0 && !photos[0] ? (
                    <span className="relative h-full w-full overflow-hidden rounded-[10px]">
                      <Image src={product.image} alt="" fill sizes="150px" className="object-cover" />
                    </span>
                  ) : photos[i] ? (
                    <span className="px-2 text-[11px] font-bold text-brand">{photos[i]}</span>
                  ) : (
                    <>
                      <Icon name="upload" size={18} className="text-ink/40" />
                      <span className="text-[11px] text-ink/45">Add photo</span>
                    </>
                  )}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {edit ? (
              <button type="button" className="rounded-xl border border-red-300 px-6 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-50">
                Delete product
              </button>
            ) : (
              <>
                <button type="button" onClick={() => router.push("/products")} className="rounded-xl border border-ink/15 px-6 py-3 text-sm font-bold transition-colors hover:bg-ink/5">
                  Save as draft
                </button>
                <button className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
                  Publish for review
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: live preview + aside */}
        <div className="flex flex-col gap-6">
          <div className={card}>
            <p className="text-sm text-ink/50">Live preview</p>
            <div className="mt-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-brand/[0.06]">
              {product?.image ? (
                <span className="relative h-full w-full">
                  <Image src={product.image} alt="" fill sizes="300px" className="object-cover" />
                </span>
              ) : (
                <Icon name="package" size={40} className="text-brand/60" />
              )}
            </div>
            <p className="mt-3 text-[17px] font-bold">{name || "Product Name"}</p>
            <p className="text-sm text-ink/50">{category || "category type"}</p>
            <p className="mt-1 text-lg font-bold text-brand">{naira(saleN)}</p>
          </div>

          {edit ? (
            <div className={card}>
              <p className="font-bold">Sales performance</p>
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-ink/50">Units sold</p>
                  <p className="text-lg font-bold">{product?.sold}</p>
                </div>
                <div>
                  <p className="text-ink/50">Revenue</p>
                  <p className="text-lg font-bold">{naira((product?.sold ?? 0) * (product?.price ?? 0))}</p>
                </div>
                <div>
                  <p className="text-ink/50">Profit</p>
                  <p className="text-lg font-bold">{naira((product?.sold ?? 0) * profit)}</p>
                </div>
                <div>
                  <p className="text-ink/50">Stock left</p>
                  <p className="text-lg font-bold">{product?.stock}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className={card}>
              <p className="font-bold">Publishing checklist</p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink/65">
                {[
                  "Products reviewed within 4 business hours",
                  "Add 3+ photos for faster approval",
                  "Set stock accurately to avoid cancellations",
                  "Daniliya commission is 10% flat on the sale price",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </form>
    </>
  );
}
