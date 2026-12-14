"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, Ruler, Star } from "lucide-react";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import { assetPath, cn } from "@/lib/utils";
import { ProductSize } from "@/types/store";

export function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const product = getProductBySlug(slug);
  const { addToCart } = useStore();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize>("L");
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Bustino PDP Live Viewer Urgency Ticker + Live Countdown Timer
  const [viewerCount, setViewerCount] = useState(184);
  const [secondsLeft, setSecondsLeft] = useState(44 * 60 + 21);

  useEffect(() => {
    if (product) {
      const available =
        product.sizes.find((s) => !product.soldOutSizes?.includes(s)) ??
        product.sizes[0];
      setSelectedSize(available);
      setActiveImage(0);
      setQuantity(1);
      // Deterministic starting viewer count per product
      const seed = product.id.charCodeAt(product.id.length - 1) || 5;
      setViewerCount(160 + (seed % 9) * 11);
    }
  }, [product]);

  useEffect(() => {
    const countdownInterval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 44 * 60 + 59));
    }, 1000);

    const viewerInterval = setInterval(() => {
      setViewerCount((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(128, Math.min(268, prev + delta));
      });
    }, 4500);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(viewerInterval);
    };
  }, []);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-normal text-[#121212]">
          Product not found
        </h1>
        <p className="mt-2 font-sans text-sm text-[#666666]">
          This seasonal archive piece may have moved.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-[8px] bg-[#121212] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to All Drops
        </Link>
      </div>
    );
  }

  const relatedProducts = getRelatedProducts(product, 4);
  const isSneaker = product.category === "sneakers";

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const pad2 = (n: number) => String(n).padStart(2, "0");

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity, false);
    router.push("/checkout");
  };

  return (
    <div className="bg-white text-[#121212]">
      <div className="mx-auto max-w-[1300px] px-5 py-8 sm:px-8 sm:py-12">
        {/* Main 2-Column Asymmetric Layout (Exact Bustino PDP) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Sticky 2:3 Studio Media Gallery + 6-per-Row Thumbnails */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-28">
              <div className="aspect-[2/3] w-full overflow-hidden rounded-[12px] border border-[#121212]/10 bg-[#F5F4F2]">
                <img
                  src={assetPath(product.images[activeImage] ?? product.images[0])}
                  alt={product.title}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              {/* Thumbnail Grid (6-per-row rounded square tiles, 1px black active frame) */}
              {product.images.length > 1 && (
                <div className="mt-3 grid grid-cols-6 gap-2.5">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={cn(
                        "aspect-square overflow-hidden rounded-[8px] border bg-[#F5F4F2] transition",
                        activeImage === idx
                          ? "border-[#121212] ring-1 ring-[#121212]"
                          : "border-[#E8E5E2] opacity-75 hover:opacity-100"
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

          {/* RIGHT: Bustino Exact Conversion Stack */}
          <div className="space-y-5 lg:col-span-6">
            {/* 1. Black Review Summary Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black px-4 py-1.5 text-white">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-white text-white" />
                ))}
              </div>
              <span className="font-sans text-[13px] font-medium tracking-wide">
                Excellent | {product.rating.toFixed(1)} | 3000+ Reviews
              </span>
            </div>

            {/* 2. Vendor Eyebrow */}
            <div>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#666666]">
                HOUSE OF BRATT
              </p>

              {/* 3. Alegreya Serif Product Title */}
              <h1 className="mt-1.5 font-serif text-[32px] font-normal leading-tight text-[#121212] sm:text-[38px]">
                {product.title}
              </h1>
            </div>

            {/* 4. Price Block + Slate Navy Sale Pill + Tax Note */}
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-sans text-[15px] text-[#777777] line-through">
                  Rs. {product.mrp.toFixed(2)} INR
                </span>
                <span className="font-sans text-[20px] font-bold text-[#121212]">
                  Rs. {product.price.toFixed(2)} INR
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="inline-block rounded-[8px] bg-[#242833] px-3 py-1 font-sans text-[11px] font-semibold tracking-wide text-white">
                  Sale
                </span>
                <span className="font-sans text-[12px] font-bold text-[#C62828]">
                  Save {product.discountPercent}%
                </span>
              </div>
              <p className="mt-2 font-sans text-[12px] text-[#666666]">
                Taxes included.{" "}
                <Link href="/shop" className="underline underline-offset-2 hover:text-[#121212]">
                  Free shipping
                </Link>{" "}
                across India.
              </p>
            </div>

            {/* 5. Variant Selectors (Color + Size Pill Radios, 8px radius) */}
            <div className="space-y-4 pt-1">
              {/* Color */}
              <div>
                <span className="block font-sans text-[13px] text-[#666666]">
                  Color: <strong className="text-[#121212]">{product.colorName}</strong>
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variantLinks && product.variantLinks.length > 0 ? (
                    product.variantLinks.map((variant) => {
                      const isCurrent = variant.slug === product.slug;
                      return (
                        <Link
                          key={variant.slug + variant.label}
                          href={`/product/${variant.slug}`}
                          className={cn(
                            "rounded-[8px] border px-4 py-2 font-sans text-[13px] font-medium transition",
                            isCurrent
                              ? "border-[#121212] bg-[#121212] text-white"
                              : "border-[#121212]/30 bg-white text-[#121212] hover:border-[#121212]"
                          )}
                        >
                          {variant.label}
                        </Link>
                      );
                    })
                  ) : (
                    <span className="rounded-[8px] border border-[#121212] bg-[#121212] px-4 py-2 font-sans text-[13px] font-medium text-white">
                      {product.colorName}
                    </span>
                  )}
                </div>
              </div>

              {/* Size */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[13px] text-[#666666]">
                    Size: <strong className="text-[#121212]">{selectedSize}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 font-sans text-[12px] text-[#121212] underline underline-offset-4 hover:text-[#666666]"
                  >
                    <Ruler className="h-3.5 w-3.5" /> Size guide
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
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
                          "min-w-[3.2rem] rounded-[8px] border px-4 py-2.5 font-sans text-[13px] font-medium transition",
                          soldOut
                            ? "cursor-not-allowed border-[#E5E5E5] bg-[#F7F6F4] text-[#999999] line-through"
                            : active
                            ? "border-[#121212] bg-[#121212] text-white"
                            : "border-[#121212]/30 bg-white text-[#121212] hover:border-[#121212]"
                        )}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6. Live Viewer Urgency Box (Exact Bustino #F8FAFF / #D6E6FF / #2563EB) */}
            <div className="flex items-center gap-3 rounded-[10px] border border-[#D6E6FF] bg-[#F8FAFF] px-4 py-3">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563EB] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
              </span>
              <div>
                <p className="font-sans text-[13px] font-semibold text-[#111827]">
                  <span className="font-bold text-[#2563EB]">{viewerCount}</span> people
                  viewing this product
                </p>
                <p className="font-sans text-[11px] text-[#6B7280]">
                  Popular item • Selling fast
                </p>
              </div>
            </div>

            {/* 7. Quantity Stepper (Rounded 8px) */}
            <div>
              <span className="mb-1.5 block font-sans text-[13px] text-[#666666]">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-[8px] border border-[#121212]/30 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-4 py-3 text-[#121212] hover:bg-[#F7F6F4]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[44px] text-center font-sans text-[14px] font-semibold text-[#121212]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="px-4 py-3 text-[#121212] hover:bg-[#F7F6F4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 8. Stacked Full-Width Action Buttons (Outline Add to cart + Solid Buy it now) */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => addToCart(product, selectedSize, quantity, true)}
                className="flex w-full items-center justify-center rounded-[8px] border border-[#121212] bg-white py-3.5 font-sans text-[14px] font-semibold tracking-[0.04em] text-[#121212] shadow-editorial-btn transition hover:bg-[#F6F2EC]"
              >
                Add to cart
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex w-full items-center justify-center rounded-[8px] bg-[#121212] py-3.5 font-sans text-[14px] font-semibold tracking-[0.04em] text-white shadow-editorial-btn transition hover:bg-[#333333]"
              >
                Buy it now
              </button>
            </div>

            {/* 9. Promotional Countdown Offer Box (Exact Bustino #FFF7ED / #FED7AA / #EA580C) */}
            <div className="rounded-[10px] border border-[#FED7AA] bg-[#FFF7ED] p-4 text-center">
              <p className="font-sans text-[13px] font-bold text-[#111827]">
                🔥 <span className="text-[#EA580C]">Buy 3 Get 2 FREE</span> |{" "}
                <span className="text-[#EA580C]">Buy 2 Get 1 FREE</span>
              </p>
              <p className="mt-0.5 font-sans text-[11px] text-[#666666]">
                Offer ends soon — automatic discount applied in cart
              </p>

              <div className="mt-3 flex items-center justify-center gap-2">
                {[
                  { val: "00", label: "DAYS" },
                  { val: pad2(hrs), label: "HRS" },
                  { val: pad2(mins), label: "MINS" },
                  { val: pad2(secs), label: "SECS" },
                ].map((unit, idx) => (
                  <React.Fragment key={unit.label}>
                    <div className="min-w-[56px] rounded-[8px] border border-[#FFEDD5] bg-white px-2.5 py-2 shadow-sm">
                      <span className="block font-mono text-[16px] font-bold leading-none text-[#111827]">
                        {unit.val}
                      </span>
                      <span className="mt-1 block font-sans text-[9px] font-bold tracking-wider text-[#666666]">
                        {unit.label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <span className="font-mono text-base font-bold text-[#EA580C]">
                        :
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* 10. Editorial Description, Key Features, Specifications Table & Brand Block */}
            <div className="space-y-6 rounded-[12px] border border-[#E8E5E2] bg-white p-6 shadow-editorial-card">
              <div>
                <h2 className="font-serif text-xl font-normal text-[#121212]">
                  Product Details
                </h2>
                <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#121212]/80">
                  {product.description}
                </p>
                <blockquote className="mt-3 border-l-2 border-[#121212] pl-3.5 font-serif text-[15px] italic text-[#121212]">
                  &ldquo;{product.garmentQuote}&rdquo;
                </blockquote>
              </div>

              {/* Key Features */}
              <div>
                <h3 className="font-sans text-[13px] font-bold uppercase tracking-[0.08em] text-[#121212]">
                  Key Features
                </h3>
                <ul className="mt-2.5 list-inside list-disc space-y-1.5 font-sans text-[13px] text-[#444444]">
                  {product.highlights.map((hl, i) => (
                    <li key={i}>{hl}</li>
                  ))}
                </ul>
              </div>

              {/* 2-Column Bordered Product Specifications Table */}
              <div>
                <h3 className="font-sans text-[13px] font-bold uppercase tracking-[0.08em] text-[#121212]">
                  Product Specifications
                </h3>
                <div className="mt-2.5 overflow-hidden rounded-[8px] border border-[#E8E5E2]">
                  <table className="w-full text-left font-sans text-[13px]">
                    <tbody className="divide-y divide-[#E8E5E2]">
                      <tr>
                        <th className="w-2/5 bg-[#F7F6F4] px-3.5 py-2.5 font-semibold text-[#121212]">
                          Fabric Spec
                        </th>
                        <td className="px-3.5 py-2.5 text-[#444444]">
                          {product.fabricBadge}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F7F6F4] px-3.5 py-2.5 font-semibold text-[#121212]">
                          Fit Architecture
                        </th>
                        <td className="px-3.5 py-2.5 text-[#444444]">
                          {product.fitTag}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F7F6F4] px-3.5 py-2.5 font-semibold text-[#121212]">
                          Colorway
                        </th>
                        <td className="px-3.5 py-2.5 text-[#444444]">
                          {product.colorName}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-[#F7F6F4] px-3.5 py-2.5 font-semibold text-[#121212]">
                          Care Protocol
                        </th>
                        <td className="px-3.5 py-2.5 text-[#444444]">
                          {product.careInstructions[0]}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Integrated Brand Story Block (Exact Bustino Brand Block) */}
              <div className="rounded-[10px] border border-[#D5D0C8] bg-[#F6F2EC] p-4">
                <p className="font-sans text-[12px] font-bold uppercase tracking-[0.18em] text-[#121212]">
                  HOUSE OF BRATT — Premium Style. Superior Craft.
                </p>
                <p className="mt-1 font-sans text-[12px] leading-relaxed text-[#555555]">
                  Every piece is milled in heavyweight Indian cotton and tailored for clean
                  boxy proportions, dispatched free across India.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Section: Centered Alegreya "You May Also Like" 4-Column Grid */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-[#E5E5E5] pt-14">
            <h2 className="text-center font-serif text-[30px] font-normal text-[#121212] sm:text-[34px]">
              You May Also Like
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-[22px] lg:grid-cols-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} variant="homepage" />
              ))}
            </div>
          </section>
        )}
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        isSneaker={isSneaker}
      />
    </div>
  );
}
