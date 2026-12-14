"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { assetPath, cn } from "@/lib/utils";
import { Product, ProductSize } from "@/types/store";

export type BundleTier = "buy2get1" | "buy3get2";

interface BundleSelection {
  product: Product;
  size: ProductSize;
}

export function BundleBuilderModal({
  tier,
  onClose,
}: {
  tier: BundleTier | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const { addBundleToCart } = useStore();

  const requiredCount = tier === "buy3get2" ? 5 : 3;
  const freeCount = tier === "buy3get2" ? 2 : 1;

  const [selected, setSelected] = useState<BundleSelection[]>([]);
  const [sizeByProduct, setSizeByProduct] = useState<Record<string, ProductSize>>({});

  // Prioritize jackets, hoodies, tees, and co-ords for the bundle grid
  const bundleProducts = useMemo(() => PRODUCTS.slice(0, 12), []);

  if (!tier) return null;

  const remaining = Math.max(0, requiredCount - selected.length);
  const isComplete = selected.length === requiredCount;

  const getChosenSize = (product: Product): ProductSize => {
    if (sizeByProduct[product.id]) return sizeByProduct[product.id];
    const firstAvailable =
      product.sizes.find((s) => !product.soldOutSizes?.includes(s)) ??
      product.sizes[0];
    return firstAvailable;
  };

  const handleAddItem = (product: Product) => {
    if (selected.length >= requiredCount) return;
    const size = getChosenSize(product);
    setSelected((prev) => [...prev, { product, size }]);
  };

  const handleRemoveSlot = (index: number) => {
    setSelected((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleReset = () => {
    setSelected([]);
  };

  const { subtotal, discount, finalTotal } = (() => {
    const prices = selected.map((s) => s.product.price).sort((a, b) => a - b);
    const sum = prices.reduce((acc, p) => acc + p, 0);
    const disc = isComplete
      ? prices.slice(0, freeCount).reduce((acc, p) => acc + p, 0)
      : 0;
    return { subtotal: sum, discount: disc, finalTotal: Math.max(0, sum - disc) };
  })();

  const handleBuyBundle = () => {
    if (!isComplete) return;
    addBundleToCart(selected);
    setSelected([]);
    onClose();
    router.push("/checkout");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-[2px] sm:p-5">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-[1000px] flex-col overflow-hidden rounded-[12px] bg-white shadow-2xl">
        {/* Modal Header (Bustino Exact Structure) */}
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 sm:px-7">
          <div>
            <h2 className="font-serif text-2xl font-normal text-[#121212] sm:text-[26px]">
              Build your bundle
            </h2>
            <p className="mt-0.5 font-sans text-xs text-[#666666] sm:text-sm">
              {tier === "buy3get2"
                ? "Buy 3 get 2 free — Mix any 5 styles and sizes"
                : "Buy 2 get 1 free — Mix any 3 styles and sizes"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-sans text-sm text-[#121212] underline underline-offset-4 hover:text-[#666666]"
          >
            Close
          </button>
        </div>

        {/* Live Counter + Dashed Slot Preview Strip */}
        <div className="border-b border-[#E5E5E5] bg-[#F6F2EC] px-5 py-3.5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#121212]">
            <span>
              {selected.length} selected ·{" "}
              <span className={remaining === 0 ? "text-emerald-700" : "text-[#666666]"}>
                {remaining === 0 ? "Bundle unlocked!" : `${remaining} remaining`}
              </span>
            </span>
            {isComplete && (
              <span className="rounded bg-[#242833] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Save Rs. {discount.toFixed(2)} ({freeCount} FREE)
              </span>
            )}
          </div>

          <div
            className={cn(
              "mt-3 grid gap-2.5",
              requiredCount === 5 ? "grid-cols-5" : "grid-cols-3 max-w-md"
            )}
          >
            {Array.from({ length: requiredCount }).map((_, idx) => {
              const slot = selected[idx];
              const isFreeSlot = idx >= requiredCount - freeCount;
              return (
                <div
                  key={idx}
                  className={cn(
                    "relative flex h-20 flex-col items-center justify-center overflow-hidden rounded-[8px] border bg-white text-center sm:h-24",
                    slot
                      ? "border-[#121212]"
                      : "border-dashed border-[#D5D0C8] bg-[#F6F2EC]"
                  )}
                >
                  {slot ? (
                    <>
                      <img
                        src={assetPath(slot.product.images[0])}
                        alt={slot.product.title}
                        className="h-full w-full object-cover object-top"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(idx)}
                        aria-label="Remove item from bundle"
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#121212]/85 text-white hover:bg-[#C62828]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <span className="absolute bottom-1 left-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#121212]">
                        {slot.size}
                      </span>
                    </>
                  ) : (
                    <div className="px-1">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#666666]">
                        {isFreeSlot ? "FREE" : `Item ${idx + 1}`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Scrollable 4-Column Product Picker Grid */}
        <div className="flex-1 overflow-y-auto bg-white p-5 sm:p-7">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {bundleProducts.map((product) => {
              const chosenSize = getChosenSize(product);
              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-[10px] border border-[#E8E5E2] bg-white"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F7F6F4]">
                    <img
                      src={assetPath(product.images[0])}
                      alt={product.title}
                      className="h-full w-full object-cover object-top"
                    />
                    <span className="absolute left-2 top-2 rounded-[4px] bg-[#C62828] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      SALE
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3">
                    <div>
                      <h4 className="line-clamp-2 min-h-[2.6em] text-[12px] font-semibold leading-snug text-[#181818]">
                        {product.title}
                      </h4>
                      <div className="mt-1 flex items-baseline gap-1.5 text-[13px]">
                        <span className="font-bold text-[#121212]">
                          Rs. {product.price.toFixed(2)}
                        </span>
                        <span className="text-[11px] text-[#777777] line-through">
                          Rs. {product.mrp.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      <select
                        value={chosenSize}
                        onChange={(e) =>
                          setSizeByProduct((prev) => ({
                            ...prev,
                            [product.id]: e.target.value as ProductSize,
                          }))
                        }
                        aria-label={`Select size for ${product.title}`}
                        className="w-full rounded-[6px] border border-[#D5D0C8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#121212] focus:border-[#121212] focus:outline-none"
                      >
                        {product.sizes.map((sz) => (
                          <option
                            key={sz}
                            value={sz}
                            disabled={product.soldOutSizes?.includes(sz)}
                          >
                            Size: {sz}
                            {product.soldOutSizes?.includes(sz) ? " (Sold out)" : ""}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={isComplete}
                        onClick={() => handleAddItem(product)}
                        className={cn(
                          "w-full rounded-[7px] border py-2 text-xs font-semibold transition",
                          isComplete
                            ? "cursor-not-allowed border-[#E5E5E5] bg-[#F7F6F4] text-[#999999]"
                            : "border-[#121212] bg-white text-[#121212] hover:bg-[#121212] hover:text-white"
                        )}
                      >
                        {isComplete ? "Bundle Full" : "Add to bundle"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] bg-white px-5 py-4 sm:px-7">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-[#666666] underline underline-offset-4 hover:text-[#121212]"
            >
              Reset
            </button>
            {selected.length > 0 && (
              <div className="text-xs text-[#121212]">
                <span className="text-[#666666]">Bundle Total: </span>
                <strong className="text-sm font-bold">
                  Rs. {finalTotal.toFixed(2)}
                </strong>
                {discount > 0 && (
                  <span className="ml-1.5 text-[#777777] line-through">
                    Rs. {subtotal.toFixed(2)}
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!isComplete}
            onClick={handleBuyBundle}
            className={cn(
              "rounded-[8px] px-7 py-3 text-sm font-semibold transition",
              isComplete
                ? "bg-[#121212] text-white hover:bg-[#333333]"
                : "cursor-not-allowed bg-[#E5E5E5] text-[#888888]"
            )}
          >
            {isComplete
              ? `Buy bundle now — Rs. ${finalTotal.toFixed(2)}`
              : `Select ${remaining} more item${remaining === 1 ? "" : "s"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
