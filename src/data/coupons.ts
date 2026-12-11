import type { Coupon } from "@/types/store";

export const COUPONS: Coupon[] = [
  {
    code: "BRATT10",
    label: "EXTRA 10% OFF",
    description: "Instant 10% off on test orders above ₹2",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 2,
    maxDiscount: 1,
    accentColor: "crimson",
  },
  {
    code: "REBEL1",
    label: "FLAT ₹1 OFF",
    description: "Instant ₹1 off on orders ₹3+",
    discountType: "flat",
    discountValue: 1,
    minOrderValue: 3,
    accentColor: "gold",
  },
  {
    code: "ARMOR2",
    label: "VIP ₹2 OFF",
    description: "Save ₹2 on heavyweight hauls ₹5+",
    discountType: "flat",
    discountValue: 2,
    minOrderValue: 5,
    accentColor: "emerald",
  },
];
