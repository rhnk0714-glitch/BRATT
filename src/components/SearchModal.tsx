"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import { assetPath } from "@/lib/utils";

const TRENDING_SEARCHES = [
  "Jacket",
  "480 GSM Hoodie",
  "Oversized Tee",
  "Cargo",
  "Sneakers",
  "Co-ord",
];

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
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
        p.colorName.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-[2px] sm:pt-24">
      <div
        className="fixed inset-0"
        onClick={() => setIsSearchOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#E5E5E5] px-5 py-4">
          <Search className="h-5 w-5 text-[#121212]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search House of BRATT jackets, hoodies, tees, cargos..."
            className="w-full bg-transparent font-sans text-sm text-[#121212] placeholder:text-[#888888] focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-[#666666] hover:text-[#121212]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close Search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#666666] hover:bg-[#F3F3F3] hover:text-[#121212]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] bg-[#F6F2EC] px-5 py-2.5">
          <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#666666]">
            Popular:
          </span>
          {TRENDING_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-full border border-[#D5D0C8] bg-white px-3 py-1 font-sans text-xs text-[#121212] transition hover:border-[#121212]"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-[#666666]">
            <span className="font-semibold uppercase tracking-wider">
              {query ? `Results (${results.length})` : "Featured Styles"}
            </span>
            <Link
              href={`/shop${query ? `?q=${encodeURIComponent(query)}` : ""}`}
              onClick={() => setIsSearchOpen(false)}
              className="inline-flex items-center gap-1 font-semibold text-[#121212] hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <div className="rounded-[10px] border border-[#E8E5E2] bg-[#F7F6F4] p-8 text-center">
              <p className="font-serif text-lg text-[#121212]">
                No products matched &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Try searching &ldquo;Jacket&rdquo;, &ldquo;Hoodie&rdquo;, &ldquo;Cargo&rdquo;, or &ldquo;Sneaker&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  onClick={() => setIsSearchOpen(false)}
                  className="group flex items-center gap-3 rounded-[10px] border border-[#E8E5E2] bg-white p-2.5 transition hover:border-[#121212]"
                >
                  <img
                    src={assetPath(product.images[0])}
                    alt={product.title}
                    className="h-16 w-14 shrink-0 rounded-[6px] bg-[#F7F6F4] object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-sans text-[13px] font-semibold text-[#121212] group-hover:underline">
                      {product.title}
                    </h4>
                    <div className="mt-1 flex items-center gap-2 font-sans text-xs">
                      <span className="font-bold text-[#121212]">
                        Rs. {product.price.toFixed(2)}
                      </span>
                      <span className="text-[#777777] line-through">
                        Rs. {product.mrp.toFixed(2)}
                      </span>
                      <span className="font-bold text-[#C62828]">
                        -{product.discountPercent}%
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
