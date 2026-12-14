"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="bg-white text-[#121212]">
      <div className="mx-auto max-w-[1300px] px-5 py-12 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div>
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-[#666666]">
              SAVED ARCHIVE
            </p>
            <h1 className="mt-1 font-serif text-[34px] font-normal text-[#121212]">
              Your Wishlist ({savedProducts.length})
            </h1>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 font-sans text-sm text-[#121212] underline underline-offset-4 hover:text-[#666666]"
          >
            Explore All Drops <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {savedProducts.length === 0 ? (
          <div className="py-20 text-center">
            <Heart className="mx-auto h-11 w-11 stroke-[1.3] text-[#777777]" />
            <h2 className="mt-4 font-serif text-2xl font-normal text-[#121212]">
              No saved items yet
            </h2>
            <p className="mt-2 font-sans text-sm text-[#666666]">
              Tap the heart icon on any BRATT jacket, hoodie, or tee to save it here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-[8px] bg-[#121212] px-7 py-3.5 font-sans text-xs font-semibold uppercase tracking-wider text-white"
            >
              Browse House of BRATT
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-[22px] lg:grid-cols-4">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="homepage" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
