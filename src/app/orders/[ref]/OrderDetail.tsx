"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import Icon from "@/components/Icon";
import DatePicker from "@/components/DatePicker";
import {
  canShip,
  humanise,
  money,
  naira,
  shortDate,
  takeRatePct,
  type OrderStatus,
  type VendorOrderDetail,
} from "@/lib/vendor";
import { shipOrder, type ShipState } from "../actions";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
/** Card shell with the design's green bottom accent. */
const accentCard = "overflow-hidden rounded-2xl border border-ink/10 bg-white";

const STEPS = ["New", "Packed", "Shipped", "Delivered"] as const;

/** Which step the order is on (index into STEPS); -1 for cancelled/refunded. */
const stepIndex = (s: OrderStatus): number => {
  switch (s) {
    case "CONFIRMED":
      return 0;
    case "PROCESSING":
      return 1;
    case "SHIPPED":
      return 2;
    case "DELIVERED":
    case "COMPLETED":
      return 3;
    default:
      return -1; // CANCELLED / REFUNDED
  }
};

function Stepper({ status }: { status: OrderStatus }) {
  const current = stepIndex(status);
  if (current < 0) {
    return (
      <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
        This order is {humanise(status).toLowerCase()} — it will not be fulfilled.
      </div>
    );
  }
  return (
    <div className="mt-6 flex items-start">
      {STEPS.map((s, i) => {
        const done = i <= current;
        return (
          <div key={s} className="flex flex-1 flex-col items-center gap-2 text-center">
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : done ? "bg-brand" : "bg-ink/15"}`} />
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  done ? "bg-brand text-white" : "border border-ink/20 text-ink/45"
                }`}
              >
                {done ? <Icon name="check" size={16} /> : i + 1}
              </span>
              <span className={`h-0.5 flex-1 ${i === STEPS.length - 1 ? "opacity-0" : i < current ? "bg-brand" : "bg-ink/15"}`} />
            </div>
            <span className={`text-xs font-bold ${done ? "text-ink" : "text-ink/45"}`}>{s}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Courier + tracking form — the real "record despatch" action. */
function DespatchForm({ order }: { order: VendorOrderDetail }) {
  const shipped = Boolean(order.shipment);
  const [state, action, pending] = useActionState<ShipState, FormData>(
    shipOrder.bind(null, order.ref),
    null,
  );
  const [editing, setEditing] = useState(!shipped);
  const estimated = order.shipment?.estimatedDelivery ? order.shipment.estimatedDelivery.slice(0, 10) : "";

  return (
    <div className="mt-6 border-t border-ink/10 pt-5">
      {shipped && order.shipment && (
        <dl className="grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink/50">Courier</dt>
            <dd className="mt-1 text-sm font-bold">{order.shipment.courier}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/50">Tracking number</dt>
            <dd className="mt-1 text-sm font-bold">{order.shipment.trackingNumber ?? "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/50">Estimated delivery</dt>
            <dd className="mt-1 text-sm font-bold">
              {order.shipment.estimatedDelivery ? shortDate(order.shipment.estimatedDelivery) : "Not given"}
            </dd>
          </div>
        </dl>
      )}

      {state && (
        <p className={`mt-4 rounded-xl px-4 py-3 text-sm font-bold ${state.ok ? "border border-green-200 bg-green-50 text-green-700" : "border border-red-200 bg-red-50 text-red-600"}`}>
          {state.message}
        </p>
      )}

      {shipped && !editing && (
        <button
          onClick={() => setEditing(true)}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5"
        >
          <Icon name="settings" size={15} /> Correct despatch details
        </button>
      )}

      {editing && (
        <form action={action} className={shipped ? "mt-4" : ""}>
          <p className="font-bold">{shipped ? "Correct the despatch details" : "Record the despatch"}</p>
          <p className="mt-1 text-xs text-ink/50">
            {shipped
              ? "This updates the courier and tracking the buyer sees. The original despatch time is kept."
              : "This marks the order shipped and creates the tracking record the buyer sees on the storefront."}
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className={label} htmlFor="courier">Courier <span className="text-red-500">*</span></label>
              <input id="courier" name="courier" required maxLength={80} defaultValue={order.shipment?.courier ?? ""} placeholder="e.g. GIG Logistics" className={input} />
            </div>
            <div>
              <label className={label} htmlFor="trackingNumber">Tracking number</label>
              <input id="trackingNumber" name="trackingNumber" maxLength={120} defaultValue={order.shipment?.trackingNumber ?? ""} placeholder="Optional" className={input} />
            </div>
            <div>
              <label className={label} htmlFor="estimatedDelivery">Estimated delivery</label>
              <DatePicker id="estimatedDelivery" name="estimatedDelivery" defaultValue={estimated} className={input} disablePast placeholder="Select a date" />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button disabled={pending} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
              <Icon name="truck" size={15} />
              {pending ? "Saving…" : shipped ? "Update despatch details" : "Mark as despatched"}
            </button>
            {shipped && (
              <button type="button" onClick={() => setEditing(false)} className="rounded-xl border border-ink/15 px-5 py-3 text-sm font-bold transition-colors hover:bg-ink/5">
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

const PAY_STATUS_STYLE: Record<string, string> = {
  PAID: "bg-green-100 text-green-700",
  PENDING: "bg-amber-100 text-amber-700",
  FAILED: "bg-red-50 text-red-600",
  REFUNDED: "bg-red-50 text-red-600",
};

export default function OrderDetail({
  order,
  takeRateBps,
}: {
  order: VendorOrderDetail;
  takeRateBps: number;
}) {
  const subtotal = money(order.vendorSubtotal);
  const commission = Math.round((subtotal * takeRateBps) / 10000);
  const net = subtotal - commission;
  const shippable = canShip(order.status);

  const addressLines = order.deliveryAddress
    ? Object.values(order.deliveryAddress).filter(Boolean)
    : [];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5"
        >
          <Icon name="chevron-left" size={16} /> Go back
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5"
        >
          <Icon name="receipt" size={16} /> Print invoice
        </button>
      </div>

      <div className="mt-5">
        <h1 className="text-2xl font-bold sm:text-[28px]">Order {order.ref}</h1>
        <p className="mt-1 text-sm text-ink/55">
          Placed {shortDate(order.placedAt)} · {order.channel.toLowerCase()} channel
        </p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex flex-col gap-6">
          {/* Fulfilment + stepper */}
          <div className={accentCard}>
            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-ink/50">Order fulfilment</p>
                  <p className="text-[17px] font-bold">{humanise(order.fulfilmentMode)}</p>
                </div>
              </div>
              <Stepper status={order.status} />
              {shippable ? (
                <DespatchForm order={order} />
              ) : stepIndex(order.status) >= 0 ? (
                <p className="mt-6 border-t border-ink/10 pt-5 text-sm text-ink/55">
                  Nothing to despatch — this order is {humanise(order.status).toLowerCase()}.
                </p>
              ) : null}
            </div>
            <span aria-hidden className="block h-1 w-full bg-brand" />
          </div>

          {/* Items + net payout */}
          <div className={accentCard}>
            <div className="p-6">
              <p className="font-bold">Items</p>
              <div className="mt-4 space-y-4">
                {order.items.map((it) => (
                  <div key={it.slug} className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink/5">
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={it.image} alt={it.title} className="h-full w-full object-cover" />
                      ) : (
                        <Icon name="package" size={18} className="text-ink/30" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">{it.title}</p>
                      <p className="text-xs text-ink/50">Qty {it.quantity} · {naira(money(it.unitPrice))} each</p>
                    </div>
                    <p className="font-bold">{naira(money(it.lineTotal))}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-ink/55">Subtotal</span>
                  <span className="font-bold">{naira(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink/55">Daniliya commission ({takeRatePct(takeRateBps)}%)</span>
                  <span className="font-bold text-red-500">−{naira(commission)}</span>
                </div>
                <div className="flex justify-between border-t border-ink/10 pt-2 text-[15px]">
                  <span className="font-bold">Your net payout</span>
                  <span className="font-bold text-brand">{naira(net)}</span>
                </div>
              </div>
              <p className="mt-3 text-xs text-ink/45">
                Your share only, not what the customer paid — delivery and tax are charged and kept at platform level.
              </p>
            </div>
            <span aria-hidden className="block h-1 w-full bg-brand" />
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          <div className={accentCard}>
            <div className="p-6">
              <p className="flex items-center gap-2 text-sm text-ink/50"><Icon name="user" size={15} /> Customer</p>
              <p className="mt-3 text-[17px] font-bold">{order.contact?.fullName ?? order.customerName ?? "—"}</p>
              {order.contact?.email && <p className="text-sm text-ink/55">{order.contact.email}</p>}
            </div>
            <span aria-hidden className="block h-1 w-full bg-brand" />
          </div>

          <div className={accentCard}>
            <div className="p-6">
              <p className="flex items-center gap-2 text-sm text-ink/50"><Icon name="pin" size={15} /> Delivery</p>
              {order.contact?.fullName && <p className="mt-3 text-sm font-bold">{order.contact.fullName}</p>}
              {addressLines.length > 0 ? (
                <div className="mt-1 text-sm leading-relaxed text-ink/70">
                  {addressLines.map((l, i) => <p key={i}>{l}</p>)}
                </div>
              ) : (
                <p className="mt-3 text-sm text-ink/45">No delivery address on this order.</p>
              )}
              {order.contact?.phone && <p className="mt-1 text-sm text-ink/70">{order.contact.phone}</p>}
              {order.notes && (
                <p className="mt-3 rounded-xl bg-ink/[0.04] px-3 py-2 text-sm text-ink/70">Note: {order.notes}</p>
              )}
            </div>
            <span aria-hidden className="block h-1 w-full bg-brand" />
          </div>

          {order.payment && (
            <div className={accentCard}>
              <div className="p-6">
                <p className="flex items-center gap-2 text-sm text-ink/50"><Icon name="wallet" size={15} /> Payment</p>
                <p className="mt-3 text-[17px] font-bold">{humanise(order.payment.method)}</p>
                {order.payment.reference && (
                  <p className="text-sm text-ink/50">{order.payment.reference}</p>
                )}
                <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${PAY_STATUS_STYLE[order.payment.status] ?? "bg-ink/8 text-ink/55"}`}>
                  {humanise(order.payment.status)}
                </span>
              </div>
              <span aria-hidden className="block h-1 w-full bg-brand" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
