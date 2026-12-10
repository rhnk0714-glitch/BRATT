"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { CATEGORY_TILES, PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { cn, formatINR } from "@/lib/utils";
import { GenderSegment, ProductCategory, ProductFit, ProductSize } from "@/types/store";

const GENDER_OPTIONS: { id: "all" | GenderSegment; label: string }[] = [
  { id: "all", label: "All Divisions" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
  { id: "sneakers", label: "Sneaker Lab" },
];

const FIT_OPTIONS: ProductFit[] = [
  "OVERSIZED FIT",
  "BOX FIT",
  "HEAVY ARMOR FIT",
  "RELAXED FIT",
  "CHUNK LAB FIT",
  "CO-ORD SET",
];

const SIZE_OPTIONS: ProductSize[] = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "UK7",
  "UK8",
  "UK9",
  "UK10",
  "UK11",
];

type SortMode =
  | "featured"
  | "discount"
  | "price-asc"
  | "price-desc"
  | "rating";

function ShopCatalogInner() {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedCategory, setSelectedCategory] = useState<"all" | ProductCategory>(
    (searchParams.get("category") as ProductCategory) || "all"
  );
  const [selectedGender, setSelectedGender] = useState<"all" | GenderSegment>(
    (searchParams.get("gender") as GenderSegment) || "all"
  );
  const [selectedFit, setSelectedFit] = useState<"all" | ProductFit>("all");
  const [selectedSize, setSelectedSize] = useState<"all" | ProductSize>("all");
  const [minDiscount, setMinDiscount] = useState<number>(
    Number(searchParams.get("discount") || 0)
  );
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sortBy, setSortBy] = useState<SortMode>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params when navigating from Navbar links
  useEffect(() => {
    const cat = searchParams.get("category") as ProductCategory | null;
    const gen = searchParams.get("gender") as GenderSegment | null;
    const disc = searchParams.get("discount");
    const qParam = searchParams.get("q");

    setSelectedCategory(cat || "all");
    setSelectedGender(gen || "all");
    setMinDiscount(disc ? Number(disc) : 0);
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedGender("all");
    setSelectedFit("all");
    setSelectedSize("all");
    setMinDiscount(0);
    setMaxPrice(5000);
    setSortBy("featured");
  };

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (selectedGender !== "all") {
        if (selectedGender === "sneakers") {
          if (p.category !== "sneakers" && p.gender !== "sneakers") return false;
        } else if (p.gender !== selectedGender && p.gender !== "unisex") {
          return false;
        }
      }
      if (selectedFit !== "all" && p.fitTag !== selectedFit) return false;
      if (selectedSize !== "all") {
        if (
          !p.sizes.includes(selectedSize) ||
          p.soldOutSizes?.includes(selectedSize)
        ) {
          return false;
        }
      }
      if (minDiscount > 0 && p.discountPercent < minDiscount) return false;
      if (p.price > maxPrice) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const hay =
          `${p.title} ${p.subtitle} ${p.category} ${p.fitTag} ${p.fabricBadge} ${p.colorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case "discount":
          return b.discountPercent - a.discountPercent;
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating;
        default:
          return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      }
    });
  }, [
    selectedCategory,
    selectedGender,
    selectedFit,
    selectedSize,
    minDiscount,
    maxPrice,
    query,
    sortBy,
  ]);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-obsidian-border pb-3">
        <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold uppercase text-cream">
          <Filter className="h-4 w-4 text-crimson" /> Refine Archive
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-gold hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Division / Gender */}
      <div>
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-gray-400">
          Division
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {GENDER_OPTIONS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGender(g.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                selectedGender === g.id
                  ? "border-cream bg-cream text-obsidian"
                  : "border-obsidian-border bg-obsidian text-gray-300 hover:border-obsidian-hover"
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Silhouette Category */}
      <div>
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-gray-400">
          Category
        </h4>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition",
              selectedCategory === "all"
                ? "border-crimson bg-crimson/15 text-cream"
                : "border-obsidian-border bg-obsidian text-gray-300 hover:border-obsidian-hover"
            )}
          >
            <span>All Categories</span>
            <span className="font-mono text-[10px] text-gray-400">
              {PRODUCTS.length}
            </span>
          </button>
          {CATEGORY_TILES.map((cat) => {
            const count = PRODUCTS.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition",
                  selectedCategory === cat.id
                    ? "border-crimson bg-crimson/15 text-cream"
                    : "border-obsidian-border bg-obsidian text-gray-300 hover:border-obsidian-hover"
                )}
              >
                <span>{cat.title}</span>
                <span className="font-mono text-[10px] text-gray-400">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* In-Stock Size Grid */}
      <div>
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-gray-400">
          In-Stock Size
        </h4>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize("all")}
            className={cn(
              "rounded-lg border py-1.5 font-mono text-[11px] font-bold transition",
              selectedSize === "all"
                ? "border-cream bg-cream text-obsidian"
                : "border-obsidian-border bg-obsidian text-gray-300"
            )}
          >
            ANY
          </button>
          {SIZE_OPTIONS.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={cn(
                "rounded-lg border py-1.5 font-mono text-[11px] font-bold transition",
                selectedSize === sz
                  ? "border-cream bg-cream text-obsidian"
                  : "border-obsidian-border bg-obsidian text-gray-300 hover:border-obsidian-hover"
              )}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Product Fit */}
      <div>
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-gray-400">
          Silhouette Fit
        </h4>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedFit("all")}
            className={cn(
              "rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold uppercase",
              selectedFit === "all"
                ? "border-gold bg-gold/20 text-gold"
                : "border-obsidian-border bg-obsidian text-gray-300"
            )}
          >
            ALL FITS
          </button>
          {FIT_OPTIONS.map((fit) => (
            <button
              key={fit}
              type="button"
              onClick={() => setSelectedFit(fit)}
              className={cn(
                "rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold uppercase",
                selectedFit === fit
                  ? "border-gold bg-gold/20 text-gold"
                  : "border-obsidian-border bg-obsidian text-gray-300 hover:border-obsidian-hover"
              )}
            >
              {fit}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price Slider */}
      <div>
        <div className="mb-2 flex items-center justify-between font-mono text-xs">
          <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
            Max Price
          </span>
          <span className="font-bold text-cream">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={699}
          max={5000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-crimson"
        />
      </div>

      {/* Drop Discount Filter */}
      <div>
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-gray-400">
          Minimum Drop Discount
        </h4>
        <div className="flex gap-2">
          {[0, 35, 45].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setMinDiscount(d)}
              className={cn(
                "flex-1 rounded-xl border py-2 font-mono text-xs font-bold transition",
                minDiscount === d
                  ? "border-crimson bg-crimson text-cream"
                  : "border-obsidian-border bg-obsidian text-gray-300"
              )}
            >
              {d === 0 ? "All" : `${d}%+ OFF`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-crimson-bright">
              <Sparkles className="h-3.5 w-3.5" /> BRATT ARCHIVE CATALOG // DROP &apos;26
            </span>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold uppercase tracking-tight text-cream sm:text-4xl">
              {selectedCategory === "all"
                ? "ALL HEAVYWEIGHT RELEASES"
                : CATEGORY_TILES.find((c) => c.id === selectedCategory)?.title ??
                  "ARCHIVE DROPS"}
            </h1>
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              Every garment includes GST-inclusive pricing, 14-day size swaps, and instant BRATT
              Club VIP discounts.
            </p>
          </div>

          <div className="font-mono text-xs text-gray-400">
            Showing{" "}
            <strong className="text-cream">{filteredProducts.length}</strong> of{" "}
            {PRODUCTS.length} Artifacts
          </div>
        </div>

        {/* Search + Sort Bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by silhouette, GSM, colorway, fit..."
              className="w-full rounded-xl border border-obsidian-border bg-obsidian py-3 pl-10 pr-4 text-xs text-cream placeholder:text-gray-500 focus:border-crimson focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 text-xs font-bold text-cream lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-crimson" />
              Filters
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 text-xs font-bold text-cream focus:border-crimson focus:outline-none"
            >
              <option value="featured">Sort: Featured Drops</option>
              <option value="discount">Sort: Biggest % OFF</option>
              <option value="price-asc">Sort: Price Low → High</option>
              <option value="price-desc">Sort: Price High → Low</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content: Faceted Left Sidebar + Product Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-obsidian-border bg-obsidian-card p-5">
            {FilterPanel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-14 text-center">
              <h3 className="font-display text-xl font-extrabold uppercase text-cream">
                No Artifacts Match Your Current Filter
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                Reset filters to view all heavyweight Drop &apos;26 releases.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-crimson px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-cream"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filters */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm lg:hidden">
          <div
            className="fixed inset-0"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-full max-w-sm overflow-y-auto border-l border-obsidian-border bg-obsidian-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-base font-extrabold uppercase text-cream">
                Filters
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg border border-obsidian-border p-1.5 text-gray-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center font-mono text-sm text-gray-400">
          Loading BRATT Drop &apos;26 Catalog...
        </div>
      }
    >
      <ShopCatalogInner />
    </Suspense>
  );
}
