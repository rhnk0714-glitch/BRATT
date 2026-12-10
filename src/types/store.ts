export type ProductCategory =
  | "oversized-tees"
  | "hoodies"
  | "sweatpants-cargos"
  | "sneakers"
  | "jackets"
  | "co-ords"
  | "accessories";

export type GenderSegment = "men" | "women" | "unisex" | "sneakers";

export type ProductFit =
  | "OVERSIZED FIT"
  | "BOX FIT"
  | "RELAXED FIT"
  | "HEAVY ARMOR FIT"
  | "CHUNK LAB FIT"
  | "CO-ORD SET"
  | "STREET UTILITY";

export type ProductSize =
  | "XS"
  | "S"
  | "M"
  | "L"
  | "XL"
  | "XXL"
  | "UK7"
  | "UK8"
  | "UK9"
  | "UK10"
  | "UK11"
  | "ONE SIZE";

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  verifiedSize: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
}

export interface ProductVariantLink {
  label: string;
  colorHex: string;
  slug: string;
  image: string;
  soldOut?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  gender: GenderSegment;
  fitTag: ProductFit;
  dropBadge?: "FEATURED DROP" | "BEST SELLER" | "LIMITED DROP" | "NEW IN" | "TRENDING";
  fabricBadge: string;
  gsm?: number;
  price: number;
  mrp: number;
  memberPrice: number;
  discountPercent: number;
  colorName: string;
  colorHex: string;
  sizes: ProductSize[];
  soldOutSizes?: ProductSize[];
  images: string[];
  rating: number;
  reviewCount: number;
  garmentQuote: string;
  description: string;
  highlights: string[];
  careInstructions: string[];
  pairWithSlugs?: string[];
  variantLinks?: ProductVariantLink[];
  reviews: ProductReview[];
  isFeatured?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
}

export interface Coupon {
  code: string;
  label: string;
  description: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  accentColor: "crimson" | "gold" | "emerald";
}

export interface BrandQuote {
  id: string;
  quote: string;
  subtext: string;
  tag: string;
}

export interface CategoryTile {
  id: ProductCategory;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  itemCount: number;
}

export interface CartItem {
  product: Product;
  size: ProductSize;
  quantity: number;
}

export interface ClubPlan {
  id: string;
  name: string;
  duration: string;
  price: number;
  mrp: number;
  savePercent: number;
  badge?: string;
  perks: string[];
}
