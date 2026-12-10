"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { MARQUEE_QUOTES } from "@/data/quotes";
import { cn } from "@/lib/utils";

export function QuoteMarquee({
  variant = "obsidian",
  reverse = false,
}: {
  variant?: "obsidian" | "crimson" | "cream";
  reverse?: boolean;
}) {
  const repeated = [...MARQUEE_QUOTES, ...MARQUEE_QUOTES];

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border-y py-3.5",
        variant === "crimson"
          ? "border-crimson-bright/30 bg-crimson text-cream"
          : variant === "cream"
          ? "border-obsidian/15 bg-cream text-obsidian"
          : "border-obsidian-border bg-obsidian-card text-cream"
      )}
    >
      <div
        className={cn(
          "flex w-max items-center gap-8 whitespace-nowrap",
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        )}
      >
        {repeated.map((q, idx) => (
          <div key={idx} className="inline-flex items-center gap-8">
            <span className="font-display text-xs font-extrabold uppercase tracking-[0.2em] sm:text-sm">
              {q}
            </span>
            <Sparkles
              className={cn(
                "h-4 w-4 shrink-0",
                variant === "crimson"
                  ? "text-gold"
                  : variant === "cream"
                  ? "text-crimson"
                  : "text-crimson-bright"
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
