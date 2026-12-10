"use client";

import React from "react";
import Link from "next/link";
import { Crown, Instagram, Mail, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/data/siteConfig";

export function Footer() {
  return (
    <footer className="border-t border-obsidian-border bg-obsidian-deep text-gray-400">
      {/* Homegrown Rebel Strip (inspired by The Souled Store red strip, elevated to luxury obsidian/crimson) */}
      <div className="border-b border-white/10 bg-gradient-to-r from-[#5B0E1D] via-crimson to-[#5B0E1D] py-3 text-center text-cream">
        <p className="font-display text-xs font-extrabold uppercase tracking-[0.25em] sm:text-sm">
          HOMEGROWN INDIAN REBEL STREETWEAR • SERVING {SITE_CONFIG.stats.happyRebels} UNAPOLOGETIC CREATORS
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Manifesto Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="font-display text-3xl font-extrabold tracking-tighter text-cream">
                {SITE_CONFIG.name}
                <span className="text-crimson">.</span>
              </span>
              <span className="rounded-full border border-crimson/40 bg-crimson/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-crimson-bright">
                {SITE_CONFIG.seasonTag}
              </span>
            </Link>
            <p className="mt-3 font-display text-sm font-bold uppercase tracking-wide text-cream">
              &ldquo;{SITE_CONFIG.tagline}&rdquo;
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-gray-400">
              Heavyweight 260–480 GSM luxury streetwear crafted in India for silhouettes that
              command the room. Every drop is limited, numbered, and built to outlast trends.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-border bg-obsidian-card px-3 py-1.5 text-cream">
                <Instagram className="h-3.5 w-3.5 text-crimson" />
                {SITE_CONFIG.instagramHandle}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-border bg-obsidian-card px-3 py-1.5 text-cream">
                <Mail className="h-3.5 w-3.5 text-gold" />
                {SITE_CONFIG.supportEmail}
              </span>
            </div>
          </div>

          {/* Shop silhouettes */}
          <div>
            <h4 className="font-display text-xs font-extrabold uppercase tracking-widest text-cream">
              Shop Archive
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link href="/shop" className="hover:text-cream">
                  All Drop &apos;26 Releases
                </Link>
              </li>
              <li>
                <Link href="/shop?category=hoodies" className="hover:text-cream">
                  480 GSM Armor Hoodies
                </Link>
              </li>
              <li>
                <Link href="/shop?category=oversized-tees" className="hover:text-cream">
                  260 GSM Oversized Tees
                </Link>
              </li>
              <li>
                <Link href="/shop?category=sweatpants-cargos" className="hover:text-cream">
                  Tactical Cargos &amp; Sweatpants
                </Link>
              </li>
              <li>
                <Link href="/shop?category=sneakers" className="hover:text-cream">
                  BRATT Sneaker Lab
                </Link>
              </li>
              <li>
                <Link href="/shop?category=co-ords" className="hover:text-cream">
                  Heavyweight Co-ord Sets
                </Link>
              </li>
            </ul>
          </div>

          {/* Club & Brand */}
          <div>
            <h4 className="font-display text-xs font-extrabold uppercase tracking-widest text-cream">
              The Movement
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link
                  href="/club"
                  className="inline-flex items-center gap-1 font-bold text-gold hover:underline"
                >
                  <Crown className="h-3.5 w-3.5" /> BRATT Club VIP Pass
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?discount=45"
                  className="inline-flex items-center gap-1 font-bold text-crimson-bright hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Flat 45%+ OFF Vault
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-cream">
                  Brand Manifesto &amp; Quotes
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-cream">
                  Saved Drop Vault
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-cream">
                  Shopping Bag &amp; Coupons
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Payment Trust */}
          <div>
            <h4 className="font-display text-xs font-extrabold uppercase tracking-widest text-cream">
              Dispatch &amp; Care
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li className="flex items-center gap-1.5 text-gray-300">
                <MapPin className="h-3.5 w-3.5 text-crimson" />
                {SITE_CONFIG.stats.citiesServed} Express
              </li>
              <li>14-Day No-Questions Returns</li>
              <li>Instant Size Exchange Guarantee</li>
              <li>GST-Inclusive Transparent Billing</li>
            </ul>

            <div className="mt-5 rounded-xl border border-obsidian-border bg-obsidian-card p-3">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                RAZORPAY VERIFIED CHECKOUT
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                UPI (GPay, PhonePe, Paytm) • Visa / Mastercard / RuPay • NetBanking • COD
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-obsidian-border pt-6 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name} STREETWEAR ARCHIVE INDIA. ALL RIGHTS
            RESERVED.
          </p>
          <p className="font-mono text-[11px] text-gray-500">
            CRAFTED FOR IMPERATIVE PRESENCE • RAZORPAY READY
          </p>
        </div>
      </div>
    </footer>
  );
}
