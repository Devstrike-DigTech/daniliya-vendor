"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";

export type ShipState = { ok: boolean; message: string } | null;

/**
 * POST /vendor/orders/:ref/ship — the point of this portal.
 *
 * It moves the order to SHIPPED and creates the Shipment row the buyer sees on
 * the public storefront tracking page; before it existed every buyer saw a null
 * courier forever. Re-shipping an already-SHIPPED order edits the courier and
 * tracking but keeps the original despatch time, so the UI presents that as
 * "correct the details", not a second despatch.
 *
 * The API refuses unpaid / cancelled / refunded orders with a readable 400,
 * which is surfaced verbatim.
 */
export async function shipOrder(
  ref: string,
  _prev: ShipState,
  formData: FormData,
): Promise<ShipState> {
  const courier = String(formData.get("courier") ?? "").trim();
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
  const estimatedDelivery = String(formData.get("estimatedDelivery") ?? "").trim();

  if (!courier) return { ok: false, message: "Enter the courier carrying this parcel." };
  if (courier.length > 80) return { ok: false, message: "Courier name is too long (max 80)." };

  try {
    await apiFetch(`/vendor/orders/${ref}/ship`, {
      method: "POST",
      body: JSON.stringify({
        courier,
        ...(trackingNumber ? { trackingNumber } : {}),
        // <input type="date"> gives "2026-07-22"; the API wants a full ISO
        // date-time string.
        ...(estimatedDelivery
          ? { estimatedDelivery: new Date(`${estimatedDelivery}T00:00:00.000Z`).toISOString() }
          : {}),
      }),
    });
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Could not record the despatch.",
    };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${ref}`);
  revalidatePath("/");
  return { ok: true, message: "Despatch recorded — the buyer can now track this parcel." };
}
