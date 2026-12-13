"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  Clock,
  ExternalLink,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  createDirectUpiPayload,
  PAYEE_NAME,
  UpiAppKey,
  validateUpiUtr,
} from "@/lib/upi";
import { assetPath, cn, formatINR } from "@/lib/utils";

interface PendingOrderReceipt {
  orderNumber: string;
  transactionRef: string;
  utrNumber: string;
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

  // Strict 2-Step Verification States (Prevents confirming without paying)
  const [hasLaunchedApp, setHasLaunchedApp] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [utrError, setUtrError] = useState<string | null>(null);
  const [paidConfirmedCheck, setPaidConfirmedCheck] = useState(false);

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

  const [receipt, setReceipt] = useState<PendingOrderReceipt | null>(null);

  const finalPayable = grandTotal;
  const activeOption =
    UPI_APP_OPTIONS.find((opt) => opt.id === selectedApp) ?? UPI_APP_OPTIONS[0];

  const isAndroid =
    typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);

  // Build live deep link for the currently selected app inside the modal
  const modalLaunchHref = useMemo(() => {
    const payload = createDirectUpiPayload({
      amount: finalPayable,
      note: paymentNote.trim() || `BRATT Order ${upiModal.orderNumber}`,
      orderId: upiModal.txnRef || `TXN_${Date.now()}`,
      isAndroid,
    });
    return payload.links[selectedApp] || payload.links.any;
  }, [finalPayable, paymentNote, upiModal.orderNumber, upiModal.txnRef, isAndroid, selectedApp]);

  const utrValidation = useMemo(() => validateUpiUtr(utrInput), [utrInput]);
  const canSubmitVerification =
    hasLaunchedApp && utrValidation.valid && paidConfirmedCheck;

  const handleUpiAppLaunchClick = () => {
    setHasLaunchedApp(true);
    setUtrError(null);
    showToast(
      `Launching ${activeOption.name}`,
      `Complete ₹${Number(finalPayable).toFixed(2)} payment, then enter your 12-digit UTR`,
      "gold"
    );
  };

  const handleSubmitPaymentProof = () => {
    if (!hasLaunchedApp) {
      setUtrError("Please open your UPI app and complete the payment first.");
      return;
    }

    const check = validateUpiUtr(utrInput);
    if (!check.valid) {
      setUtrError(check.reason || "Enter a valid 12-digit UPI UTR number.");
      return;
    }

    if (!paidConfirmedCheck) {
      setUtrError("Confirm that your UPI transfer succeeded before submitting.");
      return;
    }

    const orderNumber =
      upiModal.orderNumber || `BRT-${Math.floor(100000 + Math.random() * 900000)}`;

    setReceipt({
      orderNumber,
      transactionRef: upiModal.txnRef,
      utrNumber: utrInput.trim(),
      method: activeOption.name,
      amount: finalPayable,
      customerName: form.fullName || "BRATT Rebel",
      city: form.city || "Mumbai",
      pincode: form.pincode || "400001",
    });

    setUpiModal({ open: false, txnRef: "", orderNumber: "" });
    setHasLaunchedApp(false);
    setUtrInput("");
    setPaidConfirmedCheck(false);
    setUtrError(null);
    clearCart();

    showToast(
      `UTR Submitted for #${orderNumber}`,
      "Order is pending bank verification before dispatch",
      "gold"
    );
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const freshOrder = `BRT-${Math.floor(100000 + Math.random() * 900000)}`;
    const freshTxn = `TXN_${Date.now()}`;

    setHasLaunchedApp(false);
    setUtrInput("");
    setUtrError(null);
    setPaidConfirmedCheck(false);

    setUpiModal({
      open: true,
      txnRef: freshTxn,
      orderNumber: freshOrder,
    });

    // On mobile devices, immediately launch the selected UPI app from the dropdown
    if (
      typeof navigator !== "undefined" &&
      /android|iphone|ipad|ipod/i.test(navigator.userAgent)
    ) {
      const payload = createDirectUpiPayload({
        amount: finalPayable,
        note: paymentNote.trim() || `BRATT Order ${freshOrder}`,
        orderId: freshTxn,
        isAndroid,
      });
      setHasLaunchedApp(true);
      window.location.href = payload.links[selectedApp] || payload.links.any;
    }
  };

  // STEP 3: HONEST PENDING VERIFICATION RECEIPT (Never fake-confirmed without bank check)
  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-gold/50 bg-obsidian-card p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/20 text-gold">
            <Clock className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase text-gold">
            PAYMENT VERIFICATION PENDING
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold uppercase text-cream sm:text-3xl">
            UTR RECEIVED — VERIFYING PAYMENT
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-gray-300 sm:text-sm">
            Your order for{" "}
            <strong className="text-cream">
              {receipt.city} ({receipt.pincode})
            </strong>{" "}
            is on hold until we verify UTR{" "}
            <strong className="font-mono text-gold">#{receipt.utrNumber}</strong>{" "}
            against our merchant bank credit of{" "}
            <strong className="font-mono text-cream">
              ₹{Number(receipt.amount).toFixed(2)}
            </strong>
            . Orders without matched bank credits are automatically cancelled.
          </p>

          <div className="mt-6 space-y-2.5 rounded-2xl border border-obsidian-border bg-obsidian p-5 text-left font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">BRATT ORDER NO.</span>
              <span className="font-bold text-gold">#{receipt.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">PAYMENT STATUS</span>
              <span className="font-bold text-amber-400">
                PENDING BANK VERIFICATION
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">SUBMITTED 12-DIGIT UTR</span>
              <span className="font-bold text-cream">{receipt.utrNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">TRANSACTION REF</span>
              <span className="text-cream">{receipt.transactionRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">MERCHANT</span>
              <span className="text-cream">{PAYEE_NAME} India Archive</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">SELECTED APP</span>
              <span className="text-cream">{receipt.method}</span>
            </div>
            <div className="flex justify-between border-t border-obsidian-border pt-2.5 text-sm font-extrabold">
              <span className="text-cream">EXPECTED AMOUNT</span>
              <span className="text-gold">
                ₹{Number(receipt.amount).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-left text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Dispatch confirmation will be emailed to you only after{" "}
              <strong>₹{Number(receipt.amount).toFixed(2)}</strong> is verified
              in our merchant account against UTR{" "}
              <strong className="font-mono">{receipt.utrNumber}</strong>.
            </span>
          </div>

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
          03 UTR VERIFICATION
        </span>
      </div>

      <form
        onSubmit={handleCheckoutSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Shipping + UPI App Dropdown Selector */}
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
                    MobiKwik, or BHIM. After completing{" "}
                    <strong className="font-mono text-gold">
                      ₹{Number(finalPayable).toFixed(2)}
                    </strong>{" "}
                    in your app, you&apos;ll enter your 12-digit UTR reference to verify your order.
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
              Verified 12-Digit UTR Required • GPay, PhonePe, Paytm, MobiKwik &amp; BHIM
            </p>
          </div>
        </div>
      </form>

      {/* =====================================================================
          STRICT 2-STEP UPI PAYMENT MODAL (App Launch + Mandatory 12-Digit UTR)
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
                  aria-label="Cancel Payment"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {/* STEP 1: Launch Selected UPI App */}
              <div className="space-y-2.5 rounded-2xl border border-obsidian-border bg-obsidian p-4">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="modal-upi-select"
                    className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold"
                  >
                    Step 1: Open UPI App &amp; Pay ₹{Number(finalPayable).toFixed(2)}
                  </label>
                  {hasLaunchedApp && (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                      APP OPENED ✓
                    </span>
                  )}
                </div>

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

                <a
                  href={modalLaunchHref}
                  onClick={handleUpiAppLaunchClick}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-extrabold uppercase tracking-wider transition",
                    activeOption.buttonClass
                  )}
                >
                  <span>
                    Open {activeOption.name} &amp; Pay ₹{Number(finalPayable).toFixed(2)}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <p className="text-center text-[11px] text-gray-400">
                  Note: Direct UPI app links launch on mobile phones with the selected UPI app installed.
                </p>
              </div>

              {/* STEP 2: Mandatory 12-Digit UTR Proof (Locked Until Step 1) */}
              <div
                className={cn(
                  "space-y-3 rounded-2xl border p-4 transition",
                  hasLaunchedApp
                    ? "border-gold/40 bg-obsidian"
                    : "border-obsidian-border bg-obsidian/50 opacity-60"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                    Step 2: Enter 12-Digit UPI UTR / Ref No. *
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] font-bold",
                      utrValidation.valid ? "text-emerald-400" : "text-gray-400"
                    )}
                  >
                    {utrInput.length}/12 digits
                  </span>
                </div>

                {!hasLaunchedApp && (
                  <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-300">
                    Complete Step 1 first — tap <strong>Open {activeOption.name} &amp; Pay</strong> above, pay ₹{Number(finalPayable).toFixed(2)}, then copy the 12-digit UTR from your payment receipt.
                  </p>
                )}

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  disabled={!hasLaunchedApp}
                  value={utrInput}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 12);
                    setUtrInput(digitsOnly);
                    setUtrError(null);
                  }}
                  placeholder="Enter exact 12-digit UTR (e.g. 434512349876)"
                  className="w-full rounded-xl border border-obsidian-border bg-obsidian-card px-3.5 py-3 font-mono text-xs font-bold tracking-wider text-cream placeholder:text-gray-500 focus:border-gold focus:outline-none disabled:cursor-not-allowed"
                />

                <label
                  className={cn(
                    "flex items-start gap-2.5 text-[11px] text-gray-300",
                    hasLaunchedApp ? "cursor-pointer" : "cursor-not-allowed"
                  )}
                >
                  <input
                    type="checkbox"
                    disabled={!hasLaunchedApp}
                    checked={paidConfirmedCheck}
                    onChange={(e) => {
                      setPaidConfirmedCheck(e.target.checked);
                      setUtrError(null);
                    }}
                    className="mt-0.5 accent-crimson"
                  />
                  <span>
                    I have completed the ₹{Number(finalPayable).toFixed(2)} UPI transfer in{" "}
                    <strong>{activeOption.name}</strong> and entered the exact 12-digit UTR from my receipt.
                  </span>
                </label>

                {utrError && (
                  <p className="rounded-lg bg-crimson/15 px-3 py-2 text-[11px] font-semibold text-crimson-bright">
                    {utrError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={!canSubmitVerification}
                  onClick={handleSubmitPaymentProof}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-display text-xs font-extrabold uppercase tracking-wider transition",
                    canSubmitVerification
                      ? "bg-emerald-600 text-white hover:bg-emerald-500"
                      : "cursor-not-allowed border border-obsidian-border bg-obsidian-card text-gray-500"
                  )}
                >
                  <Lock className="h-4 w-4" />
                  Submit 12-Digit UTR for Verification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
