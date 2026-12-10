"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Crown,
  Flame,
  Gift,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import { CLUB_PLANS } from "@/data/siteConfig";
import { useStore } from "@/context/StoreContext";
import { cn, formatINR } from "@/lib/utils";

export default function ClubPage() {
  const { isClubMember, selectedClubPlan, toggleClubPass } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-[#1F170A] via-obsidian-card to-[#280B14] p-8 text-center sm:p-14">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-4 py-1 font-mono text-xs font-extrabold uppercase tracking-widest text-gold">
          <Crown className="h-4 w-4" /> THE BRATT CLUB // VIP LOYALTY PASS
        </span>

        <h1 className="mx-auto mt-5 max-w-3xl font-display text-3xl font-extrabold uppercase leading-tight text-cream sm:text-5xl">
          JUST ADD THE PASS TO YOUR BAG TO BROWSE AT{" "}
          <span className="text-gold">VIP MEMBER PRICES.</span>
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-300">
          One pass pays for itself on your very first 480 GSM hoodie. Slash an extra 12–18% off
          every drop across the entire site, unlock ₹0-minimum Free Priority Dispatch, and enter
          limited drops 2 hours before public launch.
        </p>

        {/* 4 Benefit Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Flame,
              title: "BIG MEMBER DISCOUNTS",
              desc: "Instant extra 12–18% off on top of ongoing Drop '26 sale prices.",
            },
            {
              icon: Truck,
              title: "FREE EXPRESS DELIVERY",
              desc: "₹0 shipping fee and 24h priority dispatch on every order, no minimum.",
            },
            {
              icon: Zap,
              title: "2-HOUR EARLY ACCESS",
              desc: "Shop numbered limited hoodies and Sneaker Lab drops before public sell-out.",
            },
            {
              icon: Gift,
              title: "VAULT BIRTHDAY DROP",
              desc: "Exclusive ₹300 annual birthday archive credit + members-only colorways.",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="rounded-2xl border border-gold/25 bg-obsidian/70 p-4 backdrop-blur-md"
            >
              <b.icon className="h-5 w-5 text-gold" />
              <h3 className="mt-3 font-display text-xs font-extrabold uppercase text-cream">
                {b.title}
              </h3>
              <p className="mt-1 text-xs text-gray-400">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tier Pricing Cards */}
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {CLUB_PLANS.map((plan) => {
          const active = isClubMember && selectedClubPlan?.id === plan.id;
          const isPopular = Boolean(plan.badge);
          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-3xl border p-8 transition",
                isPopular
                  ? "border-gold bg-gradient-to-b from-gold/15 to-obsidian-card shadow-2xl shadow-gold/10"
                  : "border-obsidian-border bg-obsidian-card"
              )}
            >
              {plan.badge && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-gold px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase text-obsidian">
                  {plan.badge}
                </span>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                    {plan.duration} ACCESS
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-400">
                    SAVE {plan.savePercent}%
                  </span>
                </div>

                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase text-cream">
                  {plan.name}
                </h2>

                <div className="mt-4 flex items-baseline gap-3 font-mono">
                  <span className="text-4xl font-extrabold text-cream">
                    {formatINR(plan.price)}
                  </span>
                  <span className="text-base text-gray-500 line-through">
                    {formatINR(plan.mrp)}
                  </span>
                  <span className="text-xs text-gray-400">/ {plan.duration}</span>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-obsidian-border pt-5 text-xs text-gray-200">
                  {plan.perks.map((perk, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => toggleClubPass(plan.id)}
                className={cn(
                  "mt-8 flex w-full items-center justify-center gap-2 rounded-xl py-4 font-display text-xs font-extrabold uppercase tracking-wider transition",
                  active
                    ? "border border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : isPopular
                    ? "bg-gold text-obsidian hover:bg-gold-light"
                    : "bg-cream text-obsidian hover:bg-gold"
                )}
              >
                <Sparkles className="h-4 w-4" />
                {active
                  ? "Pass Active In Your Bag ✓ (Click to Remove)"
                  : `Activate ${plan.duration} Pass — ${formatINR(plan.price)}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-xl bg-crimson px-8 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/25 hover:bg-crimson-bright"
        >
          Shop Drop &apos;26 With Member Pricing <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
