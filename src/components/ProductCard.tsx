"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { Product } from "@/types/store";
import { useStore } from "@/context/StoreContext";
import { assetPath, cn } from "@/lib/utils";

export function ProductCard({
  product,
  variant = "homepage",
}: {
  product: Product;
  variant?: "homepage" | "collection";
}) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [hovered, setHovered] = useState(false);

  const wished = isInWishlist(product.id);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] ?? product.images[0];

  const defaultSize =
    product.sizes.find((s) => !product.soldOutSizes?.includes(s)) ??
    product.sizes[0];

  // Bustino Dawn Collection Grid Style (/collections/all-jackets)
  if (variant === "collection") {
    return (
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group flex flex-col"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[8px] border border-[#121212]/10 bg-[#F7F6F4]">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            <img
              src={assetPath(hovered ? secondaryImage : primaryImage)}
              alt={product.title}
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Bottom-left dark slate navy Sale pill (Exact Bustino Collection Card) */}
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-[8px] bg-[#242833] px-3 py-1 text-[11px] font-medium tracking-wide text-white">
            Sale
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product);
            }}
            aria-label="Save to Wishlist"
            className={cn(
              "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#121212] shadow-sm transition hover:bg-white",
              wished && "text-[#C62828]"
            )}
          >
            <Heart className={cn("h-4 w-4", wished && "fill-current")} />
          </button>
        </div>

        <div className="pt-3">
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 font-sans text-[14px] font-normal leading-snug text-[#121212] underline-offset-4 group-hover:underline"
          >
            {product.title}
          </Link>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-2 font-sans text-[14px]">
            <span className="text-[12px] text-[#777777] line-through">
              Rs. {product.mrp.toFixed(2)} INR
            </span>
            <span className="font-semibold text-[#121212]">
              Rs. {product.price.toFixed(2)} INR
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Bustino Homepage & "You May Also Like" Custom Elevated Card Style
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col overflow-hidden rounded-[14px] border border-[#E8E5E2] bg-white shadow-editorial-card transition-all duration-200 hover:-translate-y-1 hover:shadow-editorial-hover"
    >
      {/* 4:5 Bright Studio Portrait Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F7F6F4]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={assetPath(hovered ? secondaryImage : primaryImage)}
            alt={product.title}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-Left Sharp 4px Crimson SALE Badge */}
        <span className="pointer-events-none absolute left-[10px] top-[10px] rounded-[4px] bg-[#C62828] px-2.5 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.06em] text-white">
          SALE
        </span>

        {/* Top-Right Minimalist Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          aria-label="Save to Wishlist"
          className={cn(
            "absolute right-[10px] top-[10px] flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#121212] shadow-sm transition hover:bg-white",
            wished && "text-[#C62828]"
          )}
        >
          <Heart className={cn("h-4 w-4", wished && "fill-current")} />
        </button>
      </div>

      {/* Metadata & Full-Width Dark Add to Cart Button */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 min-h-[2.8em] font-sans text-[13px] font-semibold leading-[1.4] text-[#181818] transition-colors hover:text-[#555555] sm:text-[14px]"
          >
            {product.title}
          </Link>

          {/* Subtle Amber Star Rating */}
          <div className="mt-1 flex items-center gap-1 text-[12px] text-[#666666]">
            <Star className="h-3.5 w-3.5 fill-[#805800] text-[#805800]" />
            <span className="font-semibold text-[#181818]">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[11px] text-[#777777]">
              ({product.reviewCount})
            </span>
          </div>

          {/* Price + Compare-at + Bold Crimson Discount % */}
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="font-sans text-[15px] font-bold text-[#121212] sm:text-[16px]">
              Rs. {product.price.toFixed(2)}
            </span>
            <span className="font-sans text-[12px] text-[#777777] line-through">
              Rs. {product.mrp.toFixed(2)}
            </span>
            <span className="font-sans text-[12px] font-bold text-[#C62828]">
              -{product.discountPercent}%
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => addToCart(product, defaultSize, 1, true)}
          className="mt-3.5 flex min-h-[42px] w-full items-center justify-center rounded-[7px] bg-[#222222] px-4 py-2.5 font-sans text-[13px] font-semibold tracking-[0.03em] text-white transition hover:bg-[#444444]"
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}
