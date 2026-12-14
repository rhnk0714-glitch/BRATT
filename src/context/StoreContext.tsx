"use client";

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { CartItem, ClubPlan, Coupon, Product, ProductSize } from "@/types/store";
import { COUPONS } from "@/data/coupons";
import { PRODUCTS } from "@/data/products";
import { CLUB_PLANS, SITE_CONFIG } from "@/data/siteConfig";

export interface DeliveryEstimate {
  pincode: string;
  city: string;
  eta: string;
  express: boolean;
  codAvailable: boolean;
}

export interface ToastData {
  id: number;
  title: string;
  subtitle?: string;
  accent?: "crimson" | "gold" | "emerald";
}

interface StoreContextType {
  cart: CartItem[];
  wishlist: string[];
  isClubMember: boolean;
  selectedClubPlan: ClubPlan | null;
  activeCoupon: Coupon | null;
  pincode: string;
  deliveryEstimate: DeliveryEstimate | null;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isPincodeOpen: boolean;
  quickViewProduct: Product | null;
  toast: ToastData | null;

  // Actions
  setIsCartOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setIsPincodeOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  showToast: (title: string, subtitle?: string, accent?: "crimson" | "gold" | "emerald") => void;
  dismissToast: () => void;

  addToCart: (product: Product, size: ProductSize, quantity?: number, openDrawer?: boolean) => void;
  addBundleToCart: (items: { product: Product; size: ProductSize }[]) => void;
  removeFromCart: (productId: string, size: ProductSize) => void;
  updateQuantity: (productId: string, size: ProductSize, quantity: number) => void;
  clearCart: () => void;

  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;

  toggleClubPass: (planId?: string) => void;
  removeClubPass: () => void;

  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  checkPincode: (code: string) => { success: boolean; message: string };

