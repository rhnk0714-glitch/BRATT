"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SITE_CONFIG } from "@/data/siteConfig";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "All Drops" },
  { href: "/shop?category=jackets", label: "House of Jackets" },
  { href: "/shop?category=hoodies", label: "Winter Hoodies" },
  { href: "/about", label: "Manifesto" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlist, setIsCartOpen, setIsSearchOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between gap-4 px-5 sm:h-[88px] sm:px-8 lg:px-12">
        {/* Mobile Hamburger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Open Navigation Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#121212] transition hover:bg-[#F7F6F4]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Left: Editorial Wordmark + Inline Desktop Nav (Exact Bustino Layout) */}
        <div className="flex items-center gap-10">
          <Link href="/" className="group flex flex-col items-center lg:items-start">
            <span className="font-sans text-[24px] font-bold uppercase leading-none tracking-[0.22em] text-[#121212] sm:text-[28px]">
              {SITE_CONFIG.name}
            </span>
            <span className="mt-1 font-sans text-[9px] font-semibold uppercase tracking-[0.34em] text-[#666666]">
              OWN YOUR STREET.
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/shop"
                  ? pathname === "/shop"
                  : pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap py-1 font-sans text-[14px] tracking-[0.04em] transition-colors",
                    isActive
                      ? "border-b border-[#121212] font-semibold text-[#121212]"
                      : "font-normal text-[#121212]/75 hover:border-b hover:border-[#121212]/40 hover:text-[#121212]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Minimalist Icon Cluster (Search, Wishlist, Bag) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search BRATT"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#121212] transition hover:bg-[#F6F2EC]"
          >
            <Search className="h-[19px] w-[19px] stroke-[1.6]" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#121212] transition hover:bg-[#F6F2EC]"
          >
            <Heart className="h-[19px] w-[19px] stroke-[1.6]" />
            {wishlist.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#242833] px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open Cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#121212] transition hover:bg-[#F6F2EC]"
          >
            <ShoppingBag className="h-[19px] w-[19px] stroke-[1.6]" />
            {cartCount > 0 && (
              <span className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#121212] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E5E5] bg-white px-5 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col divide-y divide-[#F3F3F3]">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 font-sans text-[15px] font-medium tracking-[0.04em] text-[#121212] hover:text-[#666666]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
