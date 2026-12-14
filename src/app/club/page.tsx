"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CLUB_PLANS } from "@/data/siteConfig";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

export default function ClubPage() {
  const { isClubMember, selectedClubPlan, toggleClubPass } = useStore();

  return (
    <div className="bg-white text-[#121212]">
      <section className="border-b border-[#E5E5E5] bg-[#F6F2EC] py-16">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="font-sans text-[11px] font-bold uppercase tracking-[0.3em] text-[#666666]">
            THE BRATT CIRCLE
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal text-[#121212] sm:text-5xl">
            Private access &amp; member pricing
          </h1>
          <p className="mx-auto mt-3 max-w-xl font-sans text-sm text-[#666666]">
            Activate your membership pass for early drop invitations, priority dispatch,
            and exclusive seasonal offers.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {CLUB_PLANS.map((plan) => {
            const active = isClubMember && selectedClubPlan?.id === plan.id;
            const isPopular = Boolean(plan.badge);
            return (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between rounded-[14px] border p-7",
                  isPopular
                    ? "border-[#242833] bg-[#242833] text-white shadow-editorial-hover"
                    : "border-[#E8E5E2] bg-white text-[#121212] shadow-editorial-card"
                )}
              >
                <div>
                  <span
                    className={cn(
                      "font-sans text-[11px] font-bold uppercase tracking-[0.2em]",
                      isPopular ? "text-white/75" : "text-[#666666]"
                    )}
                  >
                    {plan.duration}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-normal">
                    {plan.name}
                  </h2>
                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="font-sans text-3xl font-bold">
                      Rs. {plan.price.toFixed(2)}
                    </span>
                    <span className="text-sm opacity-60 line-through">
                      Rs. {plan.mrp.toFixed(2)}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-2.5 border-t border-current/15 pt-5 font-sans text-xs">
                    {plan.perks.map((perk, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => toggleClubPass(plan.id)}
                  className={cn(
                    "mt-8 w-full rounded-[8px] py-3.5 font-sans text-xs font-bold uppercase tracking-wider transition",
                    active
                      ? "bg-emerald-600 text-white"
                      : isPopular
                      ? "bg-white text-[#121212] hover:bg-[#F6F2EC]"
                      : "bg-[#121212] text-white hover:bg-[#333333]"
                  )}
                >
                  {active ? "Active ✓" : `Activate — Rs. ${plan.price.toFixed(2)}`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#121212] px-7 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-[#121212] hover:bg-[#121212] hover:text-white"
          >
            Shop All Drops <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
