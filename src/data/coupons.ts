import type { Coupon } from "@/types/store";

export const COUPONS: Coupon[] = [
  {
    code: "BRATT10",
    label: "EXTRA 10% OFF",
    description: "Flat 10% off on orders above ₹599",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 599,
    maxDiscount: 500,
    accentColor: "crimson",
  },
  {
    code: "REBEL200",
    label: "FLAT ₹200 OFF",
    description: "Instant ₹200 off on orders ₹1,499+",
    discountType: "flat",
    discountValue: 200,
    minOrderValue: 1499,
    accentColor: "gold",
  },
  {
    code: "ARMOR450",
    label: "VIP ₹450 OFF",
    description: "Save ₹450 on heavyweight hauls ₹2,999+",
    discountType: "flat",
    discountValue: 450,
    minOrderValue: 2999,
    accentColor: "emerald",
  },
];
