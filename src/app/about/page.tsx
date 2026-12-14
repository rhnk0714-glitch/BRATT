"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND_QUOTES } from "@/data/quotes";
import { SITE_CONFIG } from "@/data/siteConfig";

export default function AboutManifestoPage() {
  return (
    <div className="bg-white text-[#121212]">
      {/* Warm-Cream Editorial Header */}
      <section className="border-b border-[#E5E5E5] bg-[#F6F2EC] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="font-sans text-[11px] font-bold uppercase tracking-[0.3em] text-[#666666]">
            HOUSE OF {SITE_CONFIG.name} // BRAND MANIFESTO
          </p>
          <h1 className="mt-4 font-serif text-4xl font-normal leading-tight text-[#121212] sm:text-5xl">
            Too heavy for basics. Too refined for noise.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-sans text-[15px] leading-relaxed text-[#121212]/75">
            {SITE_CONFIG.name} was founded on one refusal: refusing flimsy fast-fashion
            fabric pretending to be luxury streetwear. We craft 280 GSM combed jersey,
            480 GSM French terry, and structured outerwear engineered to command the room.
          </p>
        </div>
      </section>

      {/* Editorial Quote Cards */}
      <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8">
        <h2 className="text-center font-serif text-3xl font-normal text-[#121212]">
          The BRATT Creed
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {BRAND_QUOTES.map((q, idx) => (
            <div
              key={q.id}
              className="flex flex-col justify-between rounded-[12px] border border-[#E8E5E2] bg-white p-7 shadow-editorial-card transition hover:-translate-y-0.5 hover:shadow-editorial-hover"
            >
              <div>
                <div className="flex items-center justify-between font-sans text-[11px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#C62828]">{q.tag}</span>
                  <span className="text-[#888888]">
                    0{idx + 1}
                  </span>
                </div>
                <blockquote className="mt-4 font-serif text-2xl font-normal leading-snug text-[#121212]">
                  &ldquo;{q.quote}&rdquo;
                </blockquote>
              </div>
              <p className="mt-5 border-t border-[#E8E5E2] pt-3.5 font-sans text-xs text-[#666666]">
                {q.subtext}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#121212] px-8 py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#333333]"
          >
            Explore House of BRATT <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
