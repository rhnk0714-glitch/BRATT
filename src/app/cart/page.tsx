"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { assetPath } from "@/lib/utils";

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    bundleDiscount,
    bundleLabel,
    grandTotal,
  } = useStore();

  return (
    <div className="bg-white text-[#121212]">
      <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <h1 className="font-serif text-[36px] font-normal text-[#121212]">
            Your cart
          </h1>
          <Link
            href="/shop"
            className="font-sans text-[14px] text-[#121212] underline underline-offset-4 hover:text-[#666666]"
          >
            Continue shopping
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="py-20 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 stroke-[1.3] text-[#777777]" />
            <h2 className="mt-4 font-serif text-2xl font-normal text-[#121212]">
              Your cart is empty
            </h2>
            <p className="mt-2 font-sans text-sm text-[#666666]">
              Discover House of BRATT jackets, hoodies, and Mix &amp; Match bundles.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-[8px] bg-[#121212] px-8 py-3.5 font-sans text-sm font-semibold text-white hover:bg-[#333333]"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            {/* 3-Column Bustino Dawn Cart Table */}
            <div className="mt-6">
              <div className="hidden grid-cols-12 border-b border-[#E5E5E5] pb-3 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#777777] md:grid">
                <span className="col-span-6">PRODUCT</span>
                <span className="col-span-3">QUANTITY</span>
                <span className="col-span-3 text-right">TOTAL</span>
              </div>

              <div className="divide-y divide-[#E5E5E5]">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="grid grid-cols-1 items-center gap-4 py-6 md:grid-cols-12"
                  >
                    {/* Product Info */}
                    <div className="flex gap-4 md:col-span-6">
                      <Link
                        href={`/product/${item.product.slug}`}
                        className="shrink-0"
                      >
                        <img
                          src={assetPath(item.product.images[0])}
                          alt={item.product.title}
                          className="h-28 w-24 rounded-[8px] border border-[#E8E5E2] bg-[#F7F6F4] object-cover object-top"
                        />
                      </Link>
                      <div>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="font-sans text-[15px] font-medium text-[#121212] hover:underline"
                        >
                          {item.product.title}
                        </Link>
                        <p className="mt-1 font-sans text-[13px] text-[#666666]">
                          Rs. {item.product.price.toFixed(2)}
                        </p>
                        <p className="mt-0.5 font-sans text-[12px] text-[#666666]">
                          Color: {item.product.colorName}
                        </p>
                        <p className="font-sans text-[12px] text-[#666666]">
                          Size: {item.size}
                        </p>
                      </div>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-3 md:col-span-3">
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
                          className="px-3 py-2 text-[#121212] hover:bg-[#F3F3F3]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[32px] text-center font-sans text-sm font-medium text-[#121212]">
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
                          className="px-3 py-2 text-[#121212] hover:bg-[#F3F3F3]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.size)}
                        aria-label="Remove item"
                        className="p-2 text-[#666666] hover:text-[#C62828]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Line Total */}
                    <div className="font-sans text-[15px] font-semibold text-[#121212] md:col-span-3 md:text-right">
                      Rs. {(item.product.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right-Aligned Estimated Total & Check Out CTA */}
            <div className="mt-8 flex justify-end border-t border-[#E5E5E5] pt-8">
              <div className="w-full max-w-sm space-y-3 text-right">
                {bundleDiscount > 0 && bundleLabel && (
                  <div className="flex items-center justify-between rounded-[8px] bg-[#242833] px-4 py-2.5 text-xs text-white">
                    <span>Bundle Offer ({bundleLabel})</span>
                    <span className="font-bold">-Rs. {bundleDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex items-baseline justify-between">
                  <span className="font-sans text-[15px] font-semibold text-[#121212]">
                    Estimated total
                  </span>
                  <span className="font-sans text-[22px] font-bold text-[#121212]">
                    Rs. {grandTotal.toFixed(2)} INR
                  </span>
                </div>

                <p className="font-sans text-[12px] text-[#666666]">
                  Taxes included. Free Pan-India shipping applied at checkout.
                </p>

                <Link
                  href="/checkout"
                  className="mt-4 flex w-full items-center justify-center rounded-[8px] bg-[#121212] py-4 font-sans text-[14px] font-semibold tracking-[0.04em] text-white shadow-editorial-btn transition hover:bg-[#333333]"
                >
                  Check out
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
