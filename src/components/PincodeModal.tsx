"use client";

import React, { useState } from "react";
import { CheckCircle2, MapPin, ShieldCheck, Truck, X, Zap } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const QUICK_CITIES = [
  { label: "Mumbai", pin: "400001" },
  { label: "New Delhi", pin: "110001" },
  { label: "Bengaluru", pin: "560001" },
  { label: "Pune", pin: "411001" },
  { label: "Hyderabad", pin: "500001" },
  { label: "Chandigarh", pin: "160017" },
];

export function PincodeModal() {
  const { isPincodeOpen, setIsPincodeOpen, pincode, deliveryEstimate, checkPincode } =
    useStore();
  const [input, setInput] = useState(pincode);
  const [error, setError] = useState<string | null>(null);

  if (!isPincodeOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkPincode(input);
    if (!res.success) {
      setError(res.message);
    } else {
      setError(null);
      setIsPincodeOpen(false);
    }
  };

  const handleQuickSelect = (pin: string) => {
    setInput(pin);
    checkPincode(pin);
    setError(null);
    setIsPincodeOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div
        className="fixed inset-0"
        onClick={() => setIsPincodeOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-obsidian-border bg-obsidian-card p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-crimson/40 bg-crimson/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-crimson-bright">
              <Truck className="h-3 w-3" /> PAN-INDIA DISPATCH
            </span>
            <h3 className="mt-2 font-display text-xl font-extrabold uppercase text-cream">
              Check Express Delivery
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Enter your 6-digit Indian pincode for exact ETA &amp; Express Dispatch eligibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPincodeOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-border text-gray-400 hover:text-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-crimson" />
              <input
                type="text"
                maxLength={6}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value.replace(/\D/g, ""));
                  setError(null);
                }}
                placeholder="e.g. 400001"
                className="w-full rounded-xl border border-obsidian-border bg-obsidian py-3 pl-10 pr-4 font-mono text-sm font-bold text-cream placeholder:text-gray-500 focus:border-crimson focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-crimson px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-cream transition hover:bg-crimson-bright"
            >
              Check
            </button>
          </div>
          {error && <p className="mt-2 text-xs font-medium text-crimson-bright">{error}</p>}
        </form>

        {deliveryEstimate && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Active: {deliveryEstimate.city} ({deliveryEstimate.pincode})
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-gray-300">
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3 w-3 text-gold" /> ETA: {deliveryEstimate.eta}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-400" /> Direct UPI &amp; Express Verified
              </span>
            </div>
          </div>
        )}

        <div className="mt-5">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Popular Metro Hubs
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c.pin}
                type="button"
                onClick={() => handleQuickSelect(c.pin)}
                className="rounded-xl border border-obsidian-border bg-obsidian px-2.5 py-2 text-left transition hover:border-gold"
              >
                <span className="block text-xs font-bold text-cream">{c.label}</span>
                <span className="font-mono text-[10px] text-gray-400">{c.pin}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
