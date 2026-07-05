"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import PasswordField from "@/components/PasswordField";
import { vendor, notificationPrefs } from "@/lib/dashboard";

const TABS = ["Personal & KYC", "Security", "Notifications"] as const;
const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
const card = "rounded-2xl border border-ink/10 bg-white p-6";

export default function ProfileTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Personal & KYC");

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Profile &amp; KYC</h1>
      <p className="mt-1 text-sm text-ink/55">Keep your business details current so payouts and orders run smoothly.</p>

      <div className="mt-6 flex gap-1 rounded-2xl bg-ink/5 p-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
              tab === t ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Personal & KYC" && (
        <div className={`mt-6 ${card}`}>
          <p className="font-bold">Personal</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div><label className={label}>Full name</label><input className={input} defaultValue={vendor.fullName} /></div>
            <div><label className={label}>Email</label><input className={input} defaultValue={vendor.email} /></div>
            <div><label className={label}>Phone</label><input className={input} defaultValue={vendor.phone} /></div>
          </div>

          <p className="mt-6 font-bold">Business</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Business name</label><input className={input} defaultValue={vendor.businessName} /></div>
            <div><label className={label}>Primary category</label><input className={input} defaultValue={vendor.category} /></div>
            <div><label className={label}>City</label><input className={input} defaultValue={vendor.city} /></div>
            <div><label className={label}>Website</label><input className={input} defaultValue={vendor.website} /></div>
            <div className="sm:col-span-2"><label className={label}>Business address</label><input className={input} defaultValue={vendor.address} /></div>
          </div>

          <p className="mt-6 font-bold">Bank account</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div><label className={label}>Bank</label><input className={input} defaultValue={vendor.bank.name} /></div>
            <div><label className={label}>Account number</label><input className={input} defaultValue={vendor.bank.masked} /></div>
            <div><label className={label}>Account name</label><input className={`${input} bg-ink/[0.03] text-ink/70`} defaultValue={vendor.bank.accountName} readOnly /></div>
          </div>

          <button className="mt-6 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">Save Details</button>
        </div>
      )}

      {tab === "Security" && (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <div className={card}>
            <p className="font-bold">Change password</p>
            <div className="mt-4 space-y-4">
              <div><label className={label}>Current password</label><PasswordField placeholder="Current password" /></div>
              <div><label className={label}>New password</label><PasswordField placeholder="At least 8 characters" /></div>
              <div><label className={label}>Confirm new password</label><PasswordField placeholder="Repeat new password" /></div>
              <button className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">Save Password</button>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <div className={card}>
              <div className="flex items-center justify-between gap-4">
                <div><p className="font-bold">Two-factor authentication</p><p className="mt-1 text-sm text-ink/55">Add an extra layer of security.</p></div>
                <button className="shrink-0 rounded-xl border border-brand px-5 py-2.5 text-sm font-bold text-brand transition-colors hover:bg-brand/10">Enable</button>
              </div>
            </div>
            <div className={card}>
              <div className="flex items-center justify-between gap-4">
                <div><p className="font-bold">Active sessions</p><p className="mt-1 text-sm text-ink/55">Devices signed in to your account.</p></div>
                <button className="shrink-0 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5">Manage</button>
              </div>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="font-bold text-red-600">Danger zone</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href="/login" className="rounded-xl border border-red-300 px-5 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-100">Log out</a>
                <button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90">Close my account</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "Notifications" && (
        <div className={`mt-6 ${card}`}>
          <p className="font-bold">Notifications</p>
          <p className="text-sm text-ink/50">Choose how Daniliya keeps you in the loop.</p>
          <div className="mt-4 divide-y divide-ink/10">
            {notificationPrefs.map(([t, d, on]) => (
              <label key={t} className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
                <span>
                  <span className="block text-sm font-bold">{t}</span>
                  <span className="block text-xs text-ink/50">{d}</span>
                </span>
                <input type="checkbox" defaultChecked={on} className="peer sr-only" />
                <span className="relative h-6 w-11 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5" />
              </label>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
