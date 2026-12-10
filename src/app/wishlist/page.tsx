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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-obsidian-border pb-6">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
            PERSONAL ARCHIVE
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-cream sm:text-4xl">
            YOUR SAVED BRATT VAULT ({savedProducts.length})
          </h1>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-crimson-bright hover:underline"
        >
          Explore All Drops <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-16 text-center">
          <Heart className="mx-auto h-12 w-12 text-crimson" />
          <h2 className="mt-4 font-display text-2xl font-extrabold uppercase text-cream">
            No Drops Saved In Your Vault Yet
          </h2>
          <p className="mt-2 text-xs text-gray-400">
            Tap the heart icon on any 480 GSM hoodie, oversized tee, or sneaker to lock it here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-crimson px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream"
          >
            Discover Drop &apos;26 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