  // Computed totals
  cartCount: number;
  mrpTotal: number;
  regularSubtotal: number;
  effectiveItemsSubtotal: number;
  bundleDiscount: number;
  bundleLabel: string | null;
  clubPlanFee: number;
  clubMemberSavings: number;
  saleDiscountSavings: number;
  couponDiscount: number;
  shippingFee: number;
  grandTotal: number;
  totalSavings: number;
  amountToFreeShipping: number;
  amountToPriorityDispatch: number;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const PINCODE_DIRECTORY: Record<string, { city: string; eta: string; express: boolean }> = {
  "400": { city: "Mumbai", eta: "Tomorrow by 9 PM", express: true },
  "411": { city: "Pune", eta: "24–36 Hours", express: true },
  "110": { city: "New Delhi", eta: "Tomorrow by 8 PM", express: true },
  "122": { city: "Gurugram", eta: "Tomorrow by 9 PM", express: true },
  "201": { city: "Noida", eta: "24–36 Hours", express: true },
  "560": { city: "Bengaluru", eta: "Tomorrow by 9 PM", express: true },
  "500": { city: "Hyderabad", eta: "1–2 Days", express: true },
  "600": { city: "Chennai", eta: "2 Days", express: true },
  "700": { city: "Kolkata", eta: "2–3 Days", express: true },
  "380": { city: "Ahmedabad", eta: "2 Days", express: true },
  "302": { city: "Jaipur", eta: "2–3 Days", express: false },
  "160": { city: "Chandigarh", eta: "2 Days", express: true },
};

function resolvePincode(code: string): DeliveryEstimate | null {
  const clean = code.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) return null;
  const prefix = clean.slice(0, 3);
  const match = PINCODE_DIRECTORY[prefix];
  if (match) {
    return {
      pincode: clean,
      city: match.city,
      eta: match.eta,
      express: match.express,
      codAvailable: false,
    };
  }
  return {
    pincode: clean,
    city: "Pan-India Express Zone",
    eta: "3–4 Business Days",
    express: false,
    codAvailable: false,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [selectedClubPlanId, setSelectedClubPlanId] = useState<string | null>(null);
  const [activeCouponCode, setActiveCouponCode] = useState<string | null>(null);
  const [pincode, setPincode] = useState<string>("400001");
  const [deliveryEstimate, setDeliveryEstimate] = useState<DeliveryEstimate | null>(() =>
    resolvePincode("400001")
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPincodeOpen, setIsPincodeOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bratt_cart_v1");
      const savedWishlist = localStorage.getItem("bratt_wishlist_v1");
      const savedClub = localStorage.getItem("bratt_club_v1");
      const savedCoupon = localStorage.getItem("bratt_coupon_v1");
      const savedPin = localStorage.getItem("bratt_pincode_v1");

      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        const synced = parsed
          .map((item) => {
            const latest = PRODUCTS.find((p) => p.id === item.product?.id);
            return latest ? { ...item, product: latest } : null;
          })
          .filter((item): item is CartItem => item !== null);
        setCart(synced);
      }
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedClub) setSelectedClubPlanId(savedClub);
      if (savedCoupon) setActiveCouponCode(savedCoupon);
      if (savedPin) {
        const est = resolvePincode(savedPin);
        if (est) {
          setPincode(savedPin);
          setDeliveryEstimate(est);
        }
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("bratt_cart_v1", JSON.stringify(cart));
      localStorage.setItem("bratt_wishlist_v1", JSON.stringify(wishlist));
      if (selectedClubPlanId) {
        localStorage.setItem("bratt_club_v1", selectedClubPlanId);
      } else {
        localStorage.removeItem("bratt_club_v1");
      }
      if (activeCouponCode) {
        localStorage.setItem("bratt_coupon_v1", activeCouponCode);
      } else {
        localStorage.removeItem("bratt_coupon_v1");
      }
      localStorage.setItem("bratt_pincode_v1", pincode);
    } catch {
      // Ignore storage errors
    }
  }, [cart, wishlist, selectedClubPlanId, activeCouponCode, pincode, hydrated]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const showToast = useCallback(
    (title: string, subtitle?: string, accent: "crimson" | "gold" | "emerald" = "crimson") => {
      const id = Date.now();
      setToast({ id, title, subtitle, accent });
      setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const selectedClubPlan = useMemo(
    () => CLUB_PLANS.find((p) => p.id === selectedClubPlanId) ?? null,
    [selectedClubPlanId]
  );

  const isClubMember = Boolean(selectedClubPlan);

  const addToCart = useCallback(
    (product: Product, size: ProductSize, quantity = 1, openDrawer = true) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.product.id === product.id && item.size === size
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [...prev, { product, size, quantity }];
      });

      if (openDrawer) {
        setIsCartOpen(true);
      } else {
        showToast(
          `Added to Cart`,
          `${product.title} (${size})`,
          "emerald"
        );
      }
    },
    [showToast]
  );

  const addBundleToCart = useCallback(
    (items: { product: Product; size: ProductSize }[]) => {
      setCart((prev) => {
        const next = [...prev];
        for (const entry of items) {
          const idx = next.findIndex(
            (c) => c.product.id === entry.product.id && c.size === entry.size
          );
          if (idx > -1) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({ product: entry.product, size: entry.size, quantity: 1 });
          }
        }
        return next;
      });
      showToast(
        items.length >= 5 ? "Buy 3 Get 2 FREE Applied!" : "Buy 2 Get 1 FREE Applied!",
        `${items.length} curated pieces added to your cart`,
        "emerald"
      );
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId: string, size: ProductSize) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.size === size))
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, size: ProductSize, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId, size);
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity }
            : item
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setActiveCouponCode(null);
  }, []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast("Removed from Wishlist", product.title, "crimson");
          return prev.filter((id) => id !== product.id);
        }
        showToast("Saved to Wishlist", product.title, "gold");
        return [...prev, product.id];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const toggleClubPass = useCallback(
    (planId = "club-12m") => {
      setSelectedClubPlanId((prev) => {
        if (prev === planId) {
          showToast("BRATT Club Pass Removed", "Standard pricing restored", "crimson");
          return null;
        }
        const plan = CLUB_PLANS.find((p) => p.id === planId) ?? CLUB_PLANS[0];
        showToast(
          `${plan?.name ?? "BRATT CLUB"} Activated`,
          "Member pricing unlocked across all drops",
          "gold"
        );
        return plan?.id ?? planId;
      });
    },
    [showToast]
  );

  const removeClubPass = useCallback(() => {
    setSelectedClubPlanId(null);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const mrpTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0),
    [cart]
  );

  const regularSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const memberSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.memberPrice * item.quantity, 0),
    [cart]
  );

  const effectiveItemsSubtotal = isClubMember ? memberSubtotal : regularSubtotal;
  const clubMemberSavings = isClubMember ? Math.max(0, regularSubtotal - memberSubtotal) : 0;
  const saleDiscountSavings = Math.max(0, mrpTotal - regularSubtotal);
  const clubPlanFee = selectedClubPlan ? selectedClubPlan.price : 0;

  // Bustino Mix & Match Automatic Bundle Discount (Buy 2 Get 1 Free / Buy 3 Get 2 Free)
  const { bundleDiscount, bundleLabel } = useMemo(() => {
    if (cartCount < 3) return { bundleDiscount: 0, bundleLabel: null };
    const flatUnits: number[] = [];
    cart.forEach((item) => {
      const unit = isClubMember ? item.product.memberPrice : item.product.price;
      for (let i = 0; i < item.quantity; i++) flatUnits.push(unit);
    });
    flatUnits.sort((a, b) => a - b);

    if (cartCount >= 5) {
      return {
        bundleDiscount: (flatUnits[0] ?? 0) + (flatUnits[1] ?? 0),
        bundleLabel: "Buy 3 Get 2 FREE",
      };
    }
    return {
      bundleDiscount: flatUnits[0] ?? 0,
      bundleLabel: "Buy 2 Get 1 FREE",
    };
  }, [cart, cartCount, isClubMember]);

  const afterBundleSubtotal = Math.max(0, effectiveItemsSubtotal - bundleDiscount);

  const activeCoupon = useMemo(() => {
    if (!activeCouponCode) return null;
    const found = COUPONS.find(
      (c) => c.code.toUpperCase() === activeCouponCode.toUpperCase()
    );
    if (!found) return null;
    if (afterBundleSubtotal < found.minOrderValue) return null;
    return found;
  }, [activeCouponCode, afterBundleSubtotal]);

  const couponDiscount = useMemo(() => {
    if (!activeCoupon) return 0;
    if (activeCoupon.discountType === "flat") {
      return Math.min(activeCoupon.discountValue, afterBundleSubtotal);
    }
    const raw = Math.round((afterBundleSubtotal * activeCoupon.discountValue) / 100);
    return activeCoupon.maxDiscount ? Math.min(raw, activeCoupon.maxDiscount) : raw;
  }, [activeCoupon, afterBundleSubtotal]);

  const applyCoupon = useCallback(
    (code: string): { success: boolean; message: string } => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return { success: false, message: "Enter a promo code" };
      const found = COUPONS.find((c) => c.code.toUpperCase() === normalized);
      if (!found) {
        return { success: false, message: `Invalid code "${normalized}"` };
      }
      if (afterBundleSubtotal < found.minOrderValue) {
        const diff = found.minOrderValue - afterBundleSubtotal;
        return {
          success: false,
          message: `Add ₹${diff.toLocaleString("en-IN")} more to unlock ${found.code}`,
        };
      }
      setActiveCouponCode(found.code);
      showToast(`Code ${found.code} Applied`, found.description, "emerald");
      return { success: true, message: `${found.code} applied!` };
    },
    [afterBundleSubtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setActiveCouponCode(null);
  }, []);

  const checkPincode = useCallback(
    (code: string) => {
      const est = resolvePincode(code);
      if (!est) {
        return { success: false, message: "Enter a valid 6-digit Indian pincode" };
      }
      setPincode(est.pincode);
      setDeliveryEstimate(est);
      showToast(
        `Delivering to ${est.city} (${est.pincode})`,
        `Estimated arrival: ${est.eta}`,
        "emerald"
      );
      return { success: true, message: `Delivering to ${est.city} — ${est.eta}` };
    },
    [showToast]
  );

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    if (isClubMember) return 0;
    if (effectiveItemsSubtotal >= SITE_CONFIG.freeShippingThreshold) return 0;
    return SITE_CONFIG.standardShippingFee;
  }, [cart.length, isClubMember, effectiveItemsSubtotal]);

  const grandTotal = Math.max(
    0,
    afterBundleSubtotal - couponDiscount + clubPlanFee + shippingFee
  );

  const totalSavings =
    saleDiscountSavings + clubMemberSavings + bundleDiscount + couponDiscount;

  const amountToFreeShipping = isClubMember
    ? 0
    : Math.max(0, SITE_CONFIG.freeShippingThreshold - effectiveItemsSubtotal);

  const amountToPriorityDispatch = isClubMember
    ? 0
    : Math.max(0, SITE_CONFIG.priorityDispatchThreshold - effectiveItemsSubtotal);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        isClubMember,
        selectedClubPlan,
        activeCoupon,
        pincode,
        deliveryEstimate,
        isCartOpen,
        isSearchOpen,
        isPincodeOpen,
        quickViewProduct,
        toast,
        setIsCartOpen,
        setIsSearchOpen,
        setIsPincodeOpen,
        setQuickViewProduct,
        showToast,
        dismissToast,
        addToCart,
        addBundleToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        toggleClubPass,
        removeClubPass,
        applyCoupon,
        removeCoupon,
        checkPincode,
        cartCount,
        mrpTotal,
        regularSubtotal,
        effectiveItemsSubtotal,
        bundleDiscount,
        bundleLabel,
        clubPlanFee,
        clubMemberSavings,
        saleDiscountSavings,
        couponDiscount,
        shippingFee,
        grandTotal,
        totalSavings,
        amountToFreeShipping,
        amountToPriorityDispatch,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
