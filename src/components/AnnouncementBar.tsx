"use client";

import React, { useState } from "react";
import { Check, Copy, Flame, Sparkles, Zap } from "lucide-react";
import { COUPONS } from "@/data/coupons";
import { useStore } from "@/context/StoreContext";

export function AnnouncementBar() {
  const { showToast } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string, desc: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Copied Code: ${code}`, `${desc} — apply in Bag`, "gold");
    setTimeout(() => setCopiedCode(null), 2200);
  };

  return (
    <div className="relative z-50 w-full border-b border-white/10 bg-gradient-to-r from-[#5B0E1D] via-[#E11D48] to-[#6A0F28] text-cream">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
        <div className="flex items-center gap-2 font-medium tracking-wide">
          <Flame className="h-3.5 w-3.5 shrink-0 fill-gold text-gold" />
          <span className="font-bold uppercase tracking-wider">
            DROP &apos;26 ARCHIVE LIVE: UP TO 48% OFF + FREE PAN-INDIA EXPRESS
          </span>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {COUPONS.slice(0, 2).map((coupon) => {
            const isCopied = copiedCode === coupon.code;
            return (
              <button
                key={coupon.code}
                type="button"
                onClick={() => handleCopy(coupon.code, coupon.description)}
                className="group inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-obsidian/45 px-2.5 py-0.5 font-mono text-[11px] font-bold text-cream backdrop-blur-sm transition hover:border-gold hover:bg-obsidian/80"
                title={`Click to copy ${coupon.code}`}
              >
                <Sparkles className="h-3 w-3 text-gold" />
                <span>{coupon.label}:</span>
                <span className="text-gold">{coupon.code}</span>
                {isCopied ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-2.5 w-2.5 opacity-60 transition group-hover:opacity-100" />
                )}
              </button>
            );
          })}
          <span className="inline-flex items-center gap-1 rounded-full bg-cream/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cream">
            <Zap className="h-3 w-3 text-gold" />
            480 GSM VERIFIED
          </span>
        </div>
      </div>
    </div>
  );
}
