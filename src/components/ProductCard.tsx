"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Crown, Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { Product, ProductSize } from "@/types/store";
import { useStore } from "@/context/StoreContext";
import { assetPath, cn, formatINR } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    isClubMember,
    setQuickViewProduct,
  } = useStore();
  const [hovered, setHovered] = useState(false);

  const wished = isInWishlist(product.id);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] ?? product.images[0];

  const handleQuickSizeAdd = (e: React.MouseEvent, size: ProductSize) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, size, 1, false);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card transition-all duration-300 hover:-translate-y-1 hover:border-obsidian-hover hover:shadow-2xl hover:shadow-black/50"
    >
      {/* 3:4 Portrait Media Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-obsidian-surface">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={assetPath(hovered ? secondaryImage : primaryImage)}
            alt={product.title}
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-obsidian/90 via-obsidian/30 to-transparent" />
        </Link>

        {/* Top-Left Stacked Pills:Velora % OFF + Souled Store Vertical Bar Fit Tag */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <span className="rounded-full bg-crimson px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-cream shadow-md shadow-crimson/30">
            -{product.discountPercent}% OFF
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-obsidian/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cream backdrop-blur-md">
            <span className="h-2.5 w-0.5 bg-gold" />
            {product.fitTag}
          </span>
          {product.dropBadge && (
            <span className="rounded-full border border-gold/40 bg-obsidian/85 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-gold backdrop-blur-md">
              {product.dropBadge}
            </span>
          )}
        </div>

        {/* Top-Right Actions: Wishlist + Quick View */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product);
            }}
            aria-label="Save to Wishlist"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition",
              wished
                ? "border-crimson bg-crimson text-cream"
                : "border-white/15 bg-obsidian/75 text-cream hover:border-crimson hover:text-crimson-bright"
            )}
          >
            <Heart className={cn("h-4 w-4", wished && "fill-current")} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setQuickViewProduct(product);
            }}
            aria-label="Quick View"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-cream opacity-100 backdrop-blur-md transition hover:border-gold hover:text-gold md:opacity-0 md:group-hover:opacity-100"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom-Left Fabric Spec Callout (visible when not hovered on desktop) */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between transition-opacity duration-200 md:group-hover:opacity-0">
          <span className="truncate rounded-md border border-white/10 bg-obsidian/80 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-gray-200 backdrop-blur-md">
            {product.fabricBadge}
          </span>
        </div>

        {/* Frosted Hover QUICK ADD Size Bar (Velora signature upgraded with 1-click size pills) */}
        <div className="absolute inset-x-2.5 bottom-2.5 translate-y-2 rounded-xl border border-white/15 bg-obsidian/90 p-2.5 opacity-0 backdrop-blur-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-300">
            <span className="inline-flex items-center gap-1">
              <ShoppingBag className="h-3 w-3 text-crimson-bright" /> Quick Add Size
            </span>
            <span className="font-mono text-gold">Instant Bag</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {product.sizes.map((sz) => {
              const soldOut = product.soldOutSizes?.includes(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={soldOut}
                  onClick={(e) => handleQuickSizeAdd(e, sz)}
                  className={cn(
                    "min-w-[2.1rem] flex-1 rounded-lg border py-1 font-mono text-[11px] font-bold transition",
                    soldOut
                      ? "cursor-not-allowed border-white/5 bg-white/5 text-gray-600 line-through"
                      : "border-white/15 bg-obsidian-card text-cream hover:border-cream hover:bg-cream hover:text-obsidian"
                  )}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Metadata Block */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
            <span className="truncate font-medium">{product.colorName}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono font-semibold text-cream">
              <Star className="h-3 w-3 fill-gold text-gold" />
              {product.rating.toFixed(1)}{" "}
              <span className="text-gray-500">({product.reviewCount})</span>
            </span>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="mt-1 block truncate font-display text-sm font-extrabold tracking-tight text-cream transition group-hover:text-crimson-bright sm:text-base"
          >
            {product.title}
          </Link>

          <p className="mt-0.5 truncate text-xs text-gray-400">{product.subtitle}</p>
        </div>

        {/* Pricing + Souled Store ₹ OFF + BRATT Club Member Pill */}
        <div className="mt-3 border-t border-obsidian-border/80 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-2 font-mono">
            <span className="text-base font-extrabold text-cream">
              {formatINR(isClubMember ? product.memberPrice : product.price)}
            </span>
            <span className="text-xs text-gray-500 line-through">
              {formatINR(product.mrp)}
            </span>
            <span className="text-[11px] font-bold text-crimson-bright">
              {formatINR(product.mrp - product.price)} OFF
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-between">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold",
                isClubMember
                  ? "bg-gold/20 text-gold"
                  : "bg-white/5 text-gold/90"
              )}
            >
              <Crown className="h-2.5 w-2.5" />
              {isClubMember
                ? "CLUB VIP ACTIVE"
                : `CLUB VIP: ${formatINR(product.memberPrice)}`}
            </span>
            <span className="text-[10px] text-gray-500">GST Incl.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
