"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  createDirectUpiPayload,
  PAYEE_NAME,
  UPI_ID,
  UpiAppKey,
} from "@/lib/upi";
import { assetPath, cn, formatINR } from "@/lib/utils";

interface OrderReceipt {
  orderNumber: string;
  transactionRef: string;
  upiId: string;
  utrNumber?: string;
  method: string;
  amount: number;
  customerName: string;
  city: string;
  pincode: string;
}

const UPI_APPS: {
  id: UpiAppKey;
  label: string;
  shortLabel: string;
  bgClass: string;
}[] = [
  {
    id: "any",
    label: "Open Any UPI App",
    shortLabel: "Any UPI",
    bgClass: "bg-[#111827] hover:bg-[#1f2937] border border-white/15",
  },
  {
    id: "gpay",
    label: "Pay with Google Pay",
    shortLabel: "Google Pay",
    bgClass: "bg-[#1a73e8] hover:bg-[#155ec0]",
  },
  {
    id: "phonepe",
    label: "Pay with PhonePe",
    shortLabel: "PhonePe",
    bgClass: "bg-[#5f259f] hover:bg-[#4c1d80]",
  },
  {
    id: "paytm",
    label: "Pay with Paytm",
    shortLabel: "Paytm",
    bgClass: "bg-[#00baf2] hover:bg-[#009ece] text-obsidian",
  },
  {
    id: "bhim",
    label: "Pay with BHIM",
    shortLabel: "BHIM",
    bgClass: "bg-[#f97316] hover:bg-[#ea580c]",
  },
];

