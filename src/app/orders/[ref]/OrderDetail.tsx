"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import Icon from "@/components/Icon";
import DatePicker from "@/components/DatePicker";
import {
  ORDER_STATUS_STYLE,
  canShip,
  humanise,
  money,
  naira,
  shortDate,
  takeRatePct,
  type VendorOrderDetail,
} from "@/lib/vendor";
import { shipOrder, type ShipState } from "../actions";

const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";

/**
 * The despatch form. Courier is required; tracking number and estimated
 * delivery are optional. On an already-shipped order this becomes an edit of
 * the existing details — the API keeps the original despatch time.
 */
function DespatchForm({ order }: { order: VendorOrderDetail }) {
  const shipped = Boolean(order.shipment);
  const [state, action, pending] = useActionState<ShipState, FormData>(
    shipOrder.bind(null, order.ref),
    null,
  );
  const [editing, setEditing] = useState(!shipped);

  const estimated = order.shipment?.estimatedDelivery
    ? order.shipment.estimatedDelivery.slice(0, 10)
    : "";

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-ink/50">Fulfilment</p>
          <p className="text-[17px] font-bold">
            {shipped ? "Despatched" : "Awaiting despatch"} ·{" "}
            {humanise(order.fulfilmentMode)}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ${ORDER_STATUS_STYLE[order.status] ?? "bg-ink/10 text-ink/55"}`}
        >
          {humanise(order.status)}
        </span>
      </div>

      {shipped && order.shipment && (
        <dl className="mt-5 grid gap-4 border-t border-ink/10 pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink/50">Courier</dt>
            <dd className="mt-1 text-sm font-bold">{order.shipment.courier}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/50">Tracking number</dt>
            <dd className="mt-1 text-sm font-bold">
              {order.shipment.trackingNumber ?? "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink/50">Estimated delivery</dt>
            <dd className="mt-1 text-sm font-bold">
              {order.shipment.estimatedDelivery
                ? shortDate(order.shipment.estimatedDelivery)
                : "Not given"}
            </dd>
          </div>
          <div className="sm:col-span-3">
            <p className="text-xs text-ink/50">
              Despatched {shortDate(order.shippedAt)}. The buyer sees these details on
              the storefront tracking page.
            </p>
          </div>
        </dl>
      )}

      {state && (
        <p
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-bold ${
            state.ok
              ? "border border-green-200 bg-green-50 text-green-700"
              : "border border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}

      {shipped && !editing && (
        <button
          onClick={() => setEditing(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5"
        >
          <Icon name="settings" size={15} /> Correct despatch details
        </button>
      )}

      {editing && (
        <form action={action} className="mt-5 border-t border-ink/10 pt-5">
          <p className="font-bold">
            {shipped ? "Correct the despatch details" : "Record the despatch"}
          </p>
          <p className="mt-1 text-xs text-ink/50">
            {shipped
              ? "This updates the courier and tracking the buyer sees. The original despatch time is kept."
              : "This marks the order shipped and creates the tracking record the buyer sees on the storefront."}
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className={label} htmlFor="courier">
                Courier <span className="text-red-500">*</span>
              </label>
              <input
                id="courier"
                name="courier"
                required
                maxLength={80}
                defaultValue={order.shipment?.courier ?? ""}
                placeholder="e.g. GIG Logistics"
                className={input}
              />
            </div>
            <div>
              <label className={label} htmlFor="trackingNumber">
                Tracking number
              </label>
              <input
                id="trackingNumber"
                name="trackingNumber"
                maxLength={120}
                defaultValue={order.shipment?.trackingNumber ?? ""}
                placeholder="Optional"
                className={input}
              />
            </div>
            <div>
              <label className={label} htmlFor="estimatedDelivery">
                Estimated delivery
              </label>
              <DatePicker
                id="estimatedDelivery"
                name="estimatedDelivery"
                defaultValue={estimated}
                className={input}
                disablePast
                placeholder="Select a date"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Icon name="truck" size={15} />
              {pending
                ? "Saving…"
                : shipped
                  ? "Update despatch details"
                  : "Mark as despatched"}
            </button>
            {shipped && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-ink/15 px-5 py-3 text-sm font-bold transition-colors hover:bg-ink/5"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* There is no endpoint to mark an order DELIVERED — the buyer-facing
          status stops at SHIPPED — so no such button is offered. */}
    </div>
  );
}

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

  const address = order.deliveryAddress
    ? Object.values(order.deliveryAddress).filter(Boolean).join(", ")
    : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5"
        >
          <Icon name="chevron-left" size={16} /> Go back
        </Link>
        {/* "Print invoice" is gone — there is no invoice endpoint. */}
      </div>

      <div className="mt-5">
        <h1 className="text-2xl font-bold sm:text-[28px]">Order {order.ref}</h1>
        <p className="mt-1 text-sm text-ink/55">
          Placed {shortDate(order.placedAt)}
          {order.confirmedAt ? ` · confirmed ${shortDate(order.confirmedAt)}` : ""}
        </p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex flex-col gap-6">
          {shippable ? (
            <DespatchForm order={order} />
          ) : (
            <div className="rounded-2xl border border-ink/10 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-ink/50">Fulfilment</p>
                  <p className="text-[17px] font-bold">Nothing to despatch</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${ORDER_STATUS_STYLE[order.status] ?? "bg-ink/10 text-ink/55"}`}
                >
                  {humanise(order.status)}
                </span>
              </div>
              <p className="mt-4 text-sm text-ink/55">
                This order is {humanise(order.status).toLowerCase()}, so it can&apos;t be
                shipped.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="font-bold">Your items on this order</p>
            <div className="mt-4 space-y-4">
              {order.items.map((it) => (
                <div key={it.slug} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">{it.title}</p>
                    <p className="text-xs text-ink/50">
                      Qty {it.quantity} · {naira(money(it.unitPrice))} each
                    </p>
                  </div>
                  <p className="font-bold">{naira(money(it.lineTotal))}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink/55">Your lines subtotal</span>
                <span className="font-bold">{naira(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/55">
                  Daniliya commission ({takeRatePct(takeRateBps)}%)
                </span>
                <span className="font-bold text-red-500">−{naira(commission)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-2 text-[15px]">
                <span className="font-bold">Your net earnings</span>
                <span className="font-bold text-brand">{naira(net)}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink/45">
              This is your share only, not what the customer paid — delivery and tax are
              charged and kept at platform level.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="flex items-center gap-2 text-sm text-ink/50">
              <Icon name="user" size={15} /> Customer
            </p>
            <p className="mt-3 text-[17px] font-bold">
              {order.contact?.fullName ?? order.customerName ?? "—"}
            </p>
            {order.contact?.email && (
              <p className="text-sm text-ink/55">{order.contact.email}</p>
            )}
            {order.contact?.phone && (
              <p className="text-sm text-ink/55">{order.contact.phone}</p>
            )}
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="flex items-center gap-2 text-sm text-ink/50">
              <Icon name="pin" size={15} /> Delivery
            </p>
            {address ? (
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{address}</p>
            ) : (
              <p className="mt-3 text-sm text-ink/45">No delivery address on this order.</p>
            )}
            {order.notes && (
              <p className="mt-3 rounded-xl bg-ink/[0.04] px-3 py-2 text-sm text-ink/70">
                Note from the buyer: {order.notes}
              </p>
            )}
          </div>

          {/* The payment card is gone — the vendor endpoints expose no payment
              method or payment status. An order only reaches this list once it
              is paid. */}
        </div>
      </div>
    </>
  );
}
