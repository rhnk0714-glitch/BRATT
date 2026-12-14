"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/siteConfig";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { showToast, setIsSearchOpen } = useStore();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmail("");
    showToast(
      "Welcome to BRATT",
      "Early drop invitations & private offers will arrive in your inbox.",
      "emerald"
    );
  };

  return (
    <footer className="border-t border-[#E5E5E5] bg-white text-[#111111]">
      <div className="mx-auto max-w-[1300px] px-5 pb-6 pt-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
          {/* Column 1: Bold Tracked Wordmark + Tagline + Bio */}
          <div>
            <Link href="/" className="inline-block">
              <span className="block font-sans text-[32px] font-black uppercase leading-none tracking-[3px] text-[#111111]">
                {SITE_CONFIG.name}
              </span>
              <span className="mt-1.5 block font-sans text-[10px] font-semibold uppercase tracking-[4px] text-[#666666]">
                OWN YOUR STREET.
              </span>
            </Link>
            <p className="mt-4 max-w-xs font-sans text-[13px] leading-relaxed text-[#666666]">
              House of heavyweight Indian streetwear. Engineered in 280–480 GSM fabrics
              for structured silhouettes, quiet authority, and everyday command.
            </p>
            <p className="mt-3 font-serif text-[13px] italic text-[#111111]">
              &ldquo;{SITE_CONFIG.tagline}&rdquo;
            </p>
          </div>

          {/* Column 2: SHOP */}
          <div>
            <h4 className="font-sans text-[13px] font-bold uppercase tracking-[1.2px] text-[#111111]">
              SHOP
            </h4>
            <ul className="mt-4 space-y-2.5 font-sans text-[13px] text-[#666666]">
              <li>
                <Link href="/shop" className="transition hover:text-[#111111]">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=jackets"
                  className="transition hover:text-[#111111]"
                >
                  House of Jackets
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=hoodies"
                  className="transition hover:text-[#111111]"
                >
                  480 GSM Hoodies
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  className="transition hover:text-[#111111]"
                >
                  Search
                </button>
              </li>
              <li>
                <Link href="/#contact" className="transition hover:text-[#111111]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: CUSTOMER CARE */}
          <div>
            <h4 className="font-sans text-[13px] font-bold uppercase tracking-[1.2px] text-[#111111]">
              CUSTOMER CARE
            </h4>
            <ul className="mt-4 space-y-2.5 font-sans text-[13px] text-[#666666]">
              <li>
                <Link href="/#contact" className="transition hover:text-[#111111]">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#111111]">
                  Brand Manifesto
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition hover:text-[#111111]">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-[#111111]">
                  View Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: JOIN BRATT Minimalist Bottom-Bordered Newsletter */}
          <div>
            <h4 className="font-sans text-[13px] font-bold uppercase tracking-[1.2px] text-[#111111]">
              JOIN {SITE_CONFIG.name}
            </h4>
            <p className="mt-4 font-sans text-[13px] leading-relaxed text-[#666666]">
              Subscribe for early access to limited seasonal drops, bundle deals, and
              private archive releases.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex items-center border-b border-[#111111] pb-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent font-sans text-[13px] text-[#111111] placeholder:text-[#888888] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="ml-2 text-[#111111] transition hover:translate-x-0.5"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-3 font-sans text-[11px] text-[#777777]">
              100% Prepaid UPI Checkout • GPay, PhonePe, Paytm, MobiKwik &amp; BHIM
            </p>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E5] pt-5 font-sans text-[12px] text-[#777777] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name}. All Rights Reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-[#111111]">
              Home
            </Link>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="hover:text-[#111111]"
            >
              Search
            </button>
            <Link href="/#contact" className="hover:text-[#111111]">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
