"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { BRAND_QUOTES } from "@/data/quotes";

export function ManifestoSection() {
  const featured = BRAND_QUOTES.slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-cream py-20 text-obsidian">
      {/* Subtle architectural background watermark */}
      <div className="pointer-events-none absolute -right-10 -top-8 select-none font-display text-[11rem] font-extrabold uppercase leading-none tracking-tighter text-obsidian/[0.04] sm:text-[16rem]">
        BRATT
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b-2 border-obsidian/15 pb-10 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-obsidian px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-cream">
              IMPERATIVE ETHOS // THE BRATT CREED
            </span>
            <h2 className="mt-4 max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.03] tracking-tight sm:text-5xl">
              WE DON&apos;T DESIGN FOR APPROVAL. WE ENGINEER{" "}
              <span className="text-crimson">PRESENCE.</span>
            </h2>
          </div>

          <Link
            href="/about"
            className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-obsidian bg-transparent px-6 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-obsidian hover:text-cream"
          >
            Read Full Manifesto <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 4 Imperative Editorial Quote Blocks */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {featured.map((item, idx) => (
            <div
              key={item.id}
              className="group relative flex flex-col justify-between rounded-2xl border-2 border-obsidian/15 bg-white/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-obsidian hover:bg-obsidian hover:text-cream sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-crimson/10 px-2.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-widest text-crimson group-hover:bg-crimson group-hover:text-cream">
                    {item.tag}
                  </span>
                  <span className="font-mono text-xs font-bold opacity-40">
                    0{idx + 1} // ARCHIVE
                  </span>
                </div>

                <blockquote className="mt-5 font-display text-xl font-extrabold uppercase leading-snug tracking-tight sm:text-2xl">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-obsidian/10 pt-4 group-hover:border-white/15">
                <p className="text-xs font-medium opacity-75">{item.subtext}</p>
                <Quote className="h-5 w-5 shrink-0 text-crimson opacity-70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
