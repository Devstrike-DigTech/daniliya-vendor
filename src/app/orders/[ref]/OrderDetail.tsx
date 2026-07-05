"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { naira, vendor, type Order, type OrderStatus } from "@/lib/dashboard";

const FLOW: OrderStatus[] = ["New", "Confirmed", "Packed", "Shipped", "Delivered"];
const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  New: "Confirm Order",
  Confirmed: "Mark as Packed",
  Packed: "Mark as Shipped",
  Shipped: "Mark as Delivered",
};

export default function OrderDetail({ order }: { order: Order }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const cancelled = status === "Cancelled";
  const currentIdx = cancelled ? -1 : FLOW.indexOf(status);

  const commission = Math.round(order.subtotal * (vendor.commission / 100));
  const net = order.subtotal - commission;

  const advance = () => {
    const i = FLOW.indexOf(status);
    if (i >= 0 && i < FLOW.length - 1) setStatus(FLOW[i + 1]);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/orders" className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5">
          <Icon name="chevron-left" size={16} /> Go back
        </Link>
        <button className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-ink/5">
          <Icon name="receipt" size={15} /> Print Invoice
        </button>
      </div>

      <div className="mt-5">
        <h1 className="text-2xl font-bold sm:text-[28px]">Order {order.ref}</h1>
        <p className="mt-1 text-sm text-ink/55">Placed {order.date} · {order.channel.toLowerCase()} channel</p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
        {/* Left */}
        <div className="flex flex-col gap-6">
          {/* Fulfilment */}
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-ink/50">Order fulfilment</p>
                <p className="text-[17px] font-bold">{order.fulfilment}</p>
              </div>
              {cancelled ? (
                <span className="rounded-full bg-red-500/12 px-3 py-1.5 text-xs font-bold text-red-600">Cancelled</span>
              ) : NEXT_LABEL[status] ? (
                <button onClick={advance} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
                  <Icon name="check" size={15} /> {NEXT_LABEL[status]}
                </button>
              ) : (
                <span className="rounded-full bg-green-600/12 px-3 py-1.5 text-xs font-bold text-green-700">Delivered</span>
              )}
            </div>

            <div className="mt-6 flex items-start justify-between gap-2">
              {FLOW.map((s, i) => {
                const done = i <= currentIdx;
                return (
                  <div key={s} className="flex flex-1 flex-col items-center gap-2 text-center">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                      done ? "bg-brand text-white" : "border-2 border-ink/15 text-ink/40"
                    }`}>
                      {done ? <Icon name="check" size={16} /> : i + 1}
                    </span>
                    <span className={`text-xs font-bold ${done ? "text-ink" : "text-ink/40"}`}>{s}</span>
                  </div>
                );
              })}
            </div>
            {!cancelled && (
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(currentIdx / (FLOW.length - 1)) * 100}%` }} />
              </div>
            )}
          </div>

          {/* Items */}
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="font-bold">Items</p>
            <div className="mt-4 space-y-4">
              {order.items.map((it) => (
                <div key={it.name} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">{it.name}</p>
                    <p className="text-xs text-ink/50">Qty {it.qty} · {naira(it.unitPrice)} each</p>
                  </div>
                  <p className="font-bold">{naira(it.qty * it.unitPrice)}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between"><span className="text-ink/55">Subtotal</span><span className="font-bold">{naira(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-ink/55">Daniliya commission ({vendor.commission}%)</span><span className="font-bold text-red-500">−{naira(commission)}</span></div>
              <div className="flex justify-between border-t border-ink/10 pt-2 text-[15px]"><span className="font-bold">Your net payout</span><span className="font-bold text-brand">{naira(net)}</span></div>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="flex items-center gap-2 text-sm text-ink/50"><Icon name="user" size={15} /> Customer</p>
            <p className="mt-3 text-[17px] font-bold">{order.customer.name}</p>
            <p className="text-sm text-ink/55">{order.customer.city}, Nigeria</p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="flex items-center gap-2 text-sm text-ink/50"><Icon name="pin" size={15} /> Delivery</p>
            <p className="mt-3 text-sm font-bold">{order.customer.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink/60">{order.customer.address}</p>
            <p className="mt-1 text-sm text-ink/60">{order.customer.phone}</p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <p className="flex items-center gap-2 text-sm text-ink/50"><Icon name="bank" size={15} /> Payment</p>
            <p className="mt-3 text-sm font-bold">{order.payment.method}</p>
            <p className="mt-1 inline-flex rounded-full bg-green-600/12 px-2.5 py-1 text-xs font-bold text-green-700">{order.payment.status}</p>
          </div>
        </div>
      </div>
    </>
  );
}
