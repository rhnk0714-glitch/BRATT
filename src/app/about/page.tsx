"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Flame, Layers, Quote, Shield } from "lucide-react";
import { BRAND_QUOTES } from "@/data/quotes";
import { SITE_CONFIG } from "@/data/siteConfig";
import { QuoteMarquee } from "@/components/QuoteMarquee";

export default function AboutManifestoPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-obsidian-border bg-bratt-grid py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-crimson/40 bg-crimson/10 px-3.5 py-1 font-mono text-xs font-extrabold uppercase tracking-widest text-crimson-bright">
            <Flame className="h-3.5 w-3.5" /> THE BRATT MANIFESTO // EST. INDIA
          </span>
          <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.98] text-cream sm:text-6xl">
            TOO HEAVY FOR BASICS.{" "}
            <span className="text-crimson">TOO LOUD FOR SILENCE.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {SITE_CONFIG.name} was born from one refusal: refusing flimsy 160 GSM fast-fashion
            rags pretending to be streetwear. We engineer 260 GSM combed Supima tees, 480 GSM
            double-brushed French Terry armor, and sculpted Sneaker Lab silhouettes built to
            own every room you walk into.
          </p>
        </div>
      </section>

      <QuoteMarquee variant="cream" />

      {/* All Imperative Quotes Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-10">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
            WORDS STITCHED IN EVERY HEM
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold uppercase text-cream sm:text-4xl">
            THE IMPERATIVE QUOTE ARCHIVE
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {BRAND_QUOTES.map((q, idx) => (
            <div
              key={q.id}
              className="flex flex-col justify-between rounded-3xl border border-obsidian-border bg-obsidian-card p-8 transition hover:-translate-y-1 hover:border-crimson"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-crimson/15 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-crimson-bright">
                    {q.tag}
                  </span>
                  <span className="font-mono text-xs text-gray-500">
                    CREED #{String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <blockquote className="mt-5 font-display text-2xl font-extrabold uppercase leading-snug text-cream">
                  &ldquo;{q.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-obsidian-border pt-4">
                <p className="text-xs text-gray-400">{q.subtext}</p>
                <Quote className="h-5 w-5 shrink-0 text-gold" />
              </div>
            </div>
          ))}
        </div>

        {/* 3 Craft Pillars */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Layers,
              title: "480 GSM Architectural Drape",
              desc: "Our hoodies hold their boxy shoulder line wash after wash — zero sagging, zero pilling.",
            },
            {
              icon: Shield,
              title: "Numbered Small-Batch Runs",
              desc: "We produce limited drops rather than mass-market uniform racks. When an archive vaults, it stays vaulted.",
            },
            {
              icon: Flame,
              title: "Homegrown Indian Craft",
              desc: "Milled, cut, puff-printed, and dispatched from our Indian studios straight to 19,000+ pincodes.",
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-obsidian-border bg-obsidian-card p-6"
            >
              <pillar.icon className="h-6 w-6 text-crimson-bright" />
              <h3 className="mt-4 font-display text-base font-extrabold uppercase text-cream">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-400">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-crimson px-8 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/25 hover:bg-crimson-bright"
          >
            Wear The Manifesto — Shop Drop &apos;26 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
