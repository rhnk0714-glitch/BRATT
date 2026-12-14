"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { BRAND_QUOTES } from "@/data/quotes";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { BundleBuilderModal, BundleTier } from "@/components/BundleBuilderModal";
import { assetPath, cn } from "@/lib/utils";

const CATEGORY_TABS = [
  { id: "all", label: "All Styles" },
  { id: "jackets", label: "Jackets" },
  { id: "hoodies", label: "480 GSM Hoodies" },
  { id: "oversized-tees", label: "Oversized Tees" },
  { id: "sweatpants-cargos", label: "Cargos & Sweats" },
  { id: "sneakers", label: "Sneakers" },
  { id: "co-ords", label: "Co-ord Sets" },
];

export default function HomePage() {
  const { showToast } = useStore();
  const [bundleTier, setBundleTier] = useState<BundleTier | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  // Contact form state (Exact Bustino narrow contact section)
  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    comment: "",
  });
  const [contactSent, setContactSent] = useState(false);

  const displayedProducts = useMemo(() => {
    if (activeCategory === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.email.trim()) return;
    setContactSent(true);
    setContact({ name: "", email: "", phone: "", comment: "" });
    showToast(
      "Message Sent to House of BRATT",
      "Our concierge team will reply shortly.",
      "emerald"
    );
  };

  return (
    <div className="bg-white text-[#121212]">
      {/* =====================================================================
          1. FULL-BLEED WARM-CREAM EDITORIAL HERO BANNER (Bustino Aesthetic)
      ====================================================================== */}
      <section className="relative overflow-hidden border-b border-[#E5E5E5] bg-[#F6F2EC]">
        <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Editorial Lockup */}
            <div className="text-center lg:col-span-5 lg:text-left">
              <p className="font-sans text-[11px] font-bold uppercase tracking-[0.34em] text-[#666666]">
                BRATT ARCHIVE // SEASON &apos;26
              </p>

              <h1 className="mt-3 font-sans text-5xl font-black uppercase leading-[0.95] tracking-[0.14em] text-[#121212] sm:text-6xl xl:text-[68px]">
                BRATT
              </h1>

              <p className="mt-2 font-serif text-2xl font-normal tracking-wide text-[#121212] sm:text-3xl">
                Winter Jackets &amp; Heavyweight Edit
              </p>

              <p className="mx-auto mt-4 max-w-md font-sans text-[14px] leading-relaxed text-[#121212]/75 lg:mx-0">
                Engineered in 280–480 GSM structured silhouettes. Minimalist editorial
                tailoring built for quiet authority and commanding presence.
              </p>

              {/* Bustino Signature Slanted Offer Lockup + FREE SHIPPING Pill */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <div className="inline-flex items-center gap-2 rounded-[8px] border border-[#D5D0C8] bg-white px-4 py-2 shadow-sm">
                  <span className="-rotate-3 rounded-[4px] bg-[#C62828] px-2 py-0.5 font-sans text-[11px] font-extrabold uppercase tracking-wider text-white">
                    FLAT
                  </span>
                  <span className="font-sans text-xl font-black tracking-tight text-[#121212]">
                    ₹1 – ₹2/-
                  </span>
                </div>

                <span className="inline-flex items-center rounded-full border border-[#D5D0C8] bg-white px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#121212]">
                  FREE SHIPPING
                </span>
              </div>

              {/* Primary Solid Dark Pill CTA */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#121212] px-8 py-3.5 font-sans text-[13px] font-bold uppercase tracking-[0.14em] text-white shadow-editorial-btn transition hover:bg-[#333333]"
                >
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setBundleTier("buy2get1")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#121212] bg-transparent px-6 py-3.5 font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[#121212] transition hover:bg-[#121212] hover:text-white"
                >
                  Build A Bundle
                </button>
              </div>
            </div>

            {/* Right Full-Bleed Editorial Poster & Lookbook Collage */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[14px] border border-[#D5D0C8] bg-white p-2 shadow-editorial-card">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[#F7F6F4]">
                  <img
                    src={assetPath("/images/bratt-hero-editorial.png")}
                    alt="BRATT Editorial Streetwear Campaign"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                {/* 4 Studio Silhouette Cutout Strip underneath Hero (Bustino collage homage) */}
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[
                    {
                      src: "/images/bratt-jacket-armor.png",
                      label: "Jackets",
                      href: "/shop?category=jackets",
                    },
                    {
                      src: "/images/bratt-hoodie-obsidian.png",
                      label: "Hoodies",
                      href: "/shop?category=hoodies",
                    },
                    {
                      src: "/images/bratt-cargo-tactical.png",
                      label: "Cargos",
                      href: "/shop?category=sweatpants-cargos",
                    },
                    {
                      src: "/images/bratt-sneaker-lab.png",
                      label: "Sneakers",
                      href: "/shop?category=sneakers",
                    },
                  ].map((tile) => (
                    <Link
                      key={tile.label}
                      href={tile.href}
                      className="group relative aspect-[4/5] overflow-hidden rounded-[8px] bg-[#F7F6F4]"
                    >
                      <img
                        src={assetPath(tile.src)}
                        alt={tile.label}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-1.5 bottom-1.5 rounded-[4px] bg-white/90 py-1 text-center font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-[#121212] backdrop-blur-sm">
                        {tile.label}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. BUNDLE OFFERS STRIP (Exact Bustino Warm-Cream 2-Card Interactive Section)
      ====================================================================== */}
      <section className="border-b border-[#E5E5E5] bg-[#F6F2EC] px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-[1160px]">
          <div className="text-center">
            <h2 className="font-serif text-[26px] font-normal text-[#121212] sm:text-[32px]">
              BRATT bundle offers
            </h2>
            <p className="mt-1 font-sans text-[13px] tracking-[0.04em] text-[#666666]">
              Mix styles and sizes — click any offer to build your custom pack
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Left White Card: Buy 2 Get 1 Free */}
            <button
              type="button"
              onClick={() => setBundleTier("buy2get1")}
              className="group flex min-h-[118px] flex-col items-center justify-center rounded-[10px] border border-[#D5D0C8] bg-white px-6 py-5 text-center transition hover:-translate-y-0.5 hover:border-[#121212] hover:shadow-editorial-card"
            >
              <span className="font-serif text-[22px] font-normal text-[#121212] sm:text-[25px]">
                Buy 2 get 1 free
              </span>
              <span className="mt-1 font-sans text-[13px] text-[#666666] group-hover:text-[#121212]">
                Choose 3 styles →
              </span>
            </button>

            {/* Right Dark Slate Navy Card (#242833): Buy 3 Get 2 Free */}
            <button
              type="button"
              onClick={() => setBundleTier("buy3get2")}
              className="group flex min-h-[118px] flex-col items-center justify-center rounded-[10px] border border-[#242833] bg-[#242833] px-6 py-5 text-center text-white transition hover:-translate-y-0.5 hover:bg-[#1a1d26] hover:shadow-editorial-card"
            >
              <span className="font-serif text-[22px] font-normal text-white sm:text-[25px]">
                Buy 3 get 2 free
              </span>
              <span className="mt-1 font-sans text-[13px] text-white/80 group-hover:text-white">
                Choose 5 styles →
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. "HOUSE OF BRATT" 4-COLUMN PRODUCT GRID (Exact Bustino Grid & Cards)
      ====================================================================== */}
      <section className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="text-center">
          <h2 className="font-serif text-[32px] font-normal tracking-tight text-[#121212] sm:text-[38px]">
            House of BRATT
          </h2>
          <p className="mt-1.5 font-sans text-[13px] tracking-[0.04em] text-[#666666]">
            Structured heavy-gauge streetwear crafted for everyday authority
          </p>
        </div>

        {/* Clean Minimalist Category Filter Tabs */}
        <div className="no-scrollbar mt-7 flex items-center justify-start gap-2 overflow-x-auto pb-2 sm:justify-center">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={cn(
                  "shrink-0 rounded-[8px] border px-4 py-2 font-sans text-[13px] font-medium transition",
                  active
                    ? "border-[#121212] bg-[#121212] text-white"
                    : "border-[#E8E5E2] bg-white text-[#121212] hover:border-[#121212]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 4-Column Bustino Grid (22px gap, 2-col on mobile) */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-[22px] lg:grid-cols-4">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="homepage" />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#121212] bg-white px-7 py-3 font-sans text-[13px] font-semibold tracking-[0.06em] text-[#121212] transition hover:bg-[#121212] hover:text-white"
          >
            View All Drops <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          4. EDITORIAL BRATT QUOTES & CREED STRIP (Warm-Cream Luxury Editorial)
      ====================================================================== */}
      <section className="border-y border-[#E5E5E5] bg-[#F6F2EC] py-14 sm:py-16">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-8">
          <div className="text-center">
            <span className="font-sans text-[11px] font-bold uppercase tracking-[0.28em] text-[#666666]">
              THE BRATT CREED
            </span>
            <h2 className="mt-2 font-serif text-[28px] font-normal text-[#121212] sm:text-[36px]">
              Built heavy. Worn loud. Zero apologies.
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {BRAND_QUOTES.slice(0, 3).map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[12px] border border-[#D5D0C8] bg-white p-6 shadow-editorial-card"
              >
                <div>
                  <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#C62828]">
                    0{idx + 1} · {item.tag}
                  </span>
                  <blockquote className="mt-3 font-serif text-[20px] font-normal leading-snug text-[#121212]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>
                <p className="mt-4 border-t border-[#E8E5E2] pt-3 font-sans text-[12px] text-[#666666]">
                  {item.subtext}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. NARROW CENTERED CONTACT FORM SECTION (Exact Bustino Bottom Section)
      ====================================================================== */}
      <section id="contact" className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-[726px] px-5 sm:px-8">
          <h2 className="font-serif text-[30px] font-normal text-[#121212] sm:text-[34px]">
            Contact form
          </h2>

          {contactSent ? (
            <div className="mt-6 flex items-center gap-3 rounded-[10px] border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
              <span>
                Thanks for reaching out to House of BRATT. We&apos;ll get back to you soon.
              </span>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) =>
                    setContact((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Name"
                  className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-4 py-3.5 font-sans text-[14px] text-[#121212] placeholder:text-[#777777] focus:border-[#121212] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={contact.email}
                  onChange={(e) =>
                    setContact((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="Email *"
                  className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-4 py-3.5 font-sans text-[14px] text-[#121212] placeholder:text-[#777777] focus:border-[#121212] focus:outline-none"
                />
              </div>

              <input
                type="tel"
                value={contact.phone}
                onChange={(e) =>
                  setContact((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="Phone number"
                className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-4 py-3.5 font-sans text-[14px] text-[#121212] placeholder:text-[#777777] focus:border-[#121212] focus:outline-none"
              />

              <textarea
                rows={5}
                value={contact.comment}
                onChange={(e) =>
                  setContact((prev) => ({ ...prev, comment: e.target.value }))
                }
                placeholder="Comment"
                className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-4 py-3.5 font-sans text-[14px] text-[#121212] placeholder:text-[#777777] focus:border-[#121212] focus:outline-none"
              />

              <button
                type="submit"
                className="rounded-[8px] bg-[#121212] px-9 py-3.5 font-sans text-[14px] font-medium tracking-[0.04em] text-white shadow-editorial-btn transition hover:bg-[#333333]"
              >
                Send
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Interactive Mix & Match Bundle Builder Modal */}
      <BundleBuilderModal
        tier={bundleTier}
        onClose={() => setBundleTier(null)}
      />
    </div>
  );
}
