"use client";

import React, { useState } from "react";
import { Ruler, X } from "lucide-react";
import { cn } from "@/lib/utils";

const APPAREL_INCHES = [
  { size: "XS", chest: "40", length: "26.5", shoulder: "20.5", sleeve: "8.5" },
  { size: "S", chest: "42", length: "27.5", shoulder: "21.5", sleeve: "9.0" },
  { size: "M", chest: "44", length: "28.5", shoulder: "22.5", sleeve: "9.5" },
  { size: "L", chest: "46", length: "29.5", shoulder: "23.5", sleeve: "10.0" },
  { size: "XL", chest: "48", length: "30.5", shoulder: "24.5", sleeve: "10.5" },
  { size: "XXL", chest: "50", length: "31.5", shoulder: "25.5", sleeve: "11.0" },
];

export function SizeGuideModal({
  open,
  onClose,
  isSneaker = false,
}: {
  open: boolean;
  onClose: () => void;
  isSneaker?: boolean;
}) {
  const [unit, setUnit] = useState<"in" | "cm">("in");

  if (!open) return null;

  const convert = (val: string) =>
    unit === "in" ? `${val}"` : `${Math.round(parseFloat(val) * 2.54)} cm`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-obsidian-border bg-obsidian-card p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-gold">
              <Ruler className="h-3 w-3" /> BRATT ARCHIVE FIT GUIDE
            </span>
            <h3 className="mt-2 font-display text-xl font-extrabold uppercase text-cream">
              {isSneaker ? "Sneaker Lab Sizing" : "Oversized Boxy Silhouette Chart"}
            </h3>
            <p className="mt-0.5 text-xs text-gray-400">
              Engineered for a relaxed, boxy street drape. Take your true size for signature oversized fit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-obsidian-border text-gray-400 hover:text-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isSneaker && (
          <div className="mt-4 inline-flex rounded-xl border border-obsidian-border bg-obsidian p-1">
            <button
              type="button"
              onClick={() => setUnit("in")}
              className={cn(
                "rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase transition",
                unit === "in" ? "bg-cream text-obsidian" : "text-gray-400"
              )}
            >
              Size in Inches
            </button>
            <button
              type="button"
              onClick={() => setUnit("cm")}
              className={cn(
                "rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase transition",
                unit === "cm" ? "bg-cream text-obsidian" : "text-gray-400"
              )}
            >
              Size in CM
            </button>
          </div>
        )}

        <div className="mt-4 overflow-hidden rounded-xl border border-obsidian-border">
          {isSneaker ? (
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-obsidian text-gray-400">
                <tr>
                  <th className="px-4 py-2.5">UK / INDIA</th>
                  <th className="px-4 py-2.5">EU</th>
                  <th className="px-4 py-2.5">US</th>
                  <th className="px-4 py-2.5">FOOT LENGTH</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-border text-cream">
                {[
                  ["UK7", "41", "8", "25.8 cm"],
                  ["UK8", "42", "9", "26.6 cm"],
                  ["UK9", "43", "10", "27.5 cm"],
                  ["UK10", "44", "11", "28.3 cm"],
                  ["UK11", "45", "12", "29.1 cm"],
                ].map(([uk, eu, us, cm]) => (
                  <tr key={uk} className="hover:bg-obsidian/50">
                    <td className="px-4 py-2.5 font-bold text-gold">{uk}</td>
                    <td className="px-4 py-2.5">{eu}</td>
                    <td className="px-4 py-2.5">{us}</td>
                    <td className="px-4 py-2.5">{cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-obsidian text-gray-400">
                <tr>
                  <th className="px-3.5 py-2.5">SIZE</th>
                  <th className="px-3.5 py-2.5">CHEST</th>
                  <th className="px-3.5 py-2.5">LENGTH</th>
                  <th className="px-3.5 py-2.5">SHOULDER</th>
                  <th className="px-3.5 py-2.5">SLEEVE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-border text-cream">
                {APPAREL_INCHES.map((row) => (
                  <tr key={row.size} className="hover:bg-obsidian/50">
                    <td className="px-3.5 py-2.5 font-bold text-gold">{row.size}</td>
                    <td className="px-3.5 py-2.5">{convert(row.chest)}</td>
                    <td className="px-3.5 py-2.5">{convert(row.length)}</td>
                    <td className="px-3.5 py-2.5">{convert(row.shoulder)}</td>
                    <td className="px-3.5 py-2.5">{convert(row.sleeve)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
