"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { assetPath, cn, formatINR } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface OrderReceipt {
  orderNumber: string;
  razorpayOrderId: string;
  paymentId: string;
  method: string;
  amount: number;
  customerName: string;
  city: string;
  pincode: string;
  demoMode: boolean;
}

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

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [loading, setLoading] = useState(false);

  // Demo Razorpay Modal state (activates automatically when Razorpay API keys aren't set yet)
  const [demoModal, setDemoModal] = useState<{
    open: boolean;
    orderId: string;
    tab: "upi" | "card" | "netbanking";
    upiId: string;
  }>({
    open: false,
    orderId: "",
    tab: "upi",
    upiId: "rebel@okaxis",
  });

  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const codFee = paymentMethod === "cod" ? 49 : 0;
  const finalPayable = grandTotal + codFee;

  const loadRazorpayScript = (): Promise<boolean> =>
    new Promise((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const finalizeVerifiedOrder = (
    razorpayOrderId: string,
    paymentId: string,
    method: string,
    demoMode: boolean
  ) => {
    const orderNumber = `BRT-${Math.floor(100000 + Math.random() * 900000)}`;
    setReceipt({
      orderNumber,
      razorpayOrderId,
      paymentId,
      method,
      amount: finalPayable,
      customerName: form.fullName || "BRATT Rebel",
      city: form.city || "Mumbai",
      pincode: form.pincode || "400001",
      demoMode,
    });
    setDemoModal((prev) => ({ ...prev, open: false }));
    clearCart();
    showToast(
      `Order ${orderNumber} Confirmed!`,
      "Dispatching from BRATT Archive within 24 hours",
      "emerald"
    );
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (paymentMethod === "cod") {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        finalizeVerifiedOrder(
          `order_cod_${Date.now()}`,
          `cod_verified_${Date.now()}`,
          "Cash on Delivery (COD)",
          true
        );
      }, 700);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountInRupees: finalPayable,
          receipt: `bratt_${Date.now()}`,
          notes: {
            customer: form.fullName,
            phone: form.phone,
            pincode: form.pincode,
          },
        }),
      });
      if (!res.ok) {
        throw new Error("Static demo mode");
      }
      const data = await res.json();

      if (data.demoMode || !data.keyId || data.keyId === "rzp_test_demo_bratt") {
        // Open interactive Razorpay Sandbox modal for client preview
        setDemoModal((prev) => ({
          ...prev,
          open: true,
          orderId: data.orderId || `order_demo_${Date.now()}`,
        }));
        setLoading(false);
        return;
      }

      // Live Razorpay Checkout when client adds keys to .env.local
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        showToast("Razorpay SDK Blocked", "Falling back to Sandbox Preview", "gold");
        setDemoModal((prev) => ({
          ...prev,
          open: true,
          orderId: data.orderId,
        }));
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "BRATT Streetwear Archive",
        description: "Drop '26 Heavyweight Order",
        order_id: data.orderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: "#E11D48" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...response, demoMode: false }),
          });
          const verifyJson = await verifyRes.json();
          if (verifyJson.verified) {
            finalizeVerifiedOrder(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              "Razorpay Verified Payment",
              false
            );
          } else {
            showToast("Payment Signature Mismatch", "Please contact concierge", "crimson");
          }
        },
      });
      rzp.open();
    } catch {
      // Fallback safely to demo gateway
      setDemoModal((prev) => ({
        ...prev,
        open: true,
        orderId: `order_demo_${Date.now()}`,
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoPaymentAuthorize = async () => {
    setLoading(true);
    const fakePayId = `pay_demo_${Math.random().toString(36).slice(2, 10)}`;
    const methodLabel =
      demoModal.tab === "upi"
        ? `Razorpay UPI (${demoModal.upiId})`
        : demoModal.tab === "card"
        ? "Razorpay Card (•••• 4242)"
        : "Razorpay NetBanking";
    try {
      const res = await fetch("/api/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: demoModal.orderId,
          razorpay_payment_id: fakePayId,
          razorpay_signature: "demo_signature",
          demoMode: true,
        }),
      });
      const data = res.ok ? await res.json() : { paymentId: fakePayId };
      finalizeVerifiedOrder(
        demoModal.orderId,
        data.paymentId || fakePayId,
        methodLabel,
        true
      );
    } catch {
      finalizeVerifiedOrder(demoModal.orderId, fakePayId, methodLabel, true);
    } finally {
      setLoading(false);
    }
  };

  // STEP 4: ORDER CONFIRMATION RECEIPT
  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-emerald-500/40 bg-obsidian-card p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold uppercase text-emerald-300">
            {receipt.demoMode ? "RAZORPAY SANDBOX VERIFIED" : "PAYMENT VERIFIED"}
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
              <span className="text-gray-400">RAZORPAY ORDER ID</span>
              <span className="text-cream">{receipt.razorpayOrderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">PAYMENT ID</span>
              <span className="text-cream">{receipt.paymentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">METHOD</span>
              <span className="text-emerald-400">{receipt.method}</span>
            </div>
            <div className="flex justify-between border-t border-obsidian-border pt-2.5 text-sm font-extrabold">
              <span className="text-cream">AMOUNT PAID</span>
              <span className="text-cream">{formatINR(receipt.amount)}</span>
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
          02 SHIPPING &amp; RAZORPAY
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
        {/* Left: Shipping + Payment Options */}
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

          {/* Payment Gateway Selector */}
          <div className="rounded-3xl border border-obsidian-border bg-obsidian-card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-emerald-400" />
                <h2 className="font-display text-lg font-extrabold uppercase text-cream">
                  Payment Method
                </h2>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                256-BIT SSL • RAZORPAY
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {/* Option 1: Razorpay */}
              <label
                className={cn(
                  "flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 transition",
                  paymentMethod === "razorpay"
                    ? "border-crimson bg-crimson/10"
                    : "border-obsidian-border bg-obsidian hover:border-obsidian-hover"
                )}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="mt-1 accent-crimson"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-extrabold uppercase text-cream">
                        Razorpay Instant Checkout (UPI / Cards / NetBanking)
                      </span>
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        FREE PRIORITY DISPATCH
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Pay seamlessly with Google Pay, PhonePe, Paytm, Credit/Debit Cards, or
                      NetBanking. Ready for live Razorpay keys via{" "}
                      <code className="text-gold">.env.local</code>.
                    </p>
                  </div>
                </div>
                <Smartphone className="h-5 w-5 shrink-0 text-crimson-bright" />
              </label>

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
                      +₹49 cash collection handling fee. Pay via cash or UPI QR on delivery.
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
              {codFee > 0 && (
                <div className="flex justify-between text-gold">
                  <span>COD Handling Fee</span>
                  <span className="font-mono">+{formatINR(codFee)}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-obsidian-border pt-3 text-base font-extrabold text-cream">
                <span>Total Payable</span>
                <span className="font-mono text-xl">
                  {formatINR(finalPayable)}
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
                ? "Initializing Secure Gateway..."
                : paymentMethod === "razorpay"
                ? `Pay ${formatINR(finalPayable)} via Razorpay`
                : `Confirm COD Order — ${formatINR(finalPayable)}`}
            </button>
          </div>
        </div>
      </form>

      {/* =====================================================================
          INTERACTIVE RAZORPAY SANDBOX MODAL (Live preview before API keys set)
      ====================================================================== */}
      {demoModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-obsidian-border bg-[#0E1118] shadow-2xl">
            {/* Razorpay Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#1D4ED8] p-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-obsidian font-display text-lg font-extrabold text-cream">
                  B.
                </div>
                <div>
                  <p className="text-sm font-extrabold">BRATT Streetwear India</p>
                  <p className="font-mono text-[10px] opacity-80">
                    Razorpay Sandbox • {demoModal.orderId}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-base font-extrabold">
                  {formatINR(finalPayable)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDemoModal((prev) => ({ ...prev, open: false }))
                  }
                  className="rounded-lg bg-white/10 p-1 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Sandbox Info Banner */}
            <div className="border-b border-obsidian-border bg-gold/10 px-4 py-2 text-[11px] text-gold">
              <Sparkles className="mr-1 inline h-3 w-3" />
              <strong>Client Demo Mode:</strong> Add live{" "}
              <code>NEXT_PUBLIC_RAZORPAY_KEY_ID</code> in <code>.env.local</code> to switch to
              production Razorpay.
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-3 border-b border-obsidian-border bg-obsidian text-xs font-bold">
              {[
                { id: "upi", label: "UPI / QR" },
                { id: "card", label: "Card" },
                { id: "netbanking", label: "NetBanking" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setDemoModal((prev) => ({
                      ...prev,
                      tab: t.id as "upi" | "card" | "netbanking",
                    }))
                  }
                  className={cn(
                    "py-3 transition",
                    demoModal.tab === t.id
                      ? "border-b-2 border-blue-500 text-cream"
                      : "text-gray-400"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5">
              {demoModal.tab === "upi" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs font-bold">
                    {["GPay", "PhonePe", "Paytm"].map((app) => (
                      <div
                        key={app}
                        className="rounded-xl border border-blue-500/40 bg-blue-500/10 py-2.5 text-blue-300"
                      >
                        {app}
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-gray-400">
                      UPI ID
                    </label>
                    <input
                      type="text"
                      value={demoModal.upiId}
                      onChange={(e) =>
                        setDemoModal((prev) => ({
                          ...prev,
                          upiId: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-obsidian-border bg-obsidian px-3.5 py-2.5 font-mono text-xs text-cream"
                    />
                  </div>
                </div>
              )}

              {demoModal.tab === "card" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-obsidian-border bg-obsidian p-3 font-mono text-xs text-cream">
                    <CreditCard className="h-4 w-4 text-blue-400" />
                    <span>4111 •••• •••• 4242 (Demo Visa)</span>
                  </div>
                </div>
              )}

              {demoModal.tab === "netbanking" && (
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  {["HDFC Bank", "ICICI Bank", "SBI", "Axis Bank"].map((b) => (
                    <div
                      key={b}
                      className="rounded-xl border border-obsidian-border bg-obsidian p-2.5 text-cream"
                    >
                      {b}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleDemoPaymentAuthorize}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#1D4ED8]"
              >
                <Lock className="h-4 w-4" />
                {loading
                  ? "Verifying Signature..."
                  : `Authorize Payment • ${formatINR(finalPayable)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
