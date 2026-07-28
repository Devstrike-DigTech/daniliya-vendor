"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import FileUpload, { type UploadedFile } from "@/components/FileUpload";
import Icon from "@/components/Icon";
import CategoryCombobox from "@/components/CategoryCombobox";
import {
  PRODUCT_STATUS_STYLE,
  humanise,
  money,
  naira,
  type VendorProduct,
} from "@/lib/vendor";
import {
  createProduct,
  deleteProduct,
  updateProduct,
  type ProductFormState,
} from "./actions";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
const card = "rounded-2xl border border-ink/10 bg-white p-6 sm:p-8";

function DeleteButton({ id, status }: { id: string; status: string }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(
    deleteProduct.bind(null, id),
    null,
  );
  return (
    <form action={action}>
      <button
        disabled={pending}
        className="rounded-xl border border-red-300 px-6 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
      >
        {pending ? "Deleting…" : "Delete product"}
      </button>
      <p className="mt-2 max-w-xs text-xs text-ink/45">
        A product that has already been ordered is retired rather than erased — it
        becomes {humanise("REMOVED")} so past orders keep their history.
        {status === "ACTIVE" ? " It disappears from the storefront immediately." : ""}
      </p>
      {state && !state.ok && (
        <p className="mt-2 text-xs font-bold text-red-600">{state.message}</p>
      )}
    </form>
  );
}

