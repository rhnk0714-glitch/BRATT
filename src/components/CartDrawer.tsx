"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { assetPath } from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    bundleDiscount,
    bundleLabel,
    grandTotal,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-[#F3F3F3] text-[#121212] shadow-2xl">
        {/* Clean Bustino Cart Header */}
        <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-white px-6 py-5">
          <h2 className="font-serif text-[26px] font-normal text-[#121212]">
            Your cart
          </h2>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#121212] transition hover:bg-[#F3F3F3]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Empty State */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center bg-white p-8 text-center">
            <ShoppingBag className="h-10 w-10 stroke-[1.3] text-[#777777]" />
            <h3 className="mt-4 font-serif text-2xl font-normal text-[#121212]">
              Your cart is empty
            </h3>
            <p className="mt-1.5 font-sans text-sm text-[#666666]">
              Explore House of BRATT styles and mix-and-match bundle offers.
            </p>
            <Link
              href="/shop"
              onClick={() => setIsCartOpen(false)}
              className="mt-6 rounded-[8px] bg-[#121212] px-7 py-3 font-sans text-[13px] font-semibold tracking-wide text-white transition hover:bg-[#333333]"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Column Headers: PRODUCT / TOTAL (Exact Bustino Dawn Cart Drawer) */}
            <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-white px-6 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[#777777]">
              <span>PRODUCT</span>
              <span>TOTAL</span>
            </div>

            {/* Items List */}
            <div className="flex-1 divide-y divide-[#E5E5E5] overflow-y-auto bg-white px-6">
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}`}
                  className="flex gap-4 py-5"
                >
                  <Link
                    href={`/product/${item.product.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="shrink-0"
                  >
                    <img
                      src={assetPath(item.product.images[0])}
                      alt={item.product.title}
                      className="h-24 w-[76px] rounded-[8px] border border-[#E8E5E2] bg-[#F7F6F4] object-cover object-top"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${item.product.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="line-clamp-2 font-sans text-[14px] font-medium leading-snug text-[#121212] hover:underline"
                        >
                          {item.product.title}
                        </Link>
                        <p className="mt-1 font-sans text-[12px] text-[#666666]">
                          Rs. {item.product.price.toFixed(2)}
                        </p>
                        <p className="mt-0.5 font-sans text-[12px] text-[#666666]">
                          Color: {item.product.colorName}
                        </p>
                        <p className="font-sans text-[12px] text-[#666666]">
                          Size: {item.size}
                        </p>
                      </div>

                      <span className="shrink-0 font-sans text-[14px] font-semibold text-[#121212]">
                        Rs. {(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="inline-flex items-center rounded-[8px] border border-[#121212]/25 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1.5 text-[#121212] hover:bg-[#F3F3F3]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[26px] text-center font-sans text-[13px] font-medium text-[#121212]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="px-2.5 py-1.5 text-[#121212] hover:bg-[#F3F3F3]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.size)}
                        aria-label="Remove item"
                        className="p-1 text-[#666666] transition hover:text-[#C62828]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clean Footer Summary & Checkout Button */}
            <div className="border-t border-[#E5E5E5] bg-[#F3F3F3] px-6 py-5">
              {bundleDiscount > 0 && bundleLabel && (
                <div className="mb-2.5 flex items-center justify-between rounded-[8px] bg-[#242833] px-3 py-2 text-xs text-white">
                  <span className="font-medium">Bundle Offer ({bundleLabel})</span>
                  <span className="font-bold">-Rs. {bundleDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <span className="font-sans text-[14px] font-semibold text-[#121212]">
                  Estimated total
                </span>
                <span className="font-sans text-[18px] font-bold text-[#121212]">
                  Rs. {grandTotal.toFixed(2)} INR
                </span>
              </div>

              <p className="mt-1 font-sans text-[12px] text-[#666666]">
                Taxes included. Free Pan-India shipping applied at checkout.
              </p>

              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="mt-4 flex w-full items-center justify-center rounded-[8px] bg-[#121212] py-3.5 font-sans text-[14px] font-semibold tracking-[0.04em] text-white shadow-editorial-btn transition hover:bg-[#333333]"
              >
                Check out
              </Link>

              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="mt-2.5 block text-center font-sans text-[12px] text-[#666666] underline underline-offset-4 hover:text-[#121212]"
              >
                View full cart
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
