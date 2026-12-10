"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Crown,
  Heart,
  Layers,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import {
  getPairWithProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import { assetPath, cn, formatINR } from "@/lib/utils";
import { ProductSize } from "@/types/store";

export function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const product = getProductBySlug(slug);

  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    isClubMember,
    toggleClubPass,
    pincode,
    deliveryEstimate,
    checkPincode,
    showToast,
  } = useStore();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize>("L");
  const [quantity, setQuantity] = useState(1);
  const [pinInput, setPinInput] = useState(pincode);
  const [pinMessage, setPinMessage] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (product) {
      const available =
        product.sizes.find((s) => !product.soldOutSizes?.includes(s)) ??
        product.sizes[0];
      setSelectedSize(available);
      setActiveImage(0);
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-cream">
          Artifact Not Found In Archive
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          This limited release may have been vaulted or moved.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-crimson px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-cream"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Drop &apos;26 Catalog
        </Link>
      </div>
    );
  }

  const wished = isInWishlist(product.id);
  const activePrice = isClubMember ? product.memberPrice : product.price;
  const savings = product.mrp - activePrice;
  const pairProducts = getPairWithProducts(product);
  const relatedProducts = getRelatedProducts(product, 4);
  const isSneaker = product.category === "sneakers";

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity, false);
    router.push("/checkout");
  };

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkPincode(pinInput);
    setPinMessage(res.message);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      showToast("Drop Link Copied", "Ready to share with your crew", "gold");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 font-mono text-xs text-gray-400">
        <Link href="/" className="hover:text-cream">
          HOME
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-cream">
          SHOP
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/shop?category=${product.category}`}
          className="uppercase hover:text-cream"
        >
          {product.category.replace("-", " ")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-bold text-cream">{product.title}</span>
      </nav>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-6">
          <div className="sticky top-24 space-y-3.5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-obsidian-border bg-obsidian-card">
              <img
                src={assetPath(product.images[activeImage] ?? product.images[0])}
                alt={product.title}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-crimson px-3 py-1 font-mono text-xs font-extrabold text-cream shadow-lg">
                  -{product.discountPercent}% OFF
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-obsidian/85 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-cream backdrop-blur-md">
                  <span className="h-3 w-0.5 bg-gold" />
                  {product.fitTag}
                </span>
              </div>

              <div className="absolute right-4 top-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Toggle Wishlist"
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition",
                    wished
                      ? "border-crimson bg-crimson text-cream"
                      : "border-white/20 bg-obsidian/80 text-cream hover:border-crimson"
                  )}
                >
                  <Heart className={cn("h-4 w-4", wished && "fill-current")} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share Drop"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-cream backdrop-blur-md transition hover:border-gold hover:text-gold"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>

              <div className="absolute bottom-4 left-4 rounded-xl border border-white/15 bg-obsidian/85 px-3 py-1.5 font-mono text-xs font-bold uppercase text-gold backdrop-blur-md">
                {product.fabricBadge}
              </div>
            </div>

            {/* Thumbnail Strip */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={cn(
                      "aspect-[3/4] overflow-hidden rounded-2xl border-2 transition",
                      activeImage === idx
                        ? "border-crimson"
                        : "border-obsidian-border opacity-65 hover:opacity-100"
                    )}
                  >
                    <img
                      src={assetPath(img)}
                      alt={`${product.title} view ${idx + 1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Buy Box */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
              {product.colorName} {product.gsm ? `• ${product.gsm} GSM` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-border bg-obsidian-card px-3 py-1 font-mono text-xs font-bold text-cream">
              <Star className="h-3.5 w-3.5 fill-gold text-gold" />
              {product.rating.toFixed(1)} ({product.reviewCount} Verified Reviews)
            </span>
          </div>

          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
            {product.title}
          </h1>
          <p className="mt-1 text-sm text-gray-400">{product.subtitle}</p>

          {/* Price & Club Member Box */}
          <div className="mt-5 rounded-2xl border border-obsidian-border bg-obsidian-card p-5">
            <div className="flex flex-wrap items-baseline gap-3 font-mono">
              <span className="text-3xl font-extrabold text-cream">
                {formatINR(activePrice)}
              </span>
              <span className="text-base text-gray-500 line-through">
                MRP {formatINR(product.mrp)}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-400">
                YOU SAVE {formatINR(savings)} ({product.discountPercent}%)
              </span>
            </div>
            <p className="mt-1.5 text-xs text-gray-400">
              Inclusive of all taxes (GST). Free Pan-India Express Shipping.
            </p>

            {/* Interactive 1-Click BRATT Club Price Unlock */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/35 bg-gold/10 p-3">
              <div className="flex items-center gap-2 text-xs">
                <Crown className="h-4 w-4 shrink-0 text-gold" />
                <span className="text-cream">
                  BRATT Club VIP Price:{" "}
                  <strong className="font-mono text-sm text-gold">
                    {formatINR(product.memberPrice)}
                  </strong>{" "}
                  (Extra {formatINR(product.price - product.memberPrice)} OFF)
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleClubPass("club-12m")}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-mono text-[11px] font-extrabold uppercase transition",
                  isClubMember
                    ? "border border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "bg-gold text-obsidian hover:bg-gold-light"
                )}
              >
                {isClubMember ? "VIP UNLOCKED ✓" : "UNLOCK FOR ₹199/YR"}
              </button>
            </div>
          </div>

          {/* Shop by Variant / Capsule Strip */}
          {product.variantLinks && product.variantLinks.length > 0 && (
            <div className="mt-6">
              <span className="block font-mono text-xs font-bold uppercase tracking-wider text-gray-300">
                Shop Matching Capsule / Colorways
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.variantLinks.map((variant) => {
                  const isCurrent = variant.slug === product.slug;
                  return (
                    <Link
                      key={variant.slug + variant.label}
                      href={`/product/${variant.slug}`}
                      className={cn(
                        "group flex items-center gap-2 rounded-xl border p-1.5 pr-3 transition",
                        isCurrent
                          ? "border-cream bg-obsidian-card"
                          : "border-obsidian-border bg-obsidian hover:border-obsidian-hover",
                        variant.soldOut && "opacity-50"
                      )}
                    >
                      <img
                        src={assetPath(variant.image)}
                        alt={variant.label}
                        className="h-10 w-8 rounded-lg object-cover object-top"
                      />
                      <div>
                        <span className="block text-xs font-bold text-cream">
                          {variant.label}
                        </span>
                        {variant.soldOut && (
                          <span className="font-mono text-[9px] uppercase text-crimson-bright">
                            Vaulted
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector + Size Guide Modal Trigger */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-gray-300">
                Select Size:{" "}
                <strong className="text-cream">{selectedSize}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-gold hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" /> Size Chart (IN / CM)
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((sz) => {
                const soldOut = product.soldOutSizes?.includes(sz);
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={soldOut}
                    onClick={() => setSelectedSize(sz)}
                    className={cn(
                      "min-w-[3.4rem] rounded-xl border px-4 py-3 font-mono text-xs font-extrabold transition",
                      soldOut
                        ? "cursor-not-allowed border-obsidian-border bg-obsidian/40 text-gray-600 line-through"
                        : active
                        ? "border-cream bg-cream text-obsidian shadow-lg"
                        : "border-obsidian-border bg-obsidian-card text-cream hover:border-obsidian-hover"
                    )}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>

            <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-emerald-400">
              <Zap className="h-3.5 w-3.5" /> In stock &amp; ready for 24-hour express dispatch
            </p>
          </div>

          {/* Quantity + Dual Action Stack */}
          <div className="mt-6 space-y-3">
            <div className="flex gap-3">
              <div className="inline-flex items-center rounded-xl border border-obsidian-border bg-obsidian-card">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3.5 text-gray-300 hover:text-cream"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-3 font-mono text-sm font-extrabold text-cream">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3.5 py-3.5 text-gray-300 hover:text-cream"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product, selectedSize, quantity, true)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cream px-6 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-gold sm:text-sm"
              >
                <ShoppingBag className="h-4 w-4" />
                Add To Bag
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-crimson px-6 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/25 transition hover:bg-crimson-bright sm:text-sm"
            >
              Buy Now via Razorpay / UPI — {formatINR(activePrice * quantity)}
            </button>
          </div>

          {/* Imperative Garment Inner-Label Quote */}
          <div className="mt-6 rounded-2xl border border-crimson/35 bg-gradient-to-r from-crimson/15 via-obsidian-card to-obsidian-card p-4">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-crimson-bright">
              STITCHED WOVEN HEM MANIFESTO:
            </span>
            <p className="mt-1 font-display text-base font-extrabold uppercase text-cream">
              &ldquo;{product.garmentQuote}&rdquo;
            </p>
          </div>

          {/* Pincode Delivery ETA Checker */}
          <div className="mt-6 rounded-2xl border border-obsidian-border bg-obsidian-card p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cream">
              <Truck className="h-4 w-4 text-crimson" />
              Check Free Express Delivery &amp; COD
            </div>
            <form onSubmit={handlePinCheck} className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-crimson" />
                <input
                  type="text"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit pincode"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian py-2.5 pl-9 pr-3 font-mono text-xs font-bold text-cream focus:border-crimson focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl border border-obsidian-border bg-obsidian px-4 py-2.5 font-mono text-xs font-bold uppercase text-gold hover:border-gold"
              >
                Verify
              </button>
            </form>
            {pinMessage && (
              <p className="mt-2 font-mono text-xs text-emerald-400">{pinMessage}</p>
            )}
            {deliveryEstimate && !pinMessage && (
              <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Delivering to {deliveryEstimate.city} ({deliveryEstimate.pincode}) —{" "}
                {deliveryEstimate.eta}
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-obsidian-border pt-3 text-[11px] text-gray-300">
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5 text-gold" /> 14-Day Easy Size Swaps
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Razorpay Verified
              </span>
            </div>
          </div>

          {/* Craft, Description & Care Specs */}
          <div className="mt-6 space-y-4 rounded-2xl border border-obsidian-border bg-obsidian-card p-5">
            <div>
              <h3 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase text-cream">
                <Layers className="h-4 w-4 text-gold" /> Craft &amp; Architecture
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-300">
                {product.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {product.highlights.map((hl, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-obsidian-border bg-obsidian p-3 text-xs text-gray-200"
                >
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-bright" />
                  <span>{hl}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-obsidian-border pt-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Garment Care Protocol:
              </span>
              <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-gray-400">
                {product.careInstructions.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Pair It With Cross-Sell Section */}
      {pairProducts.length > 0 && (
        <section className="mt-16 border-t border-obsidian-border pt-14">
          <div className="mb-6">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
              COMPLETE THE CO-ORD SILHOUETTE
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase text-cream">
              PAIR IT WITH
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pairProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Verified Buyer Reviews */}
      <section className="mt-16 border-t border-obsidian-border pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-crimson-bright">
              STREET VERIFIED PROOF
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase text-cream">
              VERIFIED REBEL REVIEWS ({product.reviewCount})
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-obsidian-border bg-obsidian-card px-4 py-2.5">
            <Star className="h-5 w-5 fill-gold text-gold" />
            <span className="font-mono text-lg font-extrabold text-cream">
              {product.rating.toFixed(1)} / 5.0
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {product.reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl border border-obsidian-border bg-obsidian-card p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-gold">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="font-mono text-[11px] text-gray-500">
                  {rev.date}
                </span>
              </div>
              <h4 className="mt-3 font-display text-sm font-extrabold text-cream">
                {rev.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-300">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-obsidian-border pt-3 font-mono text-[11px]">
                <span className="font-bold text-cream">
                  {rev.author} • {rev.city}
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  Verified • Size {rev.verifiedSize}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Drops */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-obsidian-border pt-14">
          <h2 className="mb-6 font-display text-2xl font-extrabold uppercase text-cream">
            MORE FROM THIS DIVISION
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        isSneaker={isSneaker}
      />
    </div>
  );
}
