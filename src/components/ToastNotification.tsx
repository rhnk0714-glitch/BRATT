"use client";

import React from "react";
import { CheckCircle2, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

export function ToastNotification() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[70] max-w-sm">
      <div
        className={cn(
          "flex items-start gap-3 rounded-[10px] border bg-white p-4 shadow-xl",
          toast.accent === "gold"
            ? "border-[#D5D0C8]"
            : toast.accent === "emerald"
            ? "border-emerald-200"
            : "border-[#E8E5E2]"
        )}
      >
        <div
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            toast.accent === "gold"
              ? "bg-[#F6F2EC] text-[#805800]"
              : toast.accent === "emerald"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-[#121212] text-white"
          )}
        >
          {toast.accent === "emerald" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[13px] font-bold text-[#121212]">
            {toast.title}
          </p>
          {toast.subtitle && (
            <p className="mt-0.5 font-sans text-xs text-[#666666]">
              {toast.subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="text-[#777777] hover:text-[#121212]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
