"use client";

import React from "react";
import { CheckCircle2, Crown, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

export function ToastNotification() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[70] max-w-sm">
      <div
        className={cn(
          "flex items-start gap-3 rounded-2xl border bg-obsidian-card/95 p-4 shadow-2xl backdrop-blur-xl",
          toast.accent === "gold"
            ? "border-gold/50 shadow-gold/15"
            : toast.accent === "emerald"
            ? "border-emerald-500/50 shadow-emerald-500/15"
            : "border-crimson/50 shadow-crimson/20"
        )}
      >
        <div
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            toast.accent === "gold"
              ? "bg-gold/20 text-gold"
              : toast.accent === "emerald"
              ? "bg-emerald-500/20 text-emerald-400"
              : "bg-crimson/20 text-crimson-bright"
          )}
        >
          {toast.accent === "gold" ? (
            <Crown className="h-4 w-4" />
          ) : toast.accent === "emerald" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold uppercase tracking-wide text-cream">
            {toast.title}
          </p>
          {toast.subtitle && (
            <p className="mt-0.5 text-xs text-gray-300">{toast.subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          className="text-gray-400 hover:text-cream"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
