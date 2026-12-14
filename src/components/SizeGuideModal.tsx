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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg rounded-[12px] border border-[#E5E5E5] bg-white p-6 text-[#121212] shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F2EC] px-3 py-1 font-sans text-[10px] font-bold uppercase tracking-wider text-[#121212]">
              <Ruler className="h-3 w-3" /> BRATT Fit Guide
            </span>
            <h3 className="mt-2 font-serif text-2xl font-normal text-[#121212]">
              {isSneaker ? "Sneaker Sizing Chart" : "Size & Silhouette Chart"}
            </h3>
            <p className="mt-0.5 font-sans text-xs text-[#666666]">
              Tailored for a structured, contemporary oversized drape. Take your usual size.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Size Guide"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#666666] hover:bg-[#F3F3F3] hover:text-[#121212]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isSneaker && (
          <div className="mt-4 inline-flex rounded-[8px] border border-[#E5E5E5] bg-[#F7F6F4] p-1">
            <button
              type="button"
              onClick={() => setUnit("in")}
              className={cn(
                "rounded-[6px] px-3.5 py-1 font-sans text-xs font-semibold transition",
                unit === "in" ? "bg-[#121212] text-white" : "text-[#666666]"
              )}
            >
              Inches
            </button>
            <button
              type="button"
              onClick={() => setUnit("cm")}
              className={cn(
                "rounded-[6px] px-3.5 py-1 font-sans text-xs font-semibold transition",
                unit === "cm" ? "bg-[#121212] text-white" : "text-[#666666]"
              )}
            >
              CM
            </button>
          </div>
        )}

        <div className="mt-4 overflow-hidden rounded-[8px] border border-[#E5E5E5]">
          {isSneaker ? (
            <table className="w-full text-left font-sans text-xs">
              <thead className="bg-[#F6F2EC] text-[#666666]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">UK / INDIA</th>
                  <th className="px-4 py-2.5 font-semibold">EU</th>
                  <th className="px-4 py-2.5 font-semibold">US</th>
                  <th className="px-4 py-2.5 font-semibold">FOOT LENGTH</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[#121212]">
                {[
                  ["UK7", "41", "8", "25.8 cm"],
                  ["UK8", "42", "9", "26.6 cm"],
                  ["UK9", "43", "10", "27.5 cm"],
                  ["UK10", "44", "11", "28.3 cm"],
                  ["UK11", "45", "12", "29.1 cm"],
                ].map(([uk, eu, us, cm]) => (
                  <tr key={uk} className="hover:bg-[#F7F6F4]">
                    <td className="px-4 py-2.5 font-bold">{uk}</td>
                    <td className="px-4 py-2.5">{eu}</td>
                    <td className="px-4 py-2.5">{us}</td>
                    <td className="px-4 py-2.5">{cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left font-sans text-xs">
              <thead className="bg-[#F6F2EC] text-[#666666]">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">SIZE</th>
                  <th className="px-3.5 py-2.5 font-semibold">CHEST</th>
                  <th className="px-3.5 py-2.5 font-semibold">LENGTH</th>
                  <th className="px-3.5 py-2.5 font-semibold">SHOULDER</th>
                  <th className="px-3.5 py-2.5 font-semibold">SLEEVE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[#121212]">
                {APPAREL_INCHES.map((row) => (
                  <tr key={row.size} className="hover:bg-[#F7F6F4]">
                    <td className="px-3.5 py-2.5 font-bold">{row.size}</td>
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
