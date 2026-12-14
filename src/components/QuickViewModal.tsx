"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Star, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { assetPath, cn } from "@/lib/utils";
import { ProductSize } from "@/types/store";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState<ProductSize>("L");

  useEffect(() => {
    if (quickViewProduct) {
      const firstAvailable =
        quickViewProduct.sizes.find(
          (s) => !quickViewProduct.soldOutSizes?.includes(s)
        ) ?? quickViewProduct.sizes[0];
      setSelectedSize(firstAvailable);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={() => setQuickViewProduct(null)}
        aria-hidden="true"
      />
      <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-[12px] bg-white text-[#121212] shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-3 top-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#121212] shadow"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-[4/5] bg-[#F7F6F4] md:aspect-auto">
          <img
            src={assetPath(quickViewProduct.images[0])}
            alt={quickViewProduct.title}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div className="flex flex-col justify-between p-6">
          <div>
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-[#666666]">
              HOUSE OF BRATT
            </p>
            <h3 className="mt-1.5 font-serif text-2xl font-normal text-[#121212]">
              {quickViewProduct.title}
            </h3>

            <div className="mt-2 flex items-center gap-2 text-xs text-[#666666]">
              <Star className="h-3.5 w-3.5 fill-[#805800] text-[#805800]" />
              <span className="font-semibold text-[#121212]">
                {quickViewProduct.rating.toFixed(1)}
              </span>
              <span>({quickViewProduct.reviewCount} reviews)</span>
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-sans text-xl font-bold text-[#121212]">
                Rs. {quickViewProduct.price.toFixed(2)} INR
              </span>
              <span className="text-sm text-[#777777] line-through">
                Rs. {quickViewProduct.mrp.toFixed(2)}
              </span>
              <span className="rounded-[4px] bg-[#242833] px-2 py-0.5 text-[10px] font-semibold text-white">
                Sale
              </span>
            </div>

            <div className="mt-5">
              <span className="block text-xs font-semibold text-[#121212]">
                Size: {selectedSize}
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
                        "min-w-[2.75rem] rounded-[8px] border px-3 py-2 text-xs font-semibold transition",
                        soldOut
                          ? "cursor-not-allowed border-[#E5E5E5] bg-[#F7F6F4] text-[#999999] line-through"
                          : active
                          ? "border-[#121212] bg-[#121212] text-white"
                          : "border-[#121212]/30 bg-white text-[#121212] hover:border-[#121212]"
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
              className="w-full rounded-[8px] bg-[#121212] py-3.5 text-sm font-semibold text-white transition hover:bg-[#333333]"
            >
              Add to cart
            </button>
            <Link
              href={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="flex w-full items-center justify-center gap-1 rounded-[8px] border border-[#121212] py-2.5 text-xs font-semibold text-[#121212] hover:bg-[#F7F6F4]"
            >
              View full details <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
