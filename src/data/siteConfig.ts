import type { ClubPlan } from "@/types/store";

export const SITE_CONFIG = {
  name: "BRATT",
  seasonTag: "DROP '26",
  tagline: "BUILT HEAVY. WORN LOUD. ZERO APOLOGIES.",
  freeShippingThreshold: 799,
  priorityDispatchThreshold: 1499,
  standardShippingFee: 79,
  supportEmail: "concierge@bratt.in",
  instagramHandle: "@bratt.archive",
  stats: {
    happyRebels: "1.2M+",
    avgRating: "4.8★",
    heavyweightGsm: "480 GSM",
    citiesServed: "19,000+ Pincodes",
  },
};

export const CLUB_PLANS: ClubPlan[] = [
  {
    id: "club-3m",
    name: "BRATT REBEL PASS",
    duration: "3 Months",
    price: 149,
    mrp: 299,
    savePercent: 50,
    perks: [
      "Extra up to 18% Member Pricing on all drops",
      "Free Express Delivery on every order",
      "24-Hour Early Access to Limited Drops",
      "Priority Size Restock Alerts",
    ],
  },
  {
    id: "club-12m",
    name: "BRATT IMPERATIVE VIP",
    duration: "12 Months",
    price: 199,
    mrp: 799,
    savePercent: 75,
    badge: "MOST POPULAR",
    perks: [
      "All Rebel Pass benefits for 365 days",
      "Instant Member Price unlocked right inside Cart",
      "Free Priority Dispatch on ₹0 minimum order",
      "Exclusive Birthday ₹300 Drop Credit",
      "Limited Vault Merch Access",
    ],
  },
];