export default function CheckoutPage() {
  const {
    cart,
    clearCart,
    isClubMember,
    selectedClubPlan,
    activeCoupon,
    pincode: storePincode,
    deliveryEstimate,
    regularSubtotal,
    clubPlanFee,
    clubMemberSavings,
    couponDiscount,
    shippingFee,
    grandTotal,
    showToast,
  } = useStore();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    pincode: storePincode || "400001",
    city: deliveryEstimate?.city.split(" ")[0] || "Mumbai",
    state: "Maharashtra",
  });

  const [paymentMethod, setPaymentMethod] = useState<"upi" | "cod">("upi");
  const [paymentNote, setPaymentNote] = useState("BRATT Drop '26 Order");
  const [copiedField, setCopiedField] = useState<"upi" | "link" | null>(null);
  const [selectedAppLabel, setSelectedAppLabel] = useState<string>("Direct UPI");
  const [utrInput, setUtrInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Direct UPI Launcher Modal State
  const [upiModal, setUpiModal] = useState<{
    open: boolean;
    txnRef: string;
    orderNumber: string;
  }>({
    open: false,
    txnRef: "",
    orderNumber: "",
  });

  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const finalPayable = grandTotal;

  // Build fresh UPI payload dynamically for both inline links and modal
  const activeTxnRef = upiModal.txnRef || `TXN_${cart.length}_${finalPayable}`;
  const upiPayload = useMemo(
    () =>
      createDirectUpiPayload({
        amount: finalPayable,
        note: paymentNote.trim() || "BRATT Order",
        orderId: activeTxnRef,
      }),
    [finalPayable, paymentNote, activeTxnRef]
  );

  const qrCodeUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(
      upiPayload.links.any
    )}`;
  }, [upiPayload.links.any]);

  const handleCopyText = (value: string, field: "upi" | "link") => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    showToast(
      field === "upi" ? "UPI ID Copied" : "UPI Payment Link Copied",
      value,
      "gold"
    );
    setTimeout(() => setCopiedField(null), 2000);
  };

  const launchUpiApp = (appKey: UpiAppKey, appLabel: string) => {
    const freshTxn = upiModal.txnRef || `TXN_${Date.now()}`;
    const freshOrder =
      upiModal.orderNumber || `BRT-${Math.floor(100000 + Math.random() * 900000)}`;

    const freshPayload = createDirectUpiPayload({
      amount: finalPayable,
      note: paymentNote.trim() || `BRATT Order ${freshOrder}`,
      orderId: freshTxn,
    });

    setSelectedAppLabel(appLabel);
    setUpiModal({
      open: true,
      txnRef: freshTxn,
      orderNumber: freshOrder,
    });

    showToast(
      `Launching ${appLabel}`,
      `₹${Number(finalPayable).toFixed(2)} → ${UPI_ID}`,
      "emerald"
    );

    // Immediately launch the selected UPI app on mobile devices
    if (typeof window !== "undefined") {
      window.location.href = freshPayload.links[appKey] || freshPayload.links.any;
    }
  };

  const finalizeOrder = (method: string, txnRef: string, orderNum?: string) => {
    const orderNumber =
      orderNum || `BRT-${Math.floor(100000 + Math.random() * 900000)}`;
    setReceipt({
      orderNumber,
      transactionRef: txnRef,
      upiId: UPI_ID,
      utrNumber: utrInput.trim() || undefined,
      method,
      amount: finalPayable,
      customerName: form.fullName || "BRATT Rebel",
      city: form.city || "Mumbai",
      pincode: form.pincode || "400001",
    });
    setUpiModal({ open: false, txnRef: "", orderNumber: "" });
    clearCart();
    showToast(
      `Order #${orderNumber} Confirmed!`,
      "Dispatching from BRATT Archive within 24 hours",
      "emerald"
    );
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const freshOrder = `BRT-${Math.floor(100000 + Math.random() * 900000)}`;
    const freshTxn = `TXN_${Date.now()}`;

    if (paymentMethod === "cod") {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        finalizeOrder("Cash on Delivery (COD)", `COD_${Date.now()}`, freshOrder);
      }, 450);
      return;
    }

    // Open Direct UPI Payment Launcher Modal with live deep links & QR
    setUpiModal({
      open: true,
      txnRef: freshTxn,
      orderNumber: freshOrder,
    });
  };

  // STEP 3: ORDER CONFIRMATION RECEIPT
  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-emerald-500/40 bg-obsidian-card p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold uppercase text-emerald-300">
            DIRECT UPI ORDER CONFIRMED
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase text-cream">
            WELCOME TO THE BLOCK, {receipt.customerName.split(" ")[0].toUpperCase()}.
          </h1>
          <p className="mt-2 text-xs text-gray-300 sm:text-sm">
            Your heavyweight Drop &apos;26 haul is locked in for 24-hour priority dispatch to{" "}
            <strong className="text-cream">
              {receipt.city} ({receipt.pincode})
            </strong>
            .
          </p>

          <div className="mt-6 space-y-2.5 rounded-2xl border border-obsidian-border bg-obsidian p-5 text-left font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">BRATT ORDER NO.</span>
              <span className="font-bold text-gold">#{receipt.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">TRANSACTION REF</span>
              <span className="text-cream">{receipt.transactionRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">RECEIVER UPI ID</span>
              <span className="text-cream">{receipt.upiId}</span>
            </div>
            {receipt.utrNumber && (
              <div className="flex justify-between">
                <span className="text-gray-400">UPI UTR / REF</span>
                <span className="text-emerald-400">{receipt.utrNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-400">METHOD</span>
              <span className="text-emerald-400">{receipt.method}</span>
            </div>
            <div className="flex justify-between border-t border-obsidian-border pt-2.5 text-sm font-extrabold">
              <span className="text-cream">AMOUNT PAID</span>
              <span className="text-cream">
                ₹{Number(receipt.amount).toFixed(2)}
              </span>
            </div>
          </div>

          <blockquote className="mt-6 font-display text-xs font-extrabold uppercase tracking-wider text-crimson-bright">
            &ldquo;BUILT HEAVY. WORN LOUD. ZERO APOLOGIES.&rdquo;
          </blockquote>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="rounded-xl bg-crimson px-7 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-cream"
            >
              Continue Exploring Archive
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-obsidian-border bg-obsidian px-6 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-cream"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold uppercase text-cream">
          No Items In Bag To Checkout
        </h1>
        <Link
          href="/shop"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-crimson px-6 py-3.5 text-xs font-extrabold uppercase text-cream"
        >
          <ArrowLeft className="h-4 w-4" /> Explore Drop &apos;26
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Progress Stepper */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-obsidian-border bg-obsidian-card p-4 font-mono text-xs">
        <span className="rounded-full bg-emerald-500/20 px-3.5 py-1.5 font-bold text-emerald-400">
          01 BAG ✓
        </span>
        <span className="text-gray-600">→</span>
        <span className="rounded-full bg-crimson px-3.5 py-1.5 font-bold text-cream">
          02 SHIPPING &amp; DIRECT UPI
        </span>
        <span className="text-gray-600">→</span>
        <span className="rounded-full bg-obsidian px-3.5 py-1.5 text-gray-500">
          03 CONFIRMATION
        </span>
      </div>

      <form
        onSubmit={handleCheckoutSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Shipping + Direct UPI App Launcher */}
        <div className="space-y-6 lg:col-span-7">
          {/* Shipping Card */}
          <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-crimson" />
              <h2 className="font-display text-lg font-extrabold uppercase text-cream">
                Express Dispatch Details
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-gray-400">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  placeholder="Aarav Mehta"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 text-xs text-cream focus:border-crimson focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-gray-400">
                  Mobile Number (+91) *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 font-mono text-xs text-cream focus:border-crimson focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-gray-400">
                  Email for Drop Tracking *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="rebel@bratt.in"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 text-xs text-cream focus:border-crimson focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-gray-400">
                  Complete Street Address / Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="Flat 12B, Obsidian Towers, Bandra West"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 text-xs text-cream focus:border-crimson focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-gray-400">
                  6-Digit Pincode *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      pincode: e.target.value.replace(/\D/g, ""),
                    }))
                  }
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 font-mono text-xs font-bold text-cream focus:border-crimson focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase text-gray-400">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, city: e.target.value }))
                  }
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-4 py-3 text-xs text-cream focus:border-crimson focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Direct UPI Payment Section (Embedded UPI Deep Link Launcher) */}
          <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-emerald-400" />
                <h2 className="font-display text-lg font-extrabold uppercase text-cream">
                  Direct UPI Payment
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleCopyText(UPI_ID, "upi")}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-3 py-1 font-mono text-[11px] font-bold text-indigo-300 transition hover:border-indigo-400"
                title="Click to copy receiver UPI ID"
              >
                <span>{UPI_ID}</span>
                {copiedField === "upi" ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 opacity-80" />
                )}
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {/* Option 1: Direct UPI App Launch */}
              <div
                onClick={() => setPaymentMethod("upi")}
                className={cn(
                  "cursor-pointer rounded-2xl border p-4 transition",
                  paymentMethod === "upi"
                    ? "border-crimson bg-crimson/10"
                    : "border-obsidian-border bg-obsidian hover:border-obsidian-hover"
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "upi"}
                      onChange={() => setPaymentMethod("upi")}
                      className="mt-1 accent-crimson"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold uppercase text-cream">
                          Pay Directly via UPI App (Zero Fee)
                        </span>
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                          INSTANT APP LAUNCH
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-300">
                        Jump straight to <strong>Google Pay</strong>, <strong>PhonePe</strong>,{" "}
                        <strong>Paytm</strong>, or <strong>BHIM</strong> paying{" "}
                        <strong className="font-mono text-gold">
                          ₹{Number(finalPayable).toFixed(2)}
                        </strong>{" "}
                        directly to <code className="text-cream">{UPI_ID}</code>.
                      </p>
                    </div>
                  </div>
                  <Smartphone className="h-5 w-5 shrink-0 text-crimson-bright" />
                </div>

                {/* Inline Note & Instant UPI App Buttons */}
                {paymentMethod === "upi" && (
                  <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        UPI Payment Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={paymentNote}
                        onChange={(e) => setPaymentNote(e.target.value)}
                        placeholder="BRATT Drop '26 Order"
                        className="w-full rounded-xl border border-obsidian-border bg-obsidian px-3.5 py-2.5 text-xs text-cream focus:border-crimson focus:outline-none"
                      />
                    </div>

                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Instant 1-Tap UPI App Launch (Mobile) or Click Pay Button for QR:
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            launchUpiApp(app.id, app.label);
                          }}
                          className={cn(
                            "flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white transition",
                            app.bgClass,
                            app.id === "any" && "sm:col-span-2"
                          )}
                        >
                          <span>{app.label}</span>
                          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Option 2: COD */}
              <label
                className={cn(
                  "flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 transition",
                  paymentMethod === "cod"
                    ? "border-gold bg-gold/10"
                    : "border-obsidian-border bg-obsidian hover:border-obsidian-hover"
                )}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-crimson"
                  />
                  <div>
                    <span className="font-display text-sm font-extrabold uppercase text-cream">
                      Cash On Delivery (Pay at Doorstep)
                    </span>
                    <p className="mt-1 text-xs text-gray-400">
                      Pay via cash or UPI QR on delivery. Free doorstep collection.
                    </p>
                  </div>
                </div>
                <Wallet className="h-5 w-5 shrink-0 text-gold" />
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Breakdown & Pay CTA */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-obsidian-border bg-obsidian-card p-6">
            <h3 className="font-display text-lg font-extrabold uppercase text-cream">
              {(() => {
                const count = cart.reduce((s, i) => s + i.quantity, 0);
                return `Your Haul (${count} ${count === 1 ? "Item" : "Items"})`;
              })()}
            </h3>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => {
                const unit = isClubMember
                  ? item.product.memberPrice
                  : item.product.price;
                return (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-obsidian-border bg-obsidian p-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={assetPath(item.product.images[0])}
                        alt={item.product.title}
                        className="h-14 w-12 rounded-lg object-cover object-top"
                      />
                      <div>
                        <p className="text-xs font-bold text-cream">
                          {item.product.title}
                        </p>
                        <p className="font-mono text-[11px] text-gray-400">
                          Size {item.size} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-extrabold text-cream">
                      {formatINR(unit * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-obsidian-border pt-4 text-xs">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal (GST Incl.)</span>
                <span className="font-mono">{formatINR(regularSubtotal)}</span>
              </div>
              {isClubMember && (
                <>
                  <div className="flex justify-between text-gold">
                    <span>BRATT Club VIP Savings</span>
                    <span className="font-mono font-bold">
                      -{formatINR(clubMemberSavings)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>{selectedClubPlan?.name}</span>
                    <span className="font-mono">+{formatINR(clubPlanFee)}</span>
                  </div>
                </>
              )}
              {couponDiscount > 0 && activeCoupon && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo ({activeCoupon.code})</span>
                  <span className="font-mono font-bold">
                    -{formatINR(couponDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-gray-300">
                <span>Express Shipping</span>
                <span className="font-mono font-bold text-emerald-400">
                  {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-obsidian-border pt-3 text-base font-extrabold text-cream">
                <span>Total Payable</span>
                <span className="font-mono text-xl">
                  ₹{Number(finalPayable).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-crimson py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/30 transition hover:bg-crimson-bright disabled:opacity-50 sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading
                ? "Processing Order..."
                : paymentMethod === "upi"
                ? `Pay ₹${Number(finalPayable).toFixed(2)} via Direct UPI`
                : `Confirm COD Order — ₹${Number(finalPayable).toFixed(2)}`}
            </button>

            <p className="mt-3 text-center font-mono text-[10px] text-gray-400">
              Direct Merchant UPI: <span className="text-cream">{UPI_ID}</span> ({PAYEE_NAME})
            </p>
          </div>
        </div>
      </form>

      {/* =====================================================================
          DIRECT UPI APP LAUNCHER & QR MODAL (Mobile Deep Links + Desktop QR)
      ====================================================================== */}
      {upiModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-obsidian-border bg-[#0E1118] shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#5B0E1D] via-crimson to-[#7F1D1D] p-4 text-cream">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-obsidian font-display text-lg font-extrabold text-cream">
                  B.
                </div>
                <div>
                  <p className="font-display text-sm font-extrabold uppercase">
                    Direct UPI Payment
                  </p>
                  <p className="font-mono text-[10px] opacity-90">
                    {UPI_ID} • {upiModal.txnRef}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-base font-extrabold">
                  ₹{Number(finalPayable).toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setUpiModal({ open: false, txnRef: "", orderNumber: "" })
                  }
                  className="rounded-lg bg-white/10 p-1 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {/* Receiver Badge & Copy */}
              <div className="flex items-center justify-between rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-2.5">
                <div>
                  <span className="block font-mono text-[10px] uppercase text-indigo-300">
                    Paying To ({PAYEE_NAME})
                  </span>
                  <span className="font-mono text-xs font-extrabold text-cream">
                    {UPI_ID}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(UPI_ID, "upi")}
                  className="inline-flex items-center gap-1 rounded-lg bg-obsidian px-2.5 py-1.5 font-mono text-[11px] font-bold text-gold hover:bg-obsidian-card"
                >
                  {copiedField === "upi" ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy ID
                    </>
                  )}
                </button>
              </div>

              {/* Scannable UPI QR Code for Desktop */}
              <div className="flex flex-col items-center rounded-2xl border border-obsidian-border bg-obsidian p-4 text-center">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                  <QrCode className="h-3.5 w-3.5" /> Scan with GPay / PhonePe / Paytm / BHIM
                </div>
                <div className="overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src={qrCodeUrl}
                    alt={`UPI QR Code for ${UPI_ID}`}
                    className="h-40 w-40 object-contain"
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-gray-400">
                  Amount pre-locked: <strong className="text-cream">₹{Number(finalPayable).toFixed(2)}</strong>
                </p>
              </div>

              {/* 5 Direct Mobile App Deep Link Buttons */}
              <div className="space-y-2">
                <p className="text-center font-mono text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Or Tap Directly On Mobile To Launch App
                </p>
                {UPI_APPS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => launchUpiApp(app.id, app.label)}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold text-white transition",
                      app.bgClass
                    )}
                  >
                    <span>{app.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                  </button>
                ))}
              </div>

              {/* Copy raw upi:// link */}
              <button
                type="button"
                onClick={() => handleCopyText(upiPayload.links.any, "link")}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-obsidian-border bg-obsidian py-2 font-mono text-[11px] text-gray-300 hover:border-gold hover:text-gold"
              >
                <Copy className="h-3 w-3" />
                {copiedField === "link" ? "UPI Deep Link Copied!" : "Copy Raw upi://pay Link"}
              </button>

              {/* Optional UTR + Confirm Order */}
              <div className="space-y-2.5 border-t border-obsidian-border pt-4">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-gray-400">
                    UPI Transaction / UTR Reference (Optional)
                  </label>
                  <input
                    type="text"
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                    placeholder="e.g. 434512349876"
                    className="w-full rounded-xl border border-obsidian-border bg-obsidian px-3.5 py-2.5 font-mono text-xs text-cream placeholder:text-gray-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    finalizeOrder(
                      selectedAppLabel,
                      upiModal.txnRef,
                      upiModal.orderNumber
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-emerald-500"
                >
                  <Sparkles className="h-4 w-4" />
                  I&apos;ve Paid ₹{Number(finalPayable).toFixed(2)} — Confirm Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
