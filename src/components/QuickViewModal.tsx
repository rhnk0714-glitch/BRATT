"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Crown, ShoppingBag, Star, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { assetPath, cn, formatINR } from "@/lib/utils";
import { ProductSize } from "@/types/store";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    isClubMember,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<ProductSize>("L");
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    if (quickViewProduct) {
      const firstAvailable =
        quickViewProduct.sizes.find(
          (s) => !quickViewProduct.soldOutSizes?.includes(s)
        ) ?? quickViewProduct.sizes[0];
      setSelectedSize(firstAvailable);
      setActiveImg(0);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div
        className="fixed inset-0"
        onClick={() => setQuickViewProduct(null)}
        aria-hidden="true"
      />
      <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-obsidian/80 text-cream hover:text-crimson-bright"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image */}
        <div className="relative aspect-[3/4] bg-obsidian-surface md:aspect-auto">
          <img
            src={assetPath(quickViewProduct.images[activeImg] ?? quickViewProduct.images[0])}
            alt={quickViewProduct.title}
            className="h-full w-full object-cover object-top"
          />
          {quickViewProduct.images.length > 1 && (
            <div className="absolute bottom-3 left-3 flex gap-2">
              {quickViewProduct.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={cn(
                    "h-12 w-10 overflow-hidden rounded-lg border-2 transition",
                    activeImg === idx ? "border-crimson" : "border-white/20 opacity-70"
                  )}
                >
                  <img src={assetPath(img)} alt="" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details */}
        <div className="flex flex-col justify-between p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-crimson px-2.5 py-0.5 font-mono text-[11px] font-bold text-cream">
                -{quickViewProduct.discountPercent}% OFF
              </span>
              <span className="rounded-md border border-obsidian-border bg-obsidian px-2 py-0.5 font-mono text-[10px] font-bold text-gold">
                {quickViewProduct.fitTag}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-gray-300">
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                {quickViewProduct.rating} ({quickViewProduct.reviewCount})
              </span>
            </div>

            <h3 className="mt-2.5 font-display text-xl font-extrabold text-cream">
              {quickViewProduct.title}
            </h3>
            <p className="mt-0.5 text-xs text-gray-400">{quickViewProduct.subtitle}</p>

            <div className="mt-4 rounded-xl border border-obsidian-border bg-obsidian p-3">
              <div className="flex items-baseline gap-2.5 font-mono">
                <span className="text-2xl font-extrabold text-cream">
                  {formatINR(
                    isClubMember
                      ? quickViewProduct.memberPrice
                      : quickViewProduct.price
                  )}
                </span>
                <span className="text-sm text-gray-500 line-through">
                  {formatINR(quickViewProduct.mrp)}
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  SAVE{" "}
                  {formatINR(
                    quickViewProduct.mrp -
                      (isClubMember
                        ? quickViewProduct.memberPrice
                        : quickViewProduct.price)
                  )}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-gold">
                <Crown className="h-3 w-3" />
                BRATT Club VIP Price: {formatINR(quickViewProduct.memberPrice)} • Inclusive of all taxes
              </p>
            </div>

            {/* Garment Imperative Quote */}
            <blockquote className="mt-3 border-l-2 border-crimson pl-3 text-xs italic text-gray-300">
              &ldquo;{quickViewProduct.garmentQuote}&rdquo;
            </blockquote>

            {/* Size Selector */}
            <div className="mt-4">
              <span className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                Select Size
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {quickViewProduct.sizes.map((sz) => {
                  const soldOut = quickViewProduct.soldOutSizes?.includes(sz);
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={soldOut}
                      onClick={() => setSelectedSize(sz)}
                      className={cn(
                        "min-w-[2.75rem] rounded-xl border px-3 py-2 font-mono text-xs font-bold transition",
                        soldOut
                          ? "cursor-not-allowed border-obsidian-border bg-obsidian/40 text-gray-600 line-through"
                          : active
                          ? "border-cream bg-cream text-obsidian"
                          : "border-obsidian-border bg-obsidian text-cream hover:border-obsidian-hover"
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                addToCart(quickViewProduct, selectedSize, 1, true);
                setQuickViewProduct(null);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-crimson py-3.5 text-xs font-extrabold uppercase tracking-wider text-cream shadow-lg shadow-crimson/25 transition hover:bg-crimson-bright"
            >
              <ShoppingBag className="h-4 w-4" />
              Add To Bag —{" "}
              {formatINR(
                isClubMember
                  ? quickViewProduct.memberPrice
                  : quickViewProduct.price
              )}
            </button>

            <Link
              href={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="flex w-full items-center justify-center gap-1 rounded-xl border border-obsidian-border bg-obsidian py-2.5 text-xs font-bold uppercase tracking-wider text-gray-300 transition hover:border-obsidian-hover hover:text-cream"
            >
              View Full Specs & Reviews <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
