"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Search, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import { assetPath, formatINR } from "@/lib/utils";

const TRENDING_SEARCHES = [
  "480 GSM Hoodie",
  "Oversized Tee",
  "Cargo",
  "Sneakers",
  "Puffer",
  "Co-ord",
];

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, isClubMember } = useStore();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery("");
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fitTag.toLowerCase().includes(q) ||
        p.fabricBadge.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 p-4 pt-16 backdrop-blur-md sm:pt-24">
      <div
        className="fixed inset-0"
        onClick={() => setIsSearchOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card shadow-2xl">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-obsidian-border px-4 py-3.5">
          <Search className="h-5 w-5 text-crimson" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 480 GSM hoodies, oversized tees, sneakers, cargos..."
            className="w-full bg-transparent text-sm text-cream placeholder:text-gray-500 focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-lg px-2 py-1 text-xs text-gray-400 hover:text-cream"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-border text-gray-400 hover:text-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Trending chips */}
        <div className="flex flex-wrap items-center gap-2 border-b border-obsidian-border bg-obsidian/50 px-4 py-2.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            <Flame className="h-3.5 w-3.5 text-crimson" />
            Trending:
          </span>
          {TRENDING_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-full border border-obsidian-border bg-obsidian-card px-2.5 py-1 text-xs font-medium text-gray-300 transition hover:border-gold hover:text-gold"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-gray-400">
            <span className="font-bold uppercase tracking-wider">
              {query ? `Matches (${results.length})` : "Featured Archive Drops"}
            </span>
            <Link
              href={`/shop${query ? `?q=${encodeURIComponent(query)}` : ""}`}
              onClick={() => setIsSearchOpen(false)}
              className="inline-flex items-center gap-1 font-bold text-crimson-bright hover:underline"
            >
              View All in Shop <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border border-obsidian-border bg-obsidian/60 p-8 text-center">
              <p className="font-display text-lg font-bold text-cream">
                No drop matched &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Try searching &ldquo;480 GSM&rdquo;, &ldquo;Oversized&rdquo;, &ldquo;Sneaker&rdquo;, or &ldquo;Cargo&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  onClick={() => setIsSearchOpen(false)}
                  className="group flex items-center gap-3 rounded-xl border border-obsidian-border bg-obsidian/60 p-2.5 transition hover:border-obsidian-hover hover:bg-obsidian"
                >
                  <img
                    src={assetPath(product.images[0])}
                    alt={product.title}
                    className="h-16 w-14 shrink-0 rounded-lg object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold">
                      {product.fitTag}
                    </span>
                    <h4 className="truncate text-sm font-bold text-cream group-hover:text-crimson-bright">
                      {product.title}
                    </h4>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-xs">
                      <span className="font-bold text-cream">
                        {formatINR(isClubMember ? product.memberPrice : product.price)}
                      </span>
                      <span className="text-gray-500 line-through">
                        {formatINR(product.mrp)}
                      </span>
                      <span className="text-[10px] font-bold text-crimson-bright">
                        -{product.discountPercent}%
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-obsidian-border bg-obsidian px-4 py-2.5 text-[11px] text-gray-400">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            BRATT Club VIPs unlock up to 18% extra off site-wide
          </span>
          <span className="font-mono">ESC / Click outside to close</span>
        </div>
      </div>
    </div>
  );
}
