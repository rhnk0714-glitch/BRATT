"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  createDirectUpiPayload,
  PAYEE_NAME,
  UpiAppKey,
} from "@/lib/upi";
import { assetPath, cn, formatINR } from "@/lib/utils";

interface OrderReceipt {
  orderNumber: string;
  transactionRef: string;
  utrNumber?: string;
  method: string;
  amount: number;
  customerName: string;
  city: string;
  pincode: string;
}

const UPI_APP_OPTIONS: {
  id: UpiAppKey;
  name: string;
  subtitle: string;
  badgeText: string;
  badgeClass: string;
  buttonClass: string;
}[] = [
  {
    id: "gpay",
    name: "Google Pay",
    subtitle: "Instant GPay UPI checkout",
    badgeText: "GPay",
    badgeClass: "bg-[#1a73e8] text-white",
    buttonClass: "bg-[#1a73e8] hover:bg-[#155ec0] text-white",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    subtitle: "Pay directly via PhonePe app",
    badgeText: "Pe",
    badgeClass: "bg-[#5f259f] text-white",
    buttonClass: "bg-[#5f259f] hover:bg-[#4c1d80] text-white",
  },
  {
    id: "paytm",
    name: "Paytm",
    subtitle: "Paytm UPI & Wallet linked bank",
    badgeText: "Paytm",
    badgeClass: "bg-[#00baf2] text-obsidian",
    buttonClass: "bg-[#00baf2] hover:bg-[#009ece] text-obsidian",
  },
  {
    id: "mobikwik",
    name: "MobiKwik",
    subtitle: "MobiKwik UPI & Pocket UPI",
    badgeText: "MK",
    badgeClass: "bg-[#2563eb] text-white",
    buttonClass: "bg-[#2563eb] hover:bg-[#1d4ed8] text-white",
  },
  {
    id: "bhim",
    name: "BHIM UPI",
    subtitle: "NPCI Official BHIM app",
    badgeText: "BHIM",
    badgeClass: "bg-[#f97316] text-white",
    buttonClass: "bg-[#f97316] hover:bg-[#ea580c] text-white",
  },
  {
    id: "any",
    name: "Other UPI App",
    subtitle: "Open system UPI app chooser",
    badgeText: "UPI",
    badgeClass: "bg-obsidian-surface text-gold border border-gold/40",
    buttonClass: "bg-crimson hover:bg-crimson-bright text-cream",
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

  const [selectedApp, setSelectedApp] = useState<UpiAppKey>("gpay");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [paymentNote, setPaymentNote] = useState("BRATT Drop '26 Order");
  const [utrInput, setUtrInput] = useState("");

  // Payment Launcher Modal State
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
  const activeOption =
    UPI_APP_OPTIONS.find((opt) => opt.id === selectedApp) ?? UPI_APP_OPTIONS[0];

  const isAndroid =
    typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);

  const activeTxnRef = upiModal.txnRef || `TXN_${cart.length}_${finalPayable}`;
  const upiPayload = useMemo(
    () =>
      createDirectUpiPayload({
        amount: finalPayable,
        note: paymentNote.trim() || "BRATT Order",
        orderId: activeTxnRef,
        isAndroid,
      }),
    [finalPayable, paymentNote, activeTxnRef, isAndroid]
  );

  const qrCodeUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(
      upiPayload.links.any
    )}`;
  }, [upiPayload.links.any]);

  const triggerUpiLaunch = (appKey: UpiAppKey, txnRef: string, orderNum: string) => {
    const option =
      UPI_APP_OPTIONS.find((o) => o.id === appKey) ?? UPI_APP_OPTIONS[0];
    const freshPayload = createDirectUpiPayload({
      amount: finalPayable,
      note: paymentNote.trim() || `BRATT Order ${orderNum}`,
      orderId: txnRef,
      isAndroid,
    });

    showToast(
      `Opening ${option.name}`,
      `Complete ₹${Number(finalPayable).toFixed(2)} payment for ${PAYEE_NAME}`,
      "emerald"
    );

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

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const freshOrder = `BRT-${Math.floor(100000 + Math.random() * 900000)}`;
    const freshTxn = `TXN_${Date.now()}`;

    setUpiModal({
      open: true,
      txnRef: freshTxn,
      orderNumber: freshOrder,
    });

    // On mobile, immediately trigger the selected UPI app from the dropdown
    if (
      typeof navigator !== "undefined" &&
      /android|iphone|ipad|ipod/i.test(navigator.userAgent)
    ) {
      triggerUpiLaunch(selectedApp, freshTxn, freshOrder);
    }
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
            UPI PAYMENT CONFIRMED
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
              <span className="text-gray-400">MERCHANT</span>
              <span className="text-cream">{PAYEE_NAME} India Archive</span>
            </div>
            {receipt.utrNumber && (
              <div className="flex justify-between">
                <span className="text-gray-400">UPI UTR / REF</span>
                <span className="text-emerald-400">{receipt.utrNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-400">PAYMENT APP</span>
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
          02 SHIPPING &amp; UPI PAYMENT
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
        {/* Left: Shipping + UPI App Dropdown Selector (No COD, No Raw UPI ID Shown) */}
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

          {/* Payment Method: Sleek UPI App Dropdown Selector */}
          <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-emerald-400" />
                <h2 className="font-display text-lg font-extrabold uppercase text-cream">
                  UPI Payment
                </h2>
              </div>
              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                100% SECURE PREPAID
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-crimson/50 bg-crimson/5 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-display text-sm font-extrabold uppercase text-cream">
                    Select Your Preferred UPI App
                  </span>
                  <p className="mt-1 text-xs text-gray-300">
                    Choose the app you&apos;d like to pay from — GPay, PhonePe, Paytm,
                    MobiKwik, or BHIM. Launches your app automatically with{" "}
                    <strong className="font-mono text-gold">
                      ₹{Number(finalPayable).toFixed(2)}
                    </strong>{" "}
                    pre-filled.
                  </p>
                </div>
                <Smartphone className="h-5 w-5 shrink-0 text-crimson-bright" />
              </div>

              {/* Custom E-Commerce Payment App Dropdown */}
              <div className="relative mt-4">
                <label
                  htmlFor="upi-app-dropdown"
                  className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-wider text-gray-400"
                >
                  Pay Using App
                </label>

                <button
                  id="upi-app-dropdown"
                  type="button"
                  onClick={() => setDropdownOpen((open) => !open)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="listbox"
                  className="flex w-full items-center justify-between rounded-xl border border-obsidian-hover bg-obsidian px-4 py-3.5 text-left transition hover:border-cream focus:border-crimson focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-9 min-w-[3.25rem] items-center justify-center rounded-lg px-2 font-mono text-[11px] font-extrabold",
                        activeOption.badgeClass
                      )}
                    >
                      {activeOption.badgeText}
                    </span>
                    <div>
                      <span className="block text-sm font-extrabold text-cream">
                        {activeOption.name}
                      </span>
                      <span className="block text-[11px] text-gray-400">
                        {activeOption.subtitle}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 text-gray-300 transition-transform duration-200",
                      dropdownOpen && "rotate-180 text-crimson-bright"
                    )}
                  />
                </button>

                {dropdownOpen && (
                  <div
                    role="listbox"
                    className="mt-2 overflow-hidden rounded-xl border border-obsidian-hover bg-obsidian shadow-2xl"
                  >
                    {UPI_APP_OPTIONS.map((opt) => {
                      const isSelected = opt.id === selectedApp;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedApp(opt.id);
                            setDropdownOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between border-b border-obsidian-border/60 px-4 py-3 text-left transition last:border-b-0",
                            isSelected
                              ? "bg-crimson/15 text-cream"
                              : "hover:bg-obsidian-card text-gray-200"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={cn(
                                "flex h-8 min-w-[3.1rem] items-center justify-center rounded-lg px-2 font-mono text-[10px] font-extrabold",
                                opt.badgeClass
                              )}
                            >
                              {opt.badgeText}
                            </span>
                            <div>
                              <span className="block text-xs font-extrabold text-cream">
                                {opt.name}
                              </span>
                              <span className="block text-[11px] text-gray-400">
                                {opt.subtitle}
                              </span>
                            </div>
                          </div>
                          {isSelected && (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-crimson text-cream">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Optional Order Note */}
              <div className="mt-4">
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Order Note (Optional)
                </label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="BRATT Drop '26 Order"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian px-3.5 py-2.5 text-xs text-cream focus:border-crimson focus:outline-none"
                />
              </div>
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
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-crimson py-4 font-display text-xs font-extrabold uppercase tracking-wider text-cream shadow-xl shadow-crimson/30 transition hover:bg-crimson-bright sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              Pay ₹{Number(finalPayable).toFixed(2)} with {activeOption.name}
            </button>

            <p className="mt-3 text-center font-mono text-[10px] text-gray-400">
              Secured Prepaid UPI • GPay, PhonePe, Paytm, MobiKwik &amp; BHIM
            </p>
          </div>
        </div>
      </form>

      {/* =====================================================================
          UPI PAYMENT MODAL (Zero Raw UPI ID Exposed — App Switcher + QR)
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
                    {PAYEE_NAME} Secure UPI
                  </p>
                  <p className="font-mono text-[10px] opacity-90">
                    Order #{upiModal.orderNumber}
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
              {/* App Switcher Select + Launch Button */}
              <div className="space-y-2.5 rounded-2xl border border-obsidian-border bg-obsidian p-4">
                <label
                  htmlFor="modal-upi-select"
                  className="block font-mono text-[10px] font-bold uppercase tracking-wider text-gray-400"
                >
                  Selected UPI App
                </label>
                <select
                  id="modal-upi-select"
                  value={selectedApp}
                  onChange={(e) => setSelectedApp(e.target.value as UpiAppKey)}
                  className="w-full rounded-xl border border-obsidian-hover bg-obsidian-card px-3.5 py-2.5 text-xs font-bold text-cream focus:border-crimson focus:outline-none"
                >
                  {UPI_APP_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} — {opt.subtitle}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() =>
                    triggerUpiLaunch(
                      selectedApp,
                      upiModal.txnRef,
                      upiModal.orderNumber
                    )
                  }
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-extrabold uppercase tracking-wider transition",
                    activeOption.buttonClass
                  )}
                >
                  <span>Open {activeOption.name} &amp; Pay ₹{Number(finalPayable).toFixed(2)}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Scannable UPI QR Code for Desktop */}
              <div className="flex flex-col items-center rounded-2xl border border-obsidian-border bg-obsidian p-4 text-center">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                  <QrCode className="h-3.5 w-3.5" /> Or Scan QR via GPay / PhonePe / Paytm / MobiKwik
                </div>
                <div className="overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src={qrCodeUrl}
                    alt="BRATT Secure UPI Payment QR"
                    className="h-40 w-40 object-contain"
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-gray-400">
                  Amount locked:{" "}
                  <strong className="text-cream">
                    ₹{Number(finalPayable).toFixed(2)}
                  </strong>
                </p>
              </div>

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
                      activeOption.name,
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
