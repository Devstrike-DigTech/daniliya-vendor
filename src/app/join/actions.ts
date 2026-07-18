"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import { refreshSession } from "@/lib/session";
import type { ActionState } from "./action-state";

const messageOf = (err: unknown, fallback: string) =>
  err instanceof ApiError ? err.message : fallback;

/**
 * Submits the vendor application.
 *
 * WHY THERE IS NO SEPARATE `POST /onboarding/role` CALL:
 * `/onboarding/role` provisions an EMPTY vendor profile (businessName: "") and
 * immediately flips `/onboarding/status` to `step: "review"` — so if the
 * application POST that follows it ever failed, the user would be permanently
 * routed to the "under review" screen with a blank record and no way back to
 * the form. `POST /onboarding/vendor` sets the role itself
 * (OnboardingService.applyVendor), so this single call does both and leaves the
 * user a CUSTOMER — free to retry — if it is rejected.
 *
 * The endpoint takes EXACTLY two fields. Business type, address, city, website,
 * logo and description have nowhere to go in the API, so they are not collected
 * here rather than being collected and silently dropped.
 *
 * The role change makes the JWT in the cookie stale (it still says CUSTOMER),
 * so the token pair is rotated immediately; without that the first /vendor/*
 * request the dashboard makes returns 403.
 */
export async function submitVendorApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const businessName = String(formData.get("businessName") ?? "").trim();
  const productCategory = String(formData.get("productCategory") ?? "").trim();

  if (!businessName) return { error: "Enter the name of your business." };
  if (!productCategory) return { error: "Select the category you mainly sell in." };

  try {
    await apiFetch("/onboarding/vendor", {
      method: "POST",
      body: JSON.stringify({ businessName, productCategory }),
    });
  } catch (err) {
    return { error: messageOf(err, "Could not submit your application. Try again.") };
  }

  const refreshed = await refreshSession();
  if (!refreshed) {
    return {
      error:
        "Your application was submitted but your session could not be renewed. " +
        "Sign in again to see its status.",
    };
  }

  revalidatePath("/join", "layout");
  redirect("/join/review");
}

/**
 * Adds a payout account.
 *
 * The API resolves the account NAME server-side via a bank name-enquiry
 * provider, and that provider is not configured on this deployment — the
 * endpoint answers 503 "Bank verification is not configured correctly". That
 * error is surfaced verbatim; nothing is faked and no success is claimed.
 */
export async function addBankAccount(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const bankCode = String(formData.get("bankCode") ?? "").trim();
  const accountNumber = String(formData.get("accountNumber") ?? "").trim();

  if (!bankCode) return { error: "Select your bank." };
  if (!/^\d{10}$/.test(accountNumber)) {
    return { error: "Account number must be exactly 10 digits." };
  }

  try {
    await apiFetch("/me/bank-accounts", {
      method: "POST",
      body: JSON.stringify({ bankCode, accountNumber, isDefault: true }),
    });
  } catch (err) {
    return { error: messageOf(err, "Could not save that account.") };
  }

  revalidatePath("/join/payouts");
  return { error: null, notice: "Payout account saved." };
}