export default function ProductForm({
  product,
  categories = [],
}: {
  product?: VendorProduct;
  categories?: string[];
}) {
  const edit = Boolean(product);

  const [state, action, pending] = useActionState<ProductFormState, FormData>(
    product ? updateProduct.bind(null, product.id) : createProduct,
    null,
  );

  // Local mirrors only so the live preview can follow what's typed.
  const [title, setTitle] = useState(product?.title ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [price, setPrice] = useState(product ? String(money(product.price)) : "");
  // Pre-fill from the product's stored images (URLs only — derive a display name
  // from each URL's last path segment). This set is sent as `imageUrls` on save.
  const [images, setImages] = useState<UploadedFile[]>(
    (product?.imageUrls ?? []).map((url) => ({
      url,
      name: decodeURIComponent(url.split("/").pop() ?? "image"),
    })),
  );

  const canSubmitForReview =
    !edit || product?.status === "DRAFT" || product?.status === "REJECTED";

  return (
    <>
      <Link
        href="/products"
        className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5"
      >
        <Icon name="chevron-left" size={16} /> Go back
      </Link>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">
            {edit ? "Edit a product" : "Add a product"}
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            {edit
              ? "Update this listing on your Daniliya storefront."
              : "Create a listing. It saves as a draft — an admin approves it before it goes live."}
          </p>
        </div>
        {product && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              PRODUCT_STATUS_STYLE[product.status] ?? "bg-ink/10 text-ink/55"
            }`}
          >
            {humanise(product.status)}
          </span>
        )}
      </div>

      {product?.status === "REJECTED" && product.rejectedReason && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-bold text-red-700">An admin rejected this listing</p>
          <p className="mt-1 text-sm text-red-600">{product.rejectedReason}</p>
          <p className="mt-2 text-xs text-red-600/80">
            Fix it below, then submit it for review again.
          </p>
        </div>
      )}

      {state && !state.ok && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
          {state.message}
        </p>
      )}

      <form action={action} className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6">
          <div className={card}>
            <p className="font-bold">{edit ? "Basics" : "Product details"}</p>
            <div className="mt-4">
              <label className={label} htmlFor="title">
                Name
              </label>
              <input
                id="title"
                name="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter product name"
                className={input}
              />
            </div>
            {/* SKU is gone — the API generates a slug and stores no SKU. */}
            <div className="mt-4">
              <label className={label} htmlFor="category">
                Category
              </label>
              <CategoryCombobox
                id="category"
                name="category"
                value={category}
                onChange={setCategory}
                categories={categories}
              />
              <p className="mt-1.5 text-xs text-ink/45">
                Pick an existing category or type a new one — shoppers browse the storefront by this label.
              </p>
            </div>
          </div>

          <div className={card}>
            <p className="font-bold">Pricing &amp; inventory</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label} htmlFor="price">
                  Sale price (₦)
                </label>
                <input
                  id="price"
                  name="price"
                  required
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
                  placeholder="0"
                  className={input}
                />
              </div>
              <div>
                <label className={label} htmlFor="costPrice">
                  Your cost price (₦)
                </label>
                <input
                  id="costPrice"
                  name="costPrice"
                  inputMode="numeric"
                  defaultValue={product?.costPrice ? String(Number(product.costPrice)) : ""}
                  placeholder="Optional"
                  className={input}
                />
              </div>
              <div>
                <label className={label} htmlFor="stockQuantity">
                  {edit ? "Stock on hand" : "Initial stock"}
                </label>
                <input
                  id="stockQuantity"
                  name="stockQuantity"
                  required
                  inputMode="numeric"
                  defaultValue={product ? String(product.stockQuantity) : ""}
                  placeholder="0"
                  className={input}
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-ink/50">
              Your cost price is what you pay for the item — it stays private and
              is used to work out your profit.
            </p>
          </div>

          <div className={card}>
            <p className="font-bold">Promotion &amp; commissions</p>
            <div className="mt-4 space-y-3">
              <label className="flex items-start justify-between gap-4 rounded-xl border border-ink/10 p-4">
                <span className="min-w-0">
                  <span className="block text-sm font-bold">Allow affiliates to promote this</span>
                  <span className="mt-0.5 block text-xs text-ink/55">Affiliates earn a referral commission on sales.</span>
                </span>
                <input type="checkbox" name="affiliateEligible" defaultChecked={product?.affiliateEligible ?? true} className="peer sr-only" />
                <span className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5" />
              </label>
              <label className="flex items-start justify-between gap-4 rounded-xl border border-ink/10 p-4">
                <span className="min-w-0">
                  <span className="block text-sm font-bold">Allow influencers to feature this</span>
                  <span className="mt-0.5 block text-xs text-ink/55">Creators can promote it in campaigns for commission.</span>
                </span>
                <input type="checkbox" name="influencerEligible" defaultChecked={product?.influencerEligible ?? true} className="peer sr-only" />
                <span className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5" />
              </label>
            </div>

            <p className={`${label} mt-5`}>How is commission applied?</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["INCLUSIVE", "Taken from the price", "Commission comes out of your sale price."],
                  ["ADD_ON", "Added on top", "Commission is added, so the customer covers it."],
                ] as const
              ).map(([val, title, desc]) => (
                <label
                  key={val}
                  className="cursor-pointer rounded-xl border border-ink/15 p-4 transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand/5"
                >
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <input
                      type="radio"
                      name="commissionMode"
                      value={val}
                      defaultChecked={(product?.commissionMode ?? "INCLUSIVE") === val}
                      className="accent-brand"
                    />
                    {title}
                  </span>
                  <span className="mt-1 block pl-6 text-xs text-ink/55">{desc}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={card}>
            <p className="font-bold">Description</p>
            <textarea
              name="description"
              defaultValue=""
              placeholder="Describe your product for shoppers"
              className={`${input} mt-4 min-h-[110px] resize-y`}
            />
            {edit && (
              <p className="mt-2 text-xs text-ink/45">
                The API doesn&apos;t return the saved description, so this box starts
                empty. Leave it blank to keep the current one; type to replace it.
              </p>
            )}
          </div>

          <div className={card}>
            <p className="font-bold">Photos</p>
            <p className="mt-1 text-xs text-ink/45">
              Up to 8 images (JPEG, PNG or WebP · max 5MB each). The first one is
              the storefront thumbnail.
            </p>
            <div className="mt-4">
              <FileUpload
                purpose="product"
                accept="image/jpeg,image/png,image/webp"
                multiple
                value={images}
                onChange={setImages}
                hint="JPEG, PNG or WebP · up to 5MB"
              />
            </div>
            {/* Carry the uploaded URLs into the server action's FormData. Empty
                set means "no images", which the action sends as such. */}
            {images.map((f) => (
              <input key={f.url} type="hidden" name="imageUrls" value={f.url} />
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              name="intent"
              value="save"
              disabled={pending}
              className="rounded-xl border border-ink/15 px-6 py-3 text-sm font-bold transition-colors hover:bg-ink/5 disabled:opacity-60"
            >
              {pending ? "Saving…" : edit ? "Save changes" : "Save as draft"}
            </button>
            {canSubmitForReview && (
              <button
                type="submit"
                name="intent"
                value="submit"
                disabled={pending}
                className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {pending ? "Working…" : "Save & submit for review"}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className={card}>
            <p className="text-sm text-ink/50">Live preview</p>
            <div className="mt-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-brand/[0.06]">
              {images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={images[0].url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon name="package" size={40} className="text-brand/60" />
              )}
            </div>
            <p className="mt-3 text-[17px] font-bold">{title || "Product name"}</p>
            <p className="text-sm text-ink/50">{category || "No category"}</p>
            <p className="mt-1 text-lg font-bold text-brand">{naira(Number(price) || 0)}</p>
          </div>

          <div className={card}>
            <p className="font-bold">How publishing works</p>
            <ol className="mt-4 space-y-2.5 text-sm text-ink/65">
              {[
                "Saving creates a draft — nothing is public yet.",
                "Submitting sends it to an admin as “pending review”.",
                "An admin approves it to make it active on the storefront.",
                "If it's rejected you'll see the reason here and can resubmit.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" /> {t}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </form>

      {/* Outside the main form — a form cannot be nested inside another. */}
      {product && (
        <div className="mt-6">
          <DeleteButton id={product.id} status={product.status} />
        </div>
      )}
    </>
  );
}
