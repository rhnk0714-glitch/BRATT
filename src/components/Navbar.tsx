"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Crown,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SITE_CONFIG } from "@/data/siteConfig";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "SHOP ALL" },
  { href: "/shop?gender=men", label: "MEN" },
  { href: "/shop?gender=women", label: "WOMEN" },
  { href: "/shop?category=sneakers", label: "SNEAKERS" },
  { href: "/shop?discount=45", label: "45% OFF DROP", highlight: true },
  { href: "/club", label: "BRATT CLUB", club: true },
  { href: "/about", label: "MANIFESTO" },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    cartCount,
    wishlist,
    isClubMember,
    deliveryEstimate,
    setIsCartOpen,
    setIsSearchOpen,
    setIsPincodeOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-obsidian-border bg-obsidian/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        {/* Left: Mobile trigger + Wordmark */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-obsidian-border bg-obsidian-card text-cream transition hover:border-obsidian-hover lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="group flex items-center gap-2.5">
            <span className="font-display text-2xl font-extrabold tracking-tighter text-cream transition group-hover:text-white sm:text-3xl">
              {SITE_CONFIG.name}
              <span className="text-crimson">.</span>
            </span>
            <span className="hidden rounded-full border border-crimson/40 bg-crimson/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-crimson-bright sm:inline-block">
              {SITE_CONFIG.seasonTag}
            </span>
          </Link>
        </div>

        {/* Center Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/club"
                ? pathname === "/club"
                : item.href === "/about"
                ? pathname === "/about"
                : pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold tracking-wider transition xl:px-3 xl:text-xs",
                  item.highlight
                    ? "border border-crimson/40 bg-crimson/10 text-crimson-bright hover:bg-crimson/20"
                    : item.club
                    ? "border border-gold/35 bg-gold/10 text-gold hover:bg-gold/20"
                    : active
                    ? "bg-cream text-obsidian"
                    : "text-gray-300 hover:bg-obsidian-card hover:text-cream"
                )}
              >
                {item.highlight && <Sparkles className="h-3 w-3 shrink-0" />}
                {item.club && <Crown className="h-3 w-3 shrink-0" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Pincode, Search, Wishlist, Bag */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Pincode Widget (The Souled Store signature) */}
          <button
            type="button"
            onClick={() => setIsPincodeOpen(true)}
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-obsidian-border bg-obsidian-card px-3 py-1.5 text-left text-xs transition hover:border-obsidian-hover xl:flex"
            title="Check delivery ETA for your pincode"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-crimson" />
            <div className="leading-tight">
              <span className="block text-[10px] text-gray-400">Deliver to</span>
              <span className="font-mono text-[11px] font-bold text-cream">
                {deliveryEstimate
                  ? `${deliveryEstimate.city.split(" ")[0]} ${deliveryEstimate.pincode}`
                  : "Add Pincode"}
              </span>
            </div>
          </button>

          {/* Search Button */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search BRATT"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-obsidian-border bg-obsidian-card px-3 text-xs text-gray-300 transition hover:border-obsidian-hover hover:text-cream"
          >
            <Search className="h-4 w-4 text-cream" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-white/10 bg-obsidian px-1.5 py-0.5 font-mono text-[10px] text-gray-400 xl:inline">
              ⌘K
            </kbd>
          </button>

          {/* Wishlist Vault */}
          <Link
            href="/wishlist"
            aria-label="Saved Vault"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-obsidian-border bg-obsidian-card text-cream transition hover:border-obsidian-hover hover:text-crimson-bright"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 font-mono text-[10px] font-extrabold text-obsidian">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Club Indicator / Bag CTA */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-extrabold tracking-wider transition",
              isClubMember
                ? "border border-gold/60 bg-gradient-to-r from-gold to-gold-light text-obsidian shadow-lg shadow-gold/20"
                : "bg-crimson text-cream shadow-lg shadow-crimson/25 hover:bg-crimson-bright"
            )}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">BAG</span>
            <span
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold",
                isClubMember ? "bg-obsidian text-gold" : "bg-obsidian/40 text-cream"
              )}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-obsidian-border bg-obsidian px-4 pb-6 pt-4 lg:hidden">
          <div className="mb-4 flex items-center justify-between rounded-xl border border-obsidian-border bg-obsidian-card p-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-crimson" />
              <div className="text-xs">
                <p className="text-gray-400">Delivering to</p>
                <p className="font-mono font-bold text-cream">
                  {deliveryEstimate
                    ? `${deliveryEstimate.city} (${deliveryEstimate.pincode}) • ${deliveryEstimate.eta}`
                    : "Set Indian Pincode"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setIsPincodeOpen(true);
              }}
              className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-gold"
            >
              CHANGE
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-bold tracking-wider",
                  item.highlight
                    ? "border-crimson/50 bg-crimson/15 text-crimson-bright"
                    : item.club
                    ? "border-gold/50 bg-gold/15 text-gold"
                    : "border-obsidian-border bg-obsidian-card text-cream"
                )}
              >
                {item.highlight && <Sparkles className="h-3.5 w-3.5" />}
                {item.club && <Crown className="h-3.5 w-3.5" />}
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
