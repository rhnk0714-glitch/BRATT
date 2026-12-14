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
import { assetPath, cn } from "@/lib/utils";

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
    badgeClass: "bg-[#00baf2] text-[#121212]",
    buttonClass: "bg-[#00baf2] hover:bg-[#009ece] text-[#121212]",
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
    badgeClass: "bg-[#242833] text-white",
    buttonClass: "bg-[#121212] hover:bg-[#333333] text-white",
  },
];

export default function CheckoutPage() {
  const {
    cart,
    clearCart,
    pincode: storePincode,
    deliveryEstimate,
    regularSubtotal,
    bundleDiscount,
    bundleLabel,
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
  const [paymentNote, setPaymentNote] = useState("BRATT Order");

  // Strict 2-Step Verification States (Prevents confirming without paying)
  const [hasLaunchedApp, setHasLaunchedApp] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [utrError, setUtrError] = useState<string | null>(null);
  const [paidConfirmedCheck, setPaidConfirmedCheck] = useState(false);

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

  const modalLaunchHref = useMemo(() => {
    const payload = createDirectUpiPayload({
      amount: finalPayable,
      note: paymentNote.trim() || `BRATT Order ${upiModal.orderNumber}`,
      orderId: upiModal.txnRef || `TXN${Date.now()}`,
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
      `Complete Rs. ${Number(finalPayable).toFixed(2)} payment, then enter your 12-digit UTR`,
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
      customerName: form.fullName || "BRATT Customer",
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
    const freshTxn = `TXN${Date.now()}`;

    setHasLaunchedApp(false);
    setUtrInput("");
    setUtrError(null);
    setPaidConfirmedCheck(false);

    setUpiModal({
      open: true,
      txnRef: freshTxn,
      orderNumber: freshOrder,
    });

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

  if (receipt) {
    return (
      <div className="bg-[#F6F2EC] px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-2xl rounded-[14px] border border-[#D5D0C8] bg-white p-8 text-center shadow-editorial-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF7ED] text-[#EA580C]">
            <Clock className="h-7 w-7" />
          </div>
          <span className="mt-4 inline-block rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3.5 py-1 font-sans text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            PAYMENT VERIFICATION PENDING
          </span>
          <h1 className="mt-3 font-serif text-3xl font-normal text-[#121212]">
            UTR Received — Verifying Payment
          </h1>
          <p className="mx-auto mt-2 max-w-lg font-sans text-xs leading-relaxed text-[#666666] sm:text-sm">
            Your order for{" "}
            <strong className="text-[#121212]">
              {receipt.city} ({receipt.pincode})
            </strong>{" "}
            is pending verification of UTR{" "}
            <strong className="font-mono text-[#121212]">#{receipt.utrNumber}</strong>{" "}
            for{" "}
            <strong className="font-mono text-[#121212]">
              Rs. {Number(receipt.amount).toFixed(2)}
            </strong>
            . Orders without matched bank credits are automatically cancelled.
          </p>

          <div className="mt-6 space-y-2.5 rounded-[10px] border border-[#E8E5E2] bg-[#F7F6F4] p-5 text-left font-sans text-xs">
            <div className="flex justify-between">
              <span className="text-[#666666]">Order Number</span>
              <span className="font-mono font-bold text-[#121212]">#{receipt.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Payment Status</span>
              <span className="font-bold text-[#EA580C]">Pending Bank Verification</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Submitted 12-Digit UTR</span>
              <span className="font-mono font-bold text-[#121212]">{receipt.utrNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Selected App</span>
              <span className="font-medium text-[#121212]">{receipt.method}</span>
            </div>
            <div className="flex justify-between border-t border-[#E5E5E5] pt-2.5 text-sm font-bold text-[#121212]">
              <span>Expected Amount</span>
              <span>Rs. {Number(receipt.amount).toFixed(2)} INR</span>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-[8px] border border-[#FED7AA] bg-[#FFF7ED] p-3.5 text-left text-xs text-[#9A3412]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
            <span>
              Dispatch confirmation will be emailed once{" "}
              <strong>Rs. {Number(receipt.amount).toFixed(2)}</strong> is matched against UTR{" "}
              <strong className="font-mono">{receipt.utrNumber}</strong>.
            </span>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="rounded-[8px] bg-[#121212] px-7 py-3.5 font-sans text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#333333]"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="rounded-[8px] border border-[#121212] bg-white px-6 py-3.5 font-sans text-xs font-semibold uppercase tracking-wider text-[#121212] hover:bg-[#F6F2EC]"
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
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-normal text-[#121212]">
          Your cart is empty
        </h1>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-[8px] bg-[#121212] px-6 py-3.5 font-sans text-xs font-semibold uppercase tracking-wider text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Explore House of BRATT
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F6F4] text-[#121212]">
      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-serif text-[34px] font-normal text-[#121212]">
            Checkout
          </h1>
          <Link
            href="/cart"
            className="font-sans text-xs text-[#666666] underline underline-offset-4 hover:text-[#121212]"
          >
            Return to cart
          </Link>
        </div>

        <form
          onSubmit={handleCheckoutSubmit}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left Column: Shipping + UPI App Dropdown */}
          <div className="space-y-6 lg:col-span-7">
            {/* Shipping Card */}
            <div className="rounded-[12px] border border-[#E8E5E2] bg-white p-6 shadow-editorial-card sm:p-7">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#121212]" />
                <h2 className="font-serif text-2xl font-normal text-[#121212]">
                  Delivery Details
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-sans text-xs font-medium text-[#666666]">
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
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-sans text-sm text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-sans text-xs font-medium text-[#666666]">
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
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-sans text-sm text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-sans text-xs font-medium text-[#666666]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="name@example.com"
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-sans text-sm text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-sans text-xs font-medium text-[#666666]">
                    Street Address / Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, address: e.target.value }))
                    }
                    placeholder="Flat 12B, Bandra West"
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-sans text-sm text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-sans text-xs font-medium text-[#666666]">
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
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-mono text-sm text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-sans text-xs font-medium text-[#666666]">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, city: e.target.value }))
                    }
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-sans text-sm text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Payment Card: Prepaid UPI App Dropdown (No COD, No Raw UPI ID Shown, No QR) */}
            <div className="rounded-[12px] border border-[#E8E5E2] bg-white p-6 shadow-editorial-card sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#121212]" />
                  <h2 className="font-serif text-2xl font-normal text-[#121212]">
                    UPI Payment
                  </h2>
                </div>
                <span className="rounded-full bg-[#F6F2EC] px-3 py-1 font-sans text-[11px] font-semibold text-[#121212]">
                  100% Secure Prepaid
                </span>
              </div>

              <div className="mt-4 rounded-[10px] border border-[#E8E5E2] bg-[#F7F6F4] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-sans text-[14px] font-semibold text-[#121212]">
                      Choose Your UPI App
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-[#666666]">
                      Select GPay, PhonePe, Paytm, MobiKwik, or BHIM to pay{" "}
                      <strong className="text-[#121212]">
                        Rs. {Number(finalPayable).toFixed(2)}
                      </strong>
                      .
                    </p>
                  </div>
                  <Smartphone className="h-5 w-5 shrink-0 text-[#121212]" />
                </div>

                {/* Dropdown Selector */}
                <div className="relative mt-4">
                  <label
                    htmlFor="upi-app-dropdown"
                    className="mb-1.5 block font-sans text-[11px] font-semibold uppercase tracking-wider text-[#666666]"
                  >
                    Pay Using App
                  </label>

                  <button
                    id="upi-app-dropdown"
                    type="button"
                    onClick={() => setDropdownOpen((o) => !o)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="listbox"
                    className="flex w-full items-center justify-between rounded-[8px] border border-[#121212]/30 bg-white px-4 py-3 text-left transition hover:border-[#121212]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex h-8 min-w-[3rem] items-center justify-center rounded-[6px] px-2 font-mono text-[10px] font-bold",
                          activeOption.badgeClass
                        )}
                      >
                        {activeOption.badgeText}
                      </span>
                      <div>
                        <span className="block font-sans text-[14px] font-semibold text-[#121212]">
                          {activeOption.name}
                        </span>
                        <span className="block font-sans text-[11px] text-[#666666]">
                          {activeOption.subtitle}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-[#666666] transition-transform",
                        dropdownOpen && "rotate-180 text-[#121212]"
                      )}
                    />
                  </button>

                  {dropdownOpen && (
                    <div
                      role="listbox"
                      className="mt-2 overflow-hidden rounded-[8px] border border-[#D5D0C8] bg-white shadow-xl"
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
                              "flex w-full items-center justify-between border-b border-[#F3F3F3] px-4 py-3 text-left transition last:border-b-0",
                              isSelected
                                ? "bg-[#F6F2EC]"
                                : "hover:bg-[#F7F6F4]"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={cn(
                                  "flex h-8 min-w-[3rem] items-center justify-center rounded-[6px] px-2 font-mono text-[10px] font-bold",
                                  opt.badgeClass
                                )}
                              >
                                {opt.badgeText}
                              </span>
                              <div>
                                <span className="block font-sans text-[13px] font-semibold text-[#121212]">
                                  {opt.name}
                                </span>
                                <span className="block font-sans text-[11px] text-[#666666]">
                                  {opt.subtitle}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#121212] text-white">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
                    Order Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    placeholder="BRATT Order"
                    className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-sans text-xs text-[#121212] focus:border-[#121212] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-[12px] border border-[#E8E5E2] bg-white p-6 shadow-editorial-card">
              <h3 className="font-serif text-2xl font-normal text-[#121212]">
                Order Summary
              </h3>

              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E8E5E2] bg-[#F7F6F4] p-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={assetPath(item.product.images[0])}
                        alt={item.product.title}
                        className="h-14 w-12 rounded-[6px] object-cover object-top"
                      />
                      <div>
                        <p className="font-sans text-xs font-semibold text-[#121212]">
                          {item.product.title}
                        </p>
                        <p className="font-sans text-[11px] text-[#666666]">
                          Size {item.size} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-sans text-xs font-bold text-[#121212]">
                      Rs. {(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2 border-t border-[#E5E5E5] pt-4 font-sans text-[13px]">
                <div className="flex justify-between text-[#666666]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#121212]">
                    Rs. {regularSubtotal.toFixed(2)}
                  </span>
                </div>

                {bundleDiscount > 0 && bundleLabel && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Bundle ({bundleLabel})</span>
                    <span className="font-bold">
                      -Rs. {bundleDiscount.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#666666]">
                  <span>Shipping</span>
                  <span className="font-semibold text-emerald-700">
                    {shippingFee === 0 ? "FREE" : `Rs. ${shippingFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="flex items-baseline justify-between border-t border-[#E5E5E5] pt-3 text-base font-bold text-[#121212]">
                  <span>Total</span>
                  <span className="text-xl">
                    Rs. {Number(finalPayable).toFixed(2)} INR
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#121212] py-4 font-sans text-[14px] font-semibold tracking-[0.04em] text-white shadow-editorial-btn transition hover:bg-[#333333]"
              >
                <ShieldCheck className="h-4 w-4" />
                Pay Rs. {Number(finalPayable).toFixed(2)} with {activeOption.name}
              </button>

              <p className="mt-3 text-center font-sans text-[11px] text-[#777777]">
                Prepaid UPI • GPay, PhonePe, Paytm, MobiKwik &amp; BHIM
              </p>
            </div>
          </div>
        </form>
      </div>

      {/* Strict 2-Step UPI Verification Modal (Light Editorial Style, No QR, No Visible UPI ID) */}
      {upiModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[12px] border border-[#E5E5E5] bg-white text-[#121212] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#121212] p-4 text-white">
              <div>
                <p className="font-sans text-sm font-bold uppercase tracking-[0.16em]">
                  {PAYEE_NAME} Secure UPI
                </p>
                <p className="font-mono text-[11px] text-white/75">
                  Order #{upiModal.orderNumber}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-base font-bold">
                  Rs. {Number(finalPayable).toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setUpiModal({ open: false, txnRef: "", orderNumber: "" })
                  }
                  aria-label="Cancel Payment"
                  className="rounded-full bg-white/10 p-1 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {/* Step 1: Launch UPI App */}
              <div className="space-y-2.5 rounded-[10px] border border-[#E8E5E2] bg-[#F7F6F4] p-4">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="modal-upi-select"
                    className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#121212]"
                  >
                    Step 1: Open UPI App &amp; Pay
                  </label>
                  {hasLaunchedApp && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      App Opened ✓
                    </span>
                  )}
                </div>

                <select
                  id="modal-upi-select"
                  value={selectedApp}
                  onChange={(e) => setSelectedApp(e.target.value as UpiAppKey)}
                  className="w-full rounded-[8px] border border-[#D5D0C8] bg-white px-3 py-2.5 font-sans text-xs font-semibold text-[#121212] focus:border-[#121212] focus:outline-none"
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
                    "flex w-full items-center justify-center gap-2 rounded-[8px] py-3 text-xs font-bold uppercase tracking-wider transition",
                    activeOption.buttonClass
                  )}
                >
                  <span>
                    Open {activeOption.name} &amp; Pay Rs. {Number(finalPayable).toFixed(2)}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Step 2: Mandatory 12-Digit UTR Proof */}
              <div
                className={cn(
                  "space-y-3 rounded-[10px] border p-4 transition",
                  hasLaunchedApp
                    ? "border-[#121212]/25 bg-white"
                    : "border-[#E8E5E2] bg-[#F7F6F4] opacity-60"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#121212]">
                    Step 2: Enter 12-Digit UPI UTR *
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[11px] font-bold",
                      utrValidation.valid ? "text-emerald-700" : "text-[#666666]"
                    )}
                  >
                    {utrInput.length}/12
                  </span>
                </div>

                {!hasLaunchedApp && (
                  <p className="rounded-[6px] border border-[#FED7AA] bg-[#FFF7ED] px-3 py-2 text-[11px] text-[#9A3412]">
                    Complete Step 1 first — open <strong>{activeOption.name}</strong>, finish payment, then paste the 12-digit UTR from your receipt.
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
                  className="w-full rounded-[8px] border border-[#121212]/25 bg-white px-3.5 py-2.5 font-mono text-xs font-bold tracking-wider text-[#121212] placeholder:text-[#888888] focus:border-[#121212] focus:outline-none disabled:cursor-not-allowed"
                />

                <label
                  className={cn(
                    "flex items-start gap-2.5 font-sans text-[11px] text-[#444444]",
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
                    className="mt-0.5 accent-[#121212]"
                  />
                  <span>
                    I have completed Rs. {Number(finalPayable).toFixed(2)} via{" "}
                    <strong>{activeOption.name}</strong> and entered my 12-digit UTR.
                  </span>
                </label>

                {utrError && (
                  <p className="rounded-[6px] bg-red-50 px-3 py-2 text-[11px] font-semibold text-[#C62828]">
                    {utrError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={!canSubmitVerification}
                  onClick={handleSubmitPaymentProof}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-[8px] py-3.5 font-sans text-xs font-bold uppercase tracking-wider transition",
                    canSubmitVerification
                      ? "bg-[#121212] text-white hover:bg-[#333333]"
                      : "cursor-not-allowed bg-[#E5E5E5] text-[#888888]"
                  )}
                >
                  <Lock className="h-3.5 w-3.5" />
                  Submit UTR for Verification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
