"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { CATEGORY_TILES, PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { cn } from "@/lib/utils";
import { ProductCategory, ProductSize } from "@/types/store";

type SortMode =
  | "featured"
  | "best-selling"
  | "alpha-asc"
  | "alpha-desc"
  | "price-asc"
  | "price-desc";

const SIZE_FILTER_OPTIONS: ProductSize[] = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "UK8",
  "UK9",
  "UK10",
];

function ShopCatalogInner() {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>(() => {
    const c = searchParams.get("category") as ProductCategory | null;
    return c ? [c] : [];
  });
  const [selectedSizes, setSelectedSizes] = useState<ProductSize[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(10);
  const [sortBy, setSortBy] = useState<SortMode>("featured");

  // Bustino Dawn Filter Popover state
  const [openMenu, setOpenMenu] = useState<"category" | "availability" | "size" | "price" | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cat = searchParams.get("category") as ProductCategory | null;
    const qParam = searchParams.get("q");
    setSelectedCategories(cat ? [cat] : []);
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const toggleCategory = (cat: ProductCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleSize = (sz: ProductSize) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const resetAll = () => {
    setQuery("");
    setSelectedCategories([]);
    setSelectedSizes([]);
    setInStockOnly(false);
    setMaxPrice(10);
    setSortBy("featured");
  };

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
        return false;
      }
      if (selectedSizes.length > 0) {
        const hasAny = selectedSizes.some(
          (sz) => p.sizes.includes(sz) && !p.soldOutSizes?.includes(sz)
        );
        if (!hasAny) return false;
      }
      if (inStockOnly) {
        const availableSizes = p.sizes.filter((s) => !p.soldOutSizes?.includes(s));
        if (availableSizes.length === 0) return false;
      }
      if (p.price > maxPrice) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const hay =
          `${p.title} ${p.subtitle} ${p.category} ${p.colorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case "best-selling":
          return b.reviewCount - a.reviewCount;
        case "alpha-asc":
          return a.title.localeCompare(b.title);
        case "alpha-desc":
          return b.title.localeCompare(a.title);
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        default:
          return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      }
    });
  }, [selectedCategories, selectedSizes, inStockOnly, maxPrice, query, sortBy]);

  const headingTitle =
    selectedCategories.length === 1
      ? CATEGORY_TILES.find((c) => c.id === selectedCategories[0])?.title ??
        "All Drops"
      : query
      ? `Search: "${query}"`
      : "All Drops";

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedSizes.length > 0 ||
    inStockOnly ||
    maxPrice < 10 ||
    Boolean(query);

  return (
    <div className="bg-white text-[#121212]">
      <div className="mx-auto max-w-[1300px] px-5 py-10 sm:px-8 sm:py-12">
        {/* Left-Aligned Alegreya Collection Title (Exact Bustino /collections/all-jackets) */}
        <h1 className="font-serif text-[36px] font-normal capitalize text-[#121212] sm:text-[42px]">
          {headingTitle.toLowerCase()}
        </h1>

        {/* Horizontal Dawn Facet Filter & Sort Bar */}
        <div
          ref={barRef}
          className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 font-sans text-[13px] text-[#121212]/80"
        >
          {/* Left Filter Popovers */}
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-medium text-[#666666]">Filter:</span>

            {/* Category Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((m) => (m === "category" ? null : "category"))
                }
                className="inline-flex items-center gap-1.5 text-[#121212] hover:underline"
              >
                <span>
                  Category
                  {selectedCategories.length > 0
                    ? ` (${selectedCategories.length})`
                    : ""}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openMenu === "category" && (
                <div className="absolute left-0 top-8 z-30 w-64 rounded-[8px] border border-[#E5E5E5] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3 text-xs">
                    <span className="text-[#666666]">
                      {selectedCategories.length} selected
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedCategories([])}
                      className="text-[#121212] underline underline-offset-2"
                    >
                      Reset
                    </button>
                  </div>
                  <div className="space-y-2.5 p-4">
                    {CATEGORY_TILES.map((cat) => {
                      const count = PRODUCTS.filter(
                        (p) => p.category === cat.id
                      ).length;
                      return (
                        <label
                          key={cat.id}
                          className="flex cursor-pointer items-center justify-between text-xs text-[#121212]"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(cat.id)}
                              onChange={() => toggleCategory(cat.id)}
                              className="h-3.5 w-3.5 accent-[#121212]"
                            />
                            <span className="capitalize">
                              {cat.title.toLowerCase()}
                            </span>
                          </span>
                          <span className="text-[#777777]">({count})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Availability Popover (Exact Bustino Popover) */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((m) =>
                    m === "availability" ? null : "availability"
                  )
                }
                className="inline-flex items-center gap-1.5 text-[#121212] hover:underline"
              >
                <span>Availability{inStockOnly ? " (1)" : ""}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openMenu === "availability" && (
                <div className="absolute left-0 top-8 z-30 w-60 rounded-[8px] border border-[#E5E5E5] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3 text-xs">
                    <span className="text-[#666666]">
                      {inStockOnly ? "1 selected" : "0 selected"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInStockOnly(false)}
                      className="text-[#121212] underline underline-offset-2"
                    >
                      Reset
                    </button>
                  </div>
                  <div className="space-y-2.5 p-4 text-xs">
                    <label className="flex cursor-pointer items-center gap-2.5 text-[#121212]">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#121212]"
                      />
                      <span>In stock ({PRODUCTS.length})</span>
                    </label>
                    <label className="flex cursor-not-allowed items-center gap-2.5 text-[#999999]">
                      <input type="checkbox" disabled className="h-3.5 w-3.5" />
                      <span>Out of stock (0)</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Size Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "size" ? null : "size"))}
                className="inline-flex items-center gap-1.5 text-[#121212] hover:underline"
              >
                <span>
                  Size{selectedSizes.length > 0 ? ` (${selectedSizes.length})` : ""}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openMenu === "size" && (
                <div className="absolute left-0 top-8 z-30 w-60 rounded-[8px] border border-[#E5E5E5] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3 text-xs">
                    <span className="text-[#666666]">
                      {selectedSizes.length} selected
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedSizes([])}
                      className="text-[#121212] underline underline-offset-2"
                    >
                      Reset
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-4">
                    {SIZE_FILTER_OPTIONS.map((sz) => {
                      const active = selectedSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={cn(
                            "rounded-[6px] border py-1.5 text-xs font-medium transition",
                            active
                              ? "border-[#121212] bg-[#121212] text-white"
                              : "border-[#E5E5E5] bg-white text-[#121212] hover:border-[#121212]"
                          )}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Price Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((m) => (m === "price" ? null : "price"))
                }
                className="inline-flex items-center gap-1.5 text-[#121212] hover:underline"
              >
                <span>Price</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openMenu === "price" && (
                <div className="absolute left-0 top-8 z-30 w-64 rounded-[8px] border border-[#E5E5E5] bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#666666]">
                      Up to <strong className="text-[#121212]">Rs. {maxPrice}.00</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMaxPrice(10)}
                      className="text-[#121212] underline underline-offset-2"
                    >
                      Reset
                    </button>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="mt-3 w-full accent-[#121212]"
                  />
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="text-xs font-semibold text-[#C62828] underline underline-offset-4"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Right Sort Dropdown + Product Count */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-[#666666]">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="rounded-[6px] border border-transparent bg-transparent py-1 pr-2 font-sans text-[13px] font-medium text-[#121212] focus:border-[#E5E5E5] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="best-selling">Best selling</option>
                <option value="alpha-asc">Alphabetically, A-Z</option>
                <option value="alpha-desc">Alphabetically, Z-A</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
              </select>
            </div>
            <span className="text-[#666666]">
              {filteredProducts.length} product
              {filteredProducts.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* 4-Column Bustino Dawn Collection Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-[12px] border border-[#E8E5E2] bg-[#F7F6F4] p-14 text-center">
            <h3 className="font-serif text-2xl font-normal text-[#121212]">
              No products matched your filters
            </h3>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 rounded-[8px] bg-[#121212] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="collection"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1300px] px-5 py-20 text-center font-sans text-sm text-[#666666]">
          Loading House of BRATT...
        </div>
      }
    >
      <ShopCatalogInner />
    </Suspense>
  );
}
