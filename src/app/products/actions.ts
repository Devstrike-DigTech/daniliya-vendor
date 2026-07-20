"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import type { VendorProduct } from "@/lib/vendor";

export type ProductFormState = { ok: boolean; message: string } | null;

/** Only the fields the API's Create/UpdateProductDto actually accepts. */
function readForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const price = Number(formData.get("price"));
  const stockQuantity = Number(formData.get("stockQuantity"));
  const costRaw = formData.get("costPrice");
  const costPrice =
    costRaw != null && String(costRaw).trim() !== ""
      ? Number(costRaw)
      : undefined;
  // Checkboxes: present ("on") means eligible, absent means opted out.
  const affiliateEligible = formData.get("affiliateEligible") === "on";
  const influencerEligible = formData.get("influencerEligible") === "on";
  const commissionMode =
    formData.get("commissionMode") === "ADD_ON" ? "ADD_ON" : "INCLUSIVE";
  // The image widget is always rendered and pre-filled from the product, so the
  // set shown is authoritative: send it on every save (empty means "no images").
  const imageUrls = formData
    .getAll("imageUrls")
    .map((v) => String(v).trim())
    .filter(Boolean);
  return {
    title,
    description,
    category,
    price,
    stockQuantity,
    costPrice,
    affiliateEligible,
    influencerEligible,
    commissionMode,
    imageUrls,
  };
}

function validate(f: ReturnType<typeof readForm>): string | null {
  if (!f.title) return "Give the product a name.";
  if (!Number.isFinite(f.price) || f.price < 0) return "Enter a valid price.";
  if (!Number.isInteger(f.stockQuantity) || f.stockQuantity < 0)
    return "Enter a whole number for stock.";
  return null;
}

/**
 * POST /vendor/products — always created as DRAFT. When the vendor asked to
 * submit, we immediately POST /vendor/products/:id/submit, which moves it to
 * PENDING_REVIEW. A vendor cannot publish; an admin approves to ACTIVE.
 */
export async function createProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const f = readForm(formData);
  const invalid = validate(f);
  if (invalid) return { ok: false, message: invalid };

  const submit = formData.get("intent") === "submit";
  let created: VendorProduct;

  try {
    created = await apiFetch<VendorProduct>("/vendor/products", {
      method: "POST",
      body: JSON.stringify({
        title: f.title,
        ...(f.description ? { description: f.description } : {}),
        ...(f.category ? { category: f.category } : {}),
        price: f.price,
        stockQuantity: f.stockQuantity,
        ...(f.costPrice !== undefined ? { costPrice: f.costPrice } : {}),
        affiliateEligible: f.affiliateEligible,
        influencerEligible: f.influencerEligible,
        commissionMode: f.commissionMode,
        ...(f.imageUrls.length ? { imageUrls: f.imageUrls } : {}),
      }),
    });
  } catch (err) {
    return {
      ok: false,
      // A vendor pending approval gets a 403 here, verbatim from the API.
      message: err instanceof ApiError ? err.message : "Could not create the product.",
    };
  }

  if (submit) {
    try {
      await apiFetch(`/vendor/products/${created.id}/submit`, { method: "POST" });
    } catch (err) {
      revalidatePath("/products");
      return {
        ok: false,
        message:
          (err instanceof ApiError ? err.message : "Could not submit for review.") +
          " The product was saved as a draft.",
      };
    }
  }

  revalidatePath("/products");
  revalidatePath("/");
  redirect("/products");
}

/** PATCH /vendor/products/:id — partial. */
export async function updateProduct(
  id: string,
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const f = readForm(formData);
  const invalid = validate(f);
  if (invalid) return { ok: false, message: invalid };

  try {
    await apiFetch(`/vendor/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: f.title,
        // The API never returns description, so an empty box means "leave it
        // alone" rather than "blank it out".
        ...(f.description ? { description: f.description } : {}),
        ...(f.category ? { category: f.category } : {}),
        price: f.price,
        stockQuantity: f.stockQuantity,
        ...(f.costPrice !== undefined ? { costPrice: f.costPrice } : {}),
        affiliateEligible: f.affiliateEligible,
        influencerEligible: f.influencerEligible,
        commissionMode: f.commissionMode,
        // Images ARE returned by the API and pre-fill the widget, so unlike
        // description this is WYSIWYG: always send the shown set. The API
        // replaces the whole set; an empty array clears them.
        imageUrls: f.imageUrls,
      }),
    });
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Could not save your changes.",
    };
  }

  if (formData.get("intent") === "submit") {
    try {
      await apiFetch(`/vendor/products/${id}/submit`, { method: "POST" });
    } catch (err) {
      revalidatePath("/products");
      return {
        ok: false,
        message:
          (err instanceof ApiError ? err.message : "Could not submit for review.") +
          " Your changes were saved.",
      };
    }
  }

  revalidatePath("/products");
  revalidatePath(`/products/${id}/edit`);
  revalidatePath("/");
  redirect("/products");
}

/** POST /vendor/products/:id/submit — DRAFT or REJECTED → PENDING_REVIEW. */
export async function submitProduct(
  id: string,
  _prev: ProductFormState,
  _formData: FormData,
): Promise<ProductFormState> {
  try {
    await apiFetch(`/vendor/products/${id}/submit`, { method: "POST" });
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Could not submit for review.",
    };
  }
  revalidatePath("/products");
  revalidatePath("/");
  return { ok: true, message: "Submitted — an admin will review it." };
}

/**
 * DELETE /vendor/products/:id. The API soft-removes (status REMOVED) when the
 * product already has order history, so the copy must not promise erasure.
 */
export async function deleteProduct(
  id: string,
  _prev: ProductFormState,
  _formData: FormData,
): Promise<ProductFormState> {
  try {
    await apiFetch(`/vendor/products/${id}`, { method: "DELETE" });
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Could not delete the product.",
    };
  }
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/products");
}
