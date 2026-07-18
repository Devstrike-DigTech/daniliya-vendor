"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";

export type RespondState = { ok: boolean; message: string } | null;

/**
 * POST /vendor/reviews/:id/respond — body field is `body` (RespondReviewDto,
 * max 1000 chars). One response per review.
 */
export async function respondToReview(
  id: string,
  _prev: RespondState,
  formData: FormData,
): Promise<RespondState> {
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { ok: false, message: "Write a reply first." };
  if (body.length > 1000) return { ok: false, message: "Keep your reply under 1000 characters." };

  try {
    await apiFetch(`/vendor/reviews/${id}/respond`, {
      method: "POST",
      body: JSON.stringify({ body }),
    });
  } catch (err) {
    return {
      ok: false,
      message: err instanceof ApiError ? err.message : "Could not post your reply.",
    };
  }

  revalidatePath("/reviews");
  revalidatePath("/");
  return { ok: true, message: "Reply posted." };
}
