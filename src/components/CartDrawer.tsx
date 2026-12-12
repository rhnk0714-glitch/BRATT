"use client";

import React, { useMemo, useState } from "react";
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
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import { CLUB_PLANS, SITE_CONFIG } from "@/data/siteConfig";
import { assetPath, cn, formatINR } from "@/lib/utils";
import { ProductSize } from "@/types/store";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    addToCart,
    isClubMember,
    selectedClubPlan,
    toggleClubPass,
    activeCoupon,
    applyCoupon,
    removeCoupon,
    effectiveItemsSubtotal,
    regularSubtotal,
    clubPlanFee,
    clubMemberSavings,
    saleDiscountSavings,
    couponDiscount,
    shippingFee,
    grandTotal,
    totalSavings,
    amountToFreeShipping,
    amountToPriorityDispatch,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

  // Dynamic size-matched upsells ("Complete the Co-ord / Fit")
  const upsellProducts = useMemo(() => {
    const inCartIds = new Set(cart.map((c) => c.product.id));
    const pairSlugs = new Set<string>();
    cart.forEach((c) => {
      c.product.pairWithSlugs?.forEach((s) => pairSlugs.add(s));
    });
    const matched = PRODUCTS.filter(
      (p) => pairSlugs.has(p.slug) && !inCartIds.has(p.id)
    );
    if (matched.length >= 2) return matched.slice(0, 2);
    const fallback = PRODUCTS.filter((p) => !inCartIds.has(p.id)).slice(0, 2);
    return [...matched, ...fallback].slice(0, 2);
  }, [cart]);

  // Preferred size from first apparel item in cart for 1-click size-matched upsell
  const preferredApparelSize: ProductSize = useMemo(() => {
    const found = cart.find((c) =>
      ["XS", "S", "M", "L", "XL", "XXL"].includes(c.size)
    );
    return found ? found.size : "L";
  }, [cart]);

  if (!isCartOpen) return null;

  const progressPercent = isClubMember
    ? 100
    : Math.min(
        100,
        Math.round(
          (effectiveItemsSubtotal / SITE_CONFIG.priorityDispatchThreshold) * 100
        )
      );

  const potentialClubSavings = cart.reduce(
    (sum, item) =>
      sum + (item.product.price - item.product.memberPrice) * item.quantity,
    0
  );

  const vipPlan = CLUB_PLANS.find((p) => p.id === "club-12m") ?? CLUB_PLANS[0];

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponError(null);
      setCouponInput("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div
        className="fixed inset-0"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-obsidian-border bg-obsidian shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-obsidian-border bg-obsidian-card px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-crimson" />
            <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-cream">
              Your BRATT Bag
            </h2>
            <span className="rounded-full bg-crimson/20 px-2 py-0.5 font-mono text-xs font-bold text-crimson-bright">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-border text-gray-400 transition hover:border-obsidian-hover hover:text-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dynamic Shipping & Priority Dispatch Progress Bar (Velora signature) */}
        <div className="border-b border-obsidian-border bg-obsidian-surface/70 px-5 py-3">
          <div className="flex items-center justify-between text-xs">
            {isClubMember ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-gold">
                <Crown className="h-3.5 w-3.5" />
                BRATT CLUB VIP: Free Priority Dispatch Unlocked!
              </span>
            ) : amountToFreeShipping > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-gray-300">
                <Truck className="h-3.5 w-3.5 text-crimson-bright" />
                Add{" "}
                <strong className="font-mono text-cream">
                  {formatINR(amountToFreeShipping)}
                </strong>{" "}
                more for <strong className="text-emerald-400">FREE Shipping</strong>
              </span>
            ) : amountToPriorityDispatch > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-gray-300">
                <Zap className="h-3.5 w-3.5 text-gold" />
                Free Shipping unlocked! Add{" "}
                <strong className="font-mono text-gold">
                  {formatINR(amountToPriorityDispatch)}
                </strong>{" "}
                for <strong>24h Priority Dispatch</strong>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400">
                <Check className="h-3.5 w-3.5" />
                Free Pan-India Shipping + 24h Priority Dispatch Unlocked!
              </span>
            )}
            <span className="font-mono text-[11px] font-bold text-gray-400">
              {progressPercent}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-obsidian-border">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                isClubMember
                  ? "bg-gradient-to-r from-gold to-gold-light"
                  : progressPercent >= 100
                  ? "bg-emerald-400"
                  : "bg-gradient-to-r from-crimson to-gold"
              )}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Empty State */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-obsidian-border bg-obsidian-card text-crimson">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-extrabold uppercase text-cream">
              Your Bag Is Too Quiet.
            </h3>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-gray-400">
              &ldquo;DON&apos;T ASK FOR SPACE. TAKE THE WHOLE BLOCK.&rdquo; — Load up on 480 GSM
              heavyweight drops before sizes vanish.
            </p>
            <Link
              href="/shop"
              onClick={() => setIsCartOpen(false)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-crimson px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-cream shadow-lg shadow-crimson/25 transition hover:bg-crimson-bright"
            >
              Explore Drop &apos;26 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Scrollable Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* 1-Click BRATT CLUB VIP Pass Flywheel (The Souled Store Membership synthesis) */}
              {vipPlan && (
                <div
                  className={cn(
                    "rounded-2xl border p-3.5 transition",
                    isClubMember
                      ? "border-gold/60 bg-gradient-to-r from-gold/15 via-obsidian-card to-gold/10"
                      : "border-gold/30 bg-obsidian-card hover:border-gold/60"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold">
                        <Crown className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-xs font-extrabold uppercase tracking-wide text-gold">
                            {vipPlan.name}
                          </span>
                          <span className="rounded-full bg-gold/20 px-2 py-0.5 font-mono text-[10px] font-bold text-gold">
                            {formatINR(vipPlan.price)}/yr
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-gray-300">
                          {isClubMember ? (
                            <>
                              Saving{" "}
                              <strong className="font-mono text-emerald-400">
                                {formatINR(clubMemberSavings)}
                              </strong>{" "}
                              instantly on this bag + Free Express Delivery!
                            </>
                          ) : (
                            <>
                              Unlock{" "}
                              <strong className="font-mono text-gold">
                                {formatINR(potentialClubSavings)}
                              </strong>{" "}
                              instant member discount on this bag + Free Shipping!
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleClubPass(vipPlan.id)}
                      className={cn(
                        "shrink-0 rounded-lg px-3 py-1.5 font-mono text-[11px] font-extrabold uppercase transition",
                        isClubMember
                          ? "border border-gold/50 bg-obsidian text-gold hover:bg-white/5"
                          : "bg-gold text-obsidian hover:bg-gold-light"
                      )}
                    >
                      {isClubMember ? "ACTIVE ✓" : "+ ADD VIP"}
                    </button>
                  </div>
                </div>
              )}

              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => {
                  const unitPrice = isClubMember
                    ? item.product.memberPrice
                    : item.product.price;
                  return (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-3.5 rounded-2xl border border-obsidian-border bg-obsidian-card p-3"
                    >
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="shrink-0"
                      >
                        <img
                          src={assetPath(item.product.images[0])}
                          alt={item.product.title}
                          className="h-24 w-20 rounded-xl object-cover object-top"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${item.product.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="block truncate text-sm font-bold text-cream hover:text-crimson-bright"
                            >
                              {item.product.title}
                            </Link>
                            <p className="mt-0.5 font-mono text-[11px] text-gray-400">
                              Size: <strong className="text-cream">{item.size}</strong> •{" "}
                              {item.product.colorName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id, item.size)}
                            aria-label="Remove item"
                            className="text-gray-500 transition hover:text-crimson-bright"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-obsidian-border bg-obsidian">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.quantity - 1
                                )
                              }
                              className="px-2.5 py-1 text-gray-300 hover:text-cream"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2 font-mono text-xs font-bold text-cream">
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
                              className="px-2.5 py-1 text-gray-300 hover:text-cream"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="text-right font-mono">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "text-sm font-extrabold",
                                  isClubMember ? "text-gold" : "text-cream"
                                )}
                              >
                                {formatINR(unitPrice * item.quantity)}
                              </span>
                              <span className="text-[11px] text-gray-500 line-through">
                                {formatINR(item.product.mrp * item.quantity)}
                              </span>
                            </div>
                            {isClubMember && (
                              <span className="block text-[10px] font-bold text-gold">
                                VIP RATE APPLIED
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 1-Click Size-Matched Co-ord Upsells */}
              {upsellProducts.length > 0 && (
                <div className="rounded-2xl border border-obsidian-border bg-obsidian-card/70 p-3.5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cream">
                      <Sparkles className="h-3.5 w-3.5 text-gold" />
                      Complete The Co-ord Fit
                    </span>
                    <span className="font-mono text-[10px] text-gray-400">
                      1-Click Match
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {upsellProducts.map((up) => {
                      const targetSize = up.sizes.includes(preferredApparelSize)
                        ? preferredApparelSize
                        : up.sizes[0];
                      return (
                        <div
                          key={up.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-obsidian-border bg-obsidian p-2"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <img
                              src={assetPath(up.images[0])}
                              alt={up.title}
                              className="h-12 w-10 shrink-0 rounded-lg object-cover object-top"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-cream">
                                {up.title}
                              </p>
                              <p className="font-mono text-[11px] text-gold">
                                {formatINR(
                                  isClubMember ? up.memberPrice : up.price
                                )}{" "}
                                <span className="text-gray-500 line-through">
                                  {formatINR(up.mrp)}
                                </span>
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(up, targetSize, 1, true)}
                            className="shrink-0 rounded-lg border border-crimson/50 bg-crimson/15 px-2.5 py-1.5 font-mono text-[11px] font-bold text-crimson-bright transition hover:bg-crimson hover:text-cream"
                          >
                            + Add ({targetSize})
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stackable / Tiered Coupon Input & 1-Click Chips */}
              <div className="rounded-2xl border border-obsidian-border bg-obsidian-card p-3.5">
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gold" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError(null);
                      }}
                      placeholder="Apply promo code (e.g. BRATT10)"
                      className="w-full rounded-xl border border-obsidian-border bg-obsidian py-2 pl-9 pr-3 font-mono text-xs font-bold uppercase text-cream placeholder:text-gray-500 focus:border-gold focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-cream px-3.5 py-2 text-xs font-extrabold uppercase text-obsidian transition hover:bg-gold"
                  >
                    Apply
                  </button>
                </form>
                {couponError && (
                  <p className="mt-1.5 text-[11px] font-medium text-crimson-bright">
                    {couponError}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {COUPONS.map((c) => {
                    const isApplied = activeCoupon?.code === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() =>
                          isApplied ? removeCoupon() : applyCoupon(c.code)
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition",
                          isApplied
                            ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                            : "border-obsidian-border bg-obsidian text-gray-300 hover:border-gold hover:text-gold"
                        )}
                      >
                        {isApplied ? <Check className="h-3 w-3" /> : "+"}
                        {c.code} ({c.label})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Totals & CTAs */}
            <div className="border-t border-obsidian-border bg-obsidian-card p-5">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-400">
                  <span>Bag Subtotal (GST Incl.)</span>
                  <span className="font-mono text-cream">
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
                    <div className="flex justify-between text-gray-400">
                      <span>{selectedClubPlan?.name} Membership</span>
                      <span className="font-mono text-cream">
                        +{formatINR(clubPlanFee)}
                      </span>
                    </div>
                  </>
                )}
                {couponDiscount > 0 && activeCoupon && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Promo ({activeCoupon.code})</span>
                    <span className="font-mono font-bold">
                      -{formatINR(couponDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400">
                  <span>Pan-India Express Shipping</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-obsidian-border pt-2.5 text-base font-extrabold text-cream">
                  <span>Payable Total</span>
                  <span className="font-mono text-lg">{formatINR(grandTotal)}</span>
                </div>
                {totalSavings > 0 && (
                  <p className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-center font-mono text-[11px] font-bold text-emerald-400">
                    You save {formatINR(totalSavings)} on this Drop &apos;26 haul!
                  </p>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-obsidian-border bg-obsidian py-3 text-xs font-extrabold uppercase tracking-wider text-cream transition hover:border-obsidian-hover"
                >
                  View Full Bag
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-crimson py-3 text-xs font-extrabold uppercase tracking-wider text-cream shadow-lg shadow-crimson/25 transition hover:bg-crimson-bright"
                >
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                100% Direct UPI (GPay / PhonePe / Paytm / MobiKwik / BHIM) • 14-Day Easy Returns
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
