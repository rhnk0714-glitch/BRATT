"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Crown,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import { CLUB_PLANS } from "@/data/siteConfig";
import { ProductCard } from "@/components/ProductCard";
import { assetPath, cn, formatINR } from "@/lib/utils";

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    isClubMember,
    selectedClubPlan,
    toggleClubPass,
    activeCoupon,
    applyCoupon,
    removeCoupon,
    regularSubtotal,
    clubPlanFee,
    clubMemberSavings,
    couponDiscount,
    shippingFee,
    grandTotal,
    totalSavings,
  } = useStore();

  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const vipPlan = CLUB_PLANS.find((p) => p.id === "club-12m") ?? CLUB_PLANS[0];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    if (!res.success) setError(res.message);
    else {
      setError(null);
      setCodeInput("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* 4-Step Progress Stepper (Velora Cart Signature) */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-obsidian-border bg-obsidian-card p-4 font-mono text-xs">
        {[
          { step: "01", label: "BAG", active: true },
          { step: "02", label: "SHIPPING DETAILS", active: false },
          { step: "03", label: "DIRECT UPI PAYMENT", active: false },
          { step: "04", label: "CONFIRMATION", active: false },
        ].map((s, idx) => (
          <React.Fragment key={s.step}>
            <div
              className={cn(
                "flex items-center gap-2 rounded-full px-3.5 py-1.5 font-bold",
                s.active
                  ? "bg-crimson text-cream"
                  : "bg-obsidian text-gray-500"
              )}
            >
              <span>{s.step}</span>
              <span>{s.label}</span>
            </div>
            {idx < 3 && <span className="text-gray-600">→</span>}
          </React.Fragment>
        ))}
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-16 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-crimson" />
          <h1 className="mt-4 font-display text-3xl font-extrabold uppercase text-cream">
            Your BRATT Bag Is Empty
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Explore 480 GSM hoodies, oversized Supima tees, and Sneaker Lab drops.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-crimson px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream"
          >
            Browse Drop &apos;26 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Items */}
          <div className="space-y-4 lg:col-span-7">
            {/* BRATT Club VIP Banner */}
            {vipPlan && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/45 bg-gradient-to-r from-gold/15 via-obsidian-card to-obsidian-card p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/20 text-gold">
                    <Crown className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-extrabold uppercase text-gold">
                      {vipPlan.name} ({formatINR(vipPlan.price)}/Year)
                    </h3>
                    <p className="text-xs text-gray-300">
                      Unlock instant VIP member rates on every item in your bag + Free Express
                      Shipping.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleClubPass(vipPlan.id)}
                  className={cn(
                    "rounded-xl px-4 py-2.5 font-mono text-xs font-extrabold uppercase transition",
                    isClubMember
                      ? "border border-emerald-400 bg-emerald-500/20 text-emerald-300"
                      : "bg-gold text-obsidian hover:bg-gold-light"
                  )}
                >
                  {isClubMember ? "VIP ACTIVE ✓" : "+ ADD VIP PASS"}
                </button>
              </div>
            )}

            {cart.map((item) => {
              const unit = isClubMember
                ? item.product.memberPrice
                : item.product.price;
              return (
                <div
                  key={`${item.product.id}-${item.size}`}
                  className="flex gap-4 rounded-2xl border border-obsidian-border bg-obsidian-card p-4"
                >
                  <Link href={`/product/${item.product.slug}`} className="shrink-0">
                    <img
                      src={assetPath(item.product.images[0])}
                      alt={item.product.title}
                      className="h-28 w-24 rounded-xl object-cover object-top"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] font-bold text-gold">
                          {item.product.fitTag}
                        </span>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="mt-1 block font-display text-base font-extrabold text-cream hover:text-crimson-bright"
                        >
                          {item.product.title}
                        </Link>
                        <p className="font-mono text-xs text-gray-400">
                          Size: <strong className="text-cream">{item.size}</strong> •{" "}
                          {item.product.colorName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.size)}
                        className="text-gray-400 hover:text-crimson-bright"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-xl border border-obsidian-border bg-obsidian">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          className="px-3 py-1.5 text-gray-300 hover:text-cream"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 font-mono text-xs font-bold text-cream">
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
                          className="px-3 py-1.5 text-gray-300 hover:text-cream"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right font-mono">
                        <span className="text-base font-extrabold text-cream">
                          {formatINR(unit * item.quantity)}
                        </span>{" "}
                        <span className="text-xs text-gray-500 line-through">
                          {formatINR(item.product.mrp * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-obsidian-border bg-obsidian-card p-6">
              <h2 className="font-display text-lg font-extrabold uppercase text-cream">
                Order Summary
              </h2>

              <form onSubmit={handleApply} className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value.toUpperCase());
                      setError(null);
                    }}
                    placeholder="Enter Promo Code"
                    className="w-full rounded-xl border border-obsidian-border bg-obsidian py-2.5 pl-9 pr-3 font-mono text-xs font-bold uppercase text-cream focus:border-gold focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-cream px-4 py-2.5 font-mono text-xs font-extrabold uppercase text-obsidian hover:bg-gold"
                >
                  Apply
                </button>
              </form>
              {error && (
                <p className="mt-1.5 text-xs text-crimson-bright">{error}</p>
              )}

              {/* 1-Click Coupon Chips */}
              <div className="mt-3 flex flex-wrap gap-2">
                {COUPONS.map((c) => {
                  const applied = activeCoupon?.code === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() =>
                        applied ? removeCoupon() : applyCoupon(c.code)
                      }
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[11px] font-bold transition",
                        applied
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                          : "border-obsidian-border bg-obsidian text-gray-300 hover:border-gold"
                      )}
                    >
                      {applied ? <Check className="h-3 w-3" /> : "+"}
                      {c.code} • {c.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-2.5 border-t border-obsidian-border pt-4 text-xs">
                <div className="flex justify-between text-gray-300">
                  <span>Items Subtotal (GST Incl.)</span>
                  <span className="font-mono font-bold text-cream">
                    {formatINR(regularSubtotal)}
                  </span>
                </div>
                {isClubMember && (
                  <>
                    <div className="flex justify-between text-gold">
                      <span>BRATT Club VIP Discount</span>
                      <span className="font-mono font-bold">
                        -{formatINR(clubMemberSavings)}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-300">
                      <span>{selectedClubPlan?.name} Fee</span>
                      <span className="font-mono">+{formatINR(clubPlanFee)}</span>
                    </div>
                  </>
                )}
                {couponDiscount > 0 && activeCoupon && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon ({activeCoupon.code})</span>
                    <span className="font-mono font-bold">
                      -{formatINR(couponDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-gray-300">
                  <span>Pan-India Express Shipping</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-obsidian-border pt-3 text-base font-extrabold text-cream">
                  <span>Grand Total</span>
                  <span className="font-mono text-xl">{formatINR(grandTotal)}</span>
                </div>

                {totalSavings > 0 && (
                  <div className="rounded-xl bg-emerald-500/15 p-2.5 text-center font-mono text-xs font-bold text-emerald-400">
                    Total Drop Savings: {formatINR(totalSavings)}
                  </div>
                )}
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-crimson py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/25 transition hover:bg-crimson-bright sm:text-sm"
              >
                Proceed to Direct UPI Checkout <ArrowRight className="h-4 w-4" />
              </Link>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                GPay • PhonePe • Paytm • MobiKwik • BHIM Direct UPI
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add Before Checkout Grid */}
      <section className="mt-16 border-t border-obsidian-border pt-12">
        <div className="mb-6 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-gold" />
          <h2 className="font-display text-xl font-extrabold uppercase text-cream">
            Add Before Checkout
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
