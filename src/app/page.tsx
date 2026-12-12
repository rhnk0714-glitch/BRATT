"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Crown,
  Flame,
  Layers,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import { CATEGORY_TILES, PRODUCTS } from "@/data/products";
import { COUPONS } from "@/data/coupons";
import { HERO_CONTENT } from "@/data/quotes";
import { CLUB_PLANS, SITE_CONFIG } from "@/data/siteConfig";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { QuoteMarquee } from "@/components/QuoteMarquee";
import { ManifestoSection } from "@/components/ManifestoSection";
import { assetPath, cn, formatINR } from "@/lib/utils";
import { ProductSize } from "@/types/store";

const QUICK_FILTER_TABS = [
  { id: "trending", label: "Trending Drops" },
  { id: "all", label: "All Archive" },
  { id: "hoodies", label: "480 GSM Hoodies" },
  { id: "oversized-tees", label: "Oversized Tees" },
  { id: "sweatpants-cargos", label: "Cargos & Joggers" },
  { id: "sneakers", label: "Sneaker Lab" },
  { id: "jackets", label: "Winter Armor" },
  { id: "co-ords", label: "Co-ord Sets" },
];

export default function HomePage() {
  const {
    addToCart,
    applyCoupon,
    isClubMember,
    toggleClubPass,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<string>("trending");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // Spotlight product (first hoodie or first featured item)
  const spotlightProduct = useMemo(
    () =>
      PRODUCTS.find((p) => p.category === "hoodies") ??
      PRODUCTS[0],
    []
  );

  const [spotlightSize, setSpotlightSize] = useState<ProductSize>("L");

  const filteredProducts = useMemo(() => {
    if (activeTab === "trending") {
      const trending = PRODUCTS.filter((p) => p.isTrending || p.isFeatured);
      return (trending.length >= 4 ? trending : PRODUCTS).slice(0, 8);
    }
    if (activeTab === "all") {
      return PRODUCTS.slice(0, 8);
    }
    return PRODUCTS.filter((p) => p.category === activeTab).slice(0, 8);
  }, [activeTab]);

  const vipPlan = CLUB_PLANS.find((p) => p.id === "club-12m") ?? CLUB_PLANS[0];

  const handleCopyCoupon = (code: string, desc: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    applyCoupon(code);
    showToast(`Copied & Queued: ${code}`, desc, "gold");
    setTimeout(() => setCopiedCode(null), 2200);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    showToast(
      "Welcome to the BRATT Inner Circle",
      "Use code BRATT10 for instant 10% OFF your first haul",
      "emerald"
    );
  };

  return (
    <div className="relative">
      {/* =====================================================================
          1. ASYMMETRIC IMPERATIVE HERO (Velora Dark Luxury + BRATT Attitude)
      ====================================================================== */}
      <section className="relative overflow-hidden border-b border-obsidian-border bg-bratt-grid pb-16 pt-8 sm:pb-24 sm:pt-12">
        {/* Ambient Crimson & Gold Glow */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-crimson/20 blur-[130px]" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-[24rem] w-[24rem] rounded-full bg-gold/10 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy & Promo Architecture */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-crimson/40 bg-crimson/10 px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 animate-ping rounded-full bg-crimson-bright" />
                <span className="font-mono text-[11px] font-extrabold uppercase tracking-widest text-crimson-bright">
                  {HERO_CONTENT.eyebrow}
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-tight text-cream sm:text-6xl xl:text-7xl">
                {HERO_CONTENT.headlineTop}
                <span className="block bg-gradient-to-r from-cream via-crimson-bright to-gold bg-clip-text text-transparent">
                  {HERO_CONTENT.headlineAccent}
                </span>
              </h1>

              {/* Imperative Quote Callout */}
              <div className="mt-5 inline-block rounded-r-xl border-l-4 border-crimson bg-obsidian-card/90 px-4 py-2.5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-gold">
                  &ldquo;{HERO_CONTENT.manifestoNote}&rdquo;
                </p>
              </div>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
                {HERO_CONTENT.subtitle}
              </p>

              {/* Dual CTA Row */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-crimson px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/30 transition hover:-translate-y-0.5 hover:bg-crimson-bright sm:text-sm"
                >
                  Shop Drop &apos;26 <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/club"
                  className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-obsidian-card px-6 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-gold transition hover:border-gold hover:bg-gold/10 sm:text-sm"
                >
                  <Crown className="h-4 w-4" />
                  Unlock VIP Member Prices
                </Link>
              </div>

              {/* 3 Stackable/Tiered Promo Code Cards (Click to Copy) */}
              <div className="mt-8">
                <p className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-gray-400">
                  Tap Any Drop Code To Copy &amp; Queue:
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {COUPONS.map((c) => {
                    const isCopied = copiedCode === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleCopyCoupon(c.code, c.description)}
                        className={cn(
                          "group flex flex-col justify-between rounded-xl border p-3 text-left transition hover:-translate-y-0.5",
                          c.accentColor === "crimson"
                            ? "border-crimson/40 bg-crimson/10 hover:border-crimson"
                            : c.accentColor === "gold"
                            ? "border-gold/40 bg-gold/10 hover:border-gold"
                            : "border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-400"
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className={cn(
                              "font-mono text-xs font-extrabold",
                              c.accentColor === "crimson"
                                ? "text-crimson-bright"
                                : c.accentColor === "gold"
                                ? "text-gold"
                                : "text-emerald-400"
                            )}
                          >
                            {c.label}
                          </span>
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-gray-400 group-hover:text-cream" />
                          )}
                        </div>
                        <div className="mt-1.5 flex items-baseline justify-between">
                          <span className="font-mono text-sm font-extrabold tracking-wider text-cream">
                            {c.code}
                          </span>
                          <span className="font-mono text-[10px] text-gray-400">
                            Min ₹{c.minOrderValue}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4 Micro Authority Stats */}
              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-obsidian-border pt-6 sm:grid-cols-4">
                <div>
                  <p className="font-display text-xl font-extrabold text-cream">
                    {SITE_CONFIG.stats.happyRebels}
                  </p>
                  <p className="text-[11px] text-gray-400">Rebels Dressed</p>
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-gold">
                    {SITE_CONFIG.stats.heavyweightGsm}
                  </p>
                  <p className="text-[11px] text-gray-400">French Terry Armor</p>
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-cream">
                    {SITE_CONFIG.stats.avgRating}
                  </p>
                  <p className="text-[11px] text-gray-400">Verified Fit Score</p>
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-emerald-400">
                    24H
                  </p>
                  <p className="text-[11px] text-gray-400">Express Dispatch</p>
                </div>
              </div>
            </div>

            {/* Right Bento Lookbook Collage */}
            <div className="grid grid-cols-12 gap-3.5 lg:col-span-5">
              {/* Main Tall Editorial Card */}
              <Link
                href="/shop"
                className="group relative col-span-7 row-span-2 aspect-[3/4.3] overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card"
              >
                <img
                  src={assetPath("/images/bratt-hero-editorial.png")}
                  alt="BRATT Drop 26 Campaign"
                  className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                <div className="absolute left-3 top-3 rounded-full bg-crimson px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase text-cream">
                  CAMPAIGN &apos;26
                </div>
                <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/15 bg-obsidian/85 p-3 backdrop-blur-md">
                  <p className="font-mono text-[10px] font-bold uppercase text-gold">
                    480 GSM HEAVYWEIGHT
                  </p>
                  <div className="mt-0.5 flex items-center justify-between">
                    <span className="font-display text-sm font-extrabold uppercase text-cream">
                      OBSIDIAN ARMOR EDIT
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-crimson-bright" />
                  </div>
                </div>
              </Link>

              {/* Top-Right Bento Tile: Sneaker Lab */}
              <Link
                href="/shop?category=sneakers"
                className="group relative col-span-5 aspect-[4/4.6] overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card"
              >
                <img
                  src={assetPath("/images/bratt-sneaker-lab.png")}
                  alt="BRATT Sneaker Lab"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <span className="font-mono text-[9px] font-bold uppercase text-crimson-bright">
                    FRESH OUT THE LAB
                  </span>
                  <p className="font-display text-xs font-extrabold uppercase text-cream">
                    CHUNK SOLE SNEAKERS
                  </p>
                </div>
              </Link>

              {/* Bottom-Right Bento Tile: Bone Ivory Zip */}
              <Link
                href="/shop?category=hoodies"
                className="group relative col-span-5 aspect-[4/4.6] overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card"
              >
                <img
                  src={assetPath("/images/bratt-hoodie-ivory.png")}
                  alt="Bone Ivory Heavy Zip Hoodie"
                  className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <span className="font-mono text-[9px] font-bold uppercase text-gold">
                    UP TO 46% OFF
                  </span>
                  <p className="font-display text-xs font-extrabold uppercase text-cream">
                    WINTER ZIP ARMOR
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. KINETIC STREETWEAR QUOTE MARQUEE
      ====================================================================== */}
      <QuoteMarquee variant="crimson" />

      {/* =====================================================================
          3. DEPARTMENT SPLIT GATEWAY (Inspired by The Souled Store MEN/WOMEN/SNEAKERS)
      ====================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-crimson-bright">
              CHOOSE YOUR ARENA
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
              THREE DIVISIONS. ZERO COMPROMISE.
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold hover:underline"
          >
            Browse Complete Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: "MEN'S ARCHIVE",
              sub: "480 GSM Hoodies • Boxy Tees • Tactical Cargos",
              tag: "DROP '26 // MEN",
              href: "/shop?gender=men",
              image: "/images/bratt-jacket-armor.png",
            },
            {
              title: "WOMEN'S EDIT",
              sub: "Oversized Co-ords • Cropped Puffers • Wide Sweats",
              tag: "DROP '26 // WOMEN",
              href: "/shop?gender=women",
              image: "/images/bratt-coord-womens.png",
            },
            {
              title: "BRATT SNEAKER LAB",
              sub: "Dual-Density Phylon • Suede & Basalt Silhouettes",
              tag: "FOOTWEAR DIVISION",
              href: "/shop?category=sneakers",
              image: "/images/bratt-sneaker-lab.png",
            },
          ].map((div) => (
            <Link
              key={div.title}
              href={div.href}
              className="group relative aspect-[4/4.6] overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card"
            >
              <img
                src={assetPath(div.image)}
                alt={div.title}
                className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/35 to-transparent" />
              <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-obsidian/75 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-gold backdrop-blur-md">
                {div.tag}
              </div>
              <div className="absolute inset-x-4 bottom-4">
                <h3 className="font-display text-2xl font-extrabold uppercase text-cream group-hover:text-crimson-bright">
                  {div.title}
                </h3>
                <p className="mt-1 text-xs text-gray-300">{div.sub}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-obsidian transition group-hover:bg-crimson group-hover:text-cream">
                  Enter Division <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. SHOP BY SILHOUETTE (Velora 3:4 Tiles + TSS Category Clarity)
      ====================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
              ENGINEERED PROPORTIONS
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
              SHOP BY SILHOUETTE
            </h2>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_TILES.slice(0, 6).map((tile) => (
            <Link
              key={tile.id}
              href={`/shop?category=${tile.id}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-obsidian-border bg-obsidian-card transition hover:-translate-y-1 hover:border-obsidian-hover"
            >
              <img
                src={assetPath(tile.image)}
                alt={tile.title}
                className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />
              <div className="absolute left-2.5 top-2.5 rounded-md bg-obsidian/80 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-gold backdrop-blur-sm">
                {tile.tag}
              </div>
              <div className="absolute inset-x-3 bottom-3">
                <h3 className="font-display text-sm font-extrabold uppercase leading-tight text-cream group-hover:text-crimson-bright">
                  {tile.title}
                </h3>
                <p className="mt-0.5 font-mono text-[10px] text-gray-300">
                  {tile.itemCount}+ Drops
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          5. QUICK-FILTER PILLS + 4-COLUMN BEST-SELLERS GRID
      ====================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-crimson-bright">
              <Flame className="h-3.5 w-3.5" /> HIGH-VELOCITY RELEASES
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
              DROP &apos;26 HEADLINERS
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-obsidian-border bg-obsidian-card px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-cream transition hover:border-crimson hover:text-crimson-bright"
          >
            View All {PRODUCTS.length} Drops <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Horizontal Scrollable Pill Filter Bar (The Souled Store pattern) */}
        <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {QUICK_FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition",
                  active
                    ? "border-cream bg-cream text-obsidian shadow-md"
                    : "border-obsidian-border bg-obsidian-card text-gray-300 hover:border-obsidian-hover hover:text-cream"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 4-Column Product Grid */}
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* =====================================================================
          6. HIGH-CONTRAST CREAM MANIFESTO & QUOTES WALL
      ====================================================================== */}
      <ManifestoSection />

      {/* =====================================================================
          7. 2-COLUMN PRODUCT SPOTLIGHT (480 GSM Heavyweight Quick-Buy)
      ====================================================================== */}
      {spotlightProduct && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="overflow-hidden rounded-3xl border border-obsidian-border bg-obsidian-card shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="relative aspect-[4/4.5] bg-obsidian-surface lg:col-span-6 lg:aspect-auto">
                <img
                  src={assetPath(spotlightProduct.images[0])}
                  alt={spotlightProduct.title}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-crimson px-3 py-1 font-mono text-xs font-extrabold text-cream">
                    HERO ARTIFACT • -{spotlightProduct.discountPercent}% OFF
                  </span>
                  <span className="rounded-full border border-white/20 bg-obsidian/80 px-3 py-1 font-mono text-xs font-bold text-gold backdrop-blur-md">
                    {spotlightProduct.fabricBadge}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:p-12">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
                  ENGINEERED SPOTLIGHT // ARCHIVE NO. 01
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
                  {spotlightProduct.title}
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  {spotlightProduct.subtitle}
                </p>

                <blockquote className="mt-4 rounded-xl border-l-4 border-crimson bg-obsidian p-3.5 font-mono text-xs font-bold uppercase text-cream">
                  &ldquo;{spotlightProduct.garmentQuote}&rdquo;
                </blockquote>

                <p className="mt-4 text-sm leading-relaxed text-gray-300">
                  {spotlightProduct.description}
                </p>

                {/* Price Box */}
                <div className="mt-6 flex flex-wrap items-baseline gap-3 font-mono">
                  <span className="text-3xl font-extrabold text-cream">
                    {formatINR(
                      isClubMember
                        ? spotlightProduct.memberPrice
                        : spotlightProduct.price
                    )}
                  </span>
                  <span className="text-base text-gray-500 line-through">
                    {formatINR(spotlightProduct.mrp)}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
                    YOU SAVE{" "}
                    {formatINR(
                      spotlightProduct.mrp -
                        (isClubMember
                          ? spotlightProduct.memberPrice
                          : spotlightProduct.price)
                    )}
                  </span>
                </div>

                {/* Size Selector */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-gray-300">
                      Select Oversized Fit Size
                    </span>
                    <span className="font-mono text-emerald-400">
                      ● In Stock — Ready for 24h Dispatch
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {spotlightProduct.sizes.map((sz) => {
                      const soldOut = spotlightProduct.soldOutSizes?.includes(sz);
                      const active = spotlightSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          disabled={soldOut}
                          onClick={() => setSpotlightSize(sz)}
                          className={cn(
                            "min-w-[3.1rem] rounded-xl border px-3.5 py-2.5 font-mono text-xs font-extrabold transition",
                            soldOut
                              ? "cursor-not-allowed border-obsidian-border bg-obsidian/40 text-gray-600 line-through"
                              : active
                              ? "border-cream bg-cream text-obsidian"
                              : "border-obsidian-border bg-obsidian text-cream hover:border-obsidian-hover"
                          )}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      addToCart(spotlightProduct, spotlightSize, 1, true)
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-crimson px-6 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/25 transition hover:bg-crimson-bright"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add To Bag —{" "}
                    {formatINR(
                      isClubMember
                        ? spotlightProduct.memberPrice
                        : spotlightProduct.price
                    )}
                  </button>
                  <Link
                    href={`/product/${spotlightProduct.slug}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-obsidian-border bg-obsidian px-6 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream transition hover:border-obsidian-hover"
                  >
                    Full Garment Specs <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          8. BRATT CLUB VIP MEMBERSHIP FLYWHEEL BANNER (Souled Store Inspired)
      ====================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-br from-[#1B150C] via-obsidian-card to-[#240B13] p-8 sm:p-12">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-widest text-gold">
                <Crown className="h-3.5 w-3.5" /> THE BRATT CLUB // VIP ACCESS
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
                ADD VIP TO BAG. UNLOCK MEMBER PRICES{" "}
                <span className="text-gold">INSTANTLY.</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-300">
                Inspired by India&apos;s best loyalty drops: activate your 12-Month{" "}
                <strong className="text-gold">
                  {vipPlan?.name ?? "BRATT IMPERATIVE VIP"}
                </strong>{" "}
                for just{" "}
                <strong className="font-mono text-cream">
                  {formatINR(vipPlan?.price ?? 199)}/year
                </strong>{" "}
                (Save 75%) and slash an extra 12–18% off every single hoodie, tee, and sneaker
                right now + Free Express Delivery on ₹0 minimum order.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggleClubPass(vipPlan?.id ?? "club-12m")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider transition",
                  isClubMember
                    ? "border border-emerald-400 bg-emerald-500/20 text-emerald-300"
                    : "bg-gold text-obsidian shadow-xl shadow-gold/20 hover:bg-gold-light"
                )}
              >
                <Crown className="h-4 w-4" />
                {isClubMember
                  ? "VIP Pass Active Site-Wide ✓"
                  : `Activate VIP — ${formatINR(vipPlan?.price ?? 199)}/yr`}
              </button>
              <Link
                href="/club"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-obsidian/70 px-5 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream hover:border-gold"
              >
                Compare Tiers <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. 4-CARD TRUST BAR + VIP DROP NEWSLETTER
      ====================================================================== */}
      <section className="border-t border-obsidian-border bg-obsidian-card/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Layers,
                title: "260–480 GSM Heavy Gauge",
                desc: "Pre-shrunk combed Supima & double-brushed French Terry built to hold boxy structure.",
              },
              {
                icon: Truck,
                title: "24h Pan-India Express",
                desc: "Free express shipping on every drop across 19,000+ Indian pincodes with live tracking.",
              },
              {
                icon: RotateCcw,
                title: "14-Day Zero-Friction Swaps",
                desc: "Instant doorstep size exchanges & hassle-free returns — no questions asked.",
              },
              {
                icon: ShieldCheck,
                title: "Direct 1-Tap UPI Checkout",
                desc: "Jump straight into GPay, PhonePe, Paytm, MobiKwik, or BHIM with zero payment gateway fees.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-obsidian-border bg-obsidian p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson/15 text-crimson-bright">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-sm font-extrabold uppercase text-cream">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* VIP Drop Newsletter */}
          <div className="mt-12 rounded-3xl border border-obsidian-border bg-obsidian p-8 text-center sm:p-12">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-crimson-bright">
              <Sparkles className="h-3.5 w-3.5" /> PRIVATE DROP DISPATCH
            </span>
            <h3 className="mx-auto mt-2 max-w-xl font-display text-2xl font-extrabold uppercase text-cream sm:text-3xl">
              GET EARLY VAULT LINKS + EXTRA 10% OFF YOUR FIRST HAUL
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs text-gray-400">
              Limited numbered runs sell out fast. Drop your email for private SMS/email
              access 2 hours before public release.
            </p>

            {subscribed ? (
              <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-6 py-3 font-mono text-xs font-bold text-emerald-300">
                <Zap className="h-4 w-4" />
                YOU&apos;RE IN THE ARCHIVE — USE CODE{" "}
                <span className="underline">BRATT10</span> AT CHECKOUT
              </div>
            ) : (
              <form
                onSubmit={handleNewsletter}
                className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email for early drop links..."
                  className="flex-1 rounded-xl border border-obsidian-border bg-obsidian-card px-4 py-3.5 text-xs text-cream placeholder:text-gray-500 focus:border-crimson focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-cream px-6 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-obsidian transition hover:bg-gold"
                >
                  Unlock 10% Off
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
