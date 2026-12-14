"use client";

import React, { useState } from "react";
import { CheckCircle2, MapPin, ShieldCheck, Truck, X } from "lucide-react";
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={() => setIsPincodeOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-[12px] border border-[#E5E5E5] bg-white p-6 text-[#121212] shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F2EC] px-3 py-1 font-sans text-[10px] font-bold uppercase tracking-wider text-[#121212]">
              <Truck className="h-3 w-3" /> Pan-India Delivery
            </span>
            <h3 className="mt-2 font-serif text-2xl font-normal text-[#121212]">
              Check Delivery ETA
            </h3>
            <p className="mt-1 font-sans text-xs text-[#666666]">
              Enter your 6-digit Indian pincode for exact dispatch &amp; arrival time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPincodeOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#666666] hover:bg-[#F3F3F3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                type="text"
                maxLength={6}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value.replace(/\D/g, ""));
                  setError(null);
                }}
                placeholder="e.g. 400001"
                className="w-full rounded-[8px] border border-[#121212]/25 bg-white py-2.5 pl-10 pr-4 font-mono text-sm font-bold text-[#121212] focus:border-[#121212] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-[8px] bg-[#121212] px-5 py-2.5 font-sans text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#333333]"
            >
              Check
            </button>
          </div>
          {error && <p className="mt-2 text-xs font-medium text-[#C62828]">{error}</p>}
        </form>

        {deliveryEstimate && (
          <div className="mt-4 rounded-[8px] border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900">
            <div className="flex items-center gap-2 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                {deliveryEstimate.city} ({deliveryEstimate.pincode}) — {deliveryEstimate.eta}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-800">
              <ShieldCheck className="h-3 w-3" /> Free Pan-India Prepaid Delivery Verified
            </p>
          </div>
        )}

        <div className="mt-5">
          <p className="mb-2 font-sans text-[11px] font-bold uppercase tracking-wider text-[#666666]">
            Popular Metro Hubs
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c.pin}
                type="button"
                onClick={() => {
                  setInput(c.pin);
                  checkPincode(c.pin);
                  setIsPincodeOpen(false);
                }}
                className="rounded-[8px] border border-[#E8E5E2] bg-[#F7F6F4] px-2.5 py-2 text-left transition hover:border-[#121212]"
              >
                <span className="block text-xs font-semibold text-[#121212]">{c.label}</span>
                <span className="font-mono text-[10px] text-[#666666]">{c.pin}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
