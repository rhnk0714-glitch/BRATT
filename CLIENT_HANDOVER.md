# BRATT — Client & Developer Handover Guide

Welcome to **BRATT (Drop '26)** — a luxury-dark Indian D2C streetwear storefront built on **Next.js 15 (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS**, and **Razorpay Checkout** (with zero-dependency server verification and automatic Demo Mode fallback).

---

## 1. Where to Update Products, Images, Coupons & Brand Copy

All catalog, pricing, membership, coupon, and editorial content lives inside **`src/data/`** and **`public/images/`** — no database setup is required to launch or update drops.

### A. Product Images (`public/images/*`)
- Drop your high-resolution product photos (`.png`, `.jpg`, or `.webp`, ideally `4:5` portrait ratio such as `1200×1500px`) into `public/images/`.
- Reference them in `src/data/products.ts` using root-relative paths like `"/images/my-new-hoodie-front.png"`.
- Current bundled Drop '26 studio visuals:
  - `/images/bratt-hero-editorial.png`
  - `/images/bratt-hoodie-obsidian.png`
  - `/images/bratt-tee-graphic.png`
  - `/images/bratt-hoodie-ivory.png`
  - `/images/bratt-cargo-tactical.png`
  - `/images/bratt-sneaker-lab.png`
  - `/images/bratt-jacket-armor.png`
  - `/images/bratt-coord-womens.png`

### B. Products & Category Tiles (`src/data/products.ts`)
- **`CATEGORY_TILES`**: Edit titles, subtitles, tags, cover images, and item counts for the 7 storefront categories (`"oversized-tees"`, `"hoodies"`, `"sweatpants-cargos"`, `"sneakers"`, `"jackets"`, `"co-ords"`, `"accessories"`).
- **`PRODUCTS`**: Add, edit, or reorder products. Each product strictly follows the `Product` interface in `src/types/store.ts`:
  - **Pricing**: Update `price` (selling price in ₹), `mrp` (strikethrough MRP), `memberPrice` (unlocked when a shopper joins BRATT Club), and `discountPercent`.
  - **Inventory & Sizes**: Edit `sizes` (`"XS"`–`"XXL"` for apparel, `"UK7"`–`"UK11"` for sneakers, `"ONE SIZE"` for accessories) and mark out-of-stock sizes via `soldOutSizes`.
  - **Cross-Sells & Color Swatches**: Point `pairWithSlugs` and `variantLinks` to valid `slug` values of other items in `PRODUCTS`.
  - **Garment Label Quote & Reviews**: Customize `garmentQuote` (stitched inner-label quote), `highlights`, `careInstructions`, and `reviews`.

### C. Promo Codes & Tiered Discounts (`src/data/coupons.ts`)
- Edit **`COUPONS`** to add or modify cart promo codes:
  - Supports `"percentage"` (with optional `maxDiscount` cap) or `"flat"` rupee discounts.
  - Set `minOrderValue` to control cart unlock thresholds and `accentColor` (`"crimson" | "gold" | "emerald"`).

### D. Hero Banner, Marquee & Manifesto Quotes (`src/data/quotes.ts`)
- **`HERO_CONTENT`**: Update the main landing hero eyebrow, headline, accent headline, subtitle, and manifesto note.
- **`MARQUEE_QUOTES`**: Edit the scrolling ticker tape statements.
- **`BRAND_QUOTES`**: Edit the editorial manifesto cards displayed across the storefront.

### E. Store Thresholds & BRATT Club Membership Plans (`src/data/siteConfig.ts`)
- **`SITE_CONFIG`**: Update brand name, season tag (`"DROP '26"`), free shipping threshold (`₹799`), priority dispatch threshold (`₹1,499`), standard shipping fee (`₹79`), support email, Instagram handle, and trust stats.
- **`CLUB_PLANS`**: Customize the 3-Month (`BRATT REBEL PASS`) and 12-Month (`BRATT IMPERATIVE VIP`) membership tiers, pricing, and perks.

---

## 2. Enabling Live Razorpay Payments (`.env.local`)

Out of the box, if no Razorpay keys are set, the checkout automatically runs in **Instant Demo Mode** so clients and stakeholders can test the full end-to-end order flow without real charges.

To accept real UPI, Cards, NetBanking, and Wallets via **Razorpay**:

1. Log in to your [Razorpay Dashboard](https://dashboard.razorpay.com/) → **Account & Settings → API Keys**.
2. Generate your **Test Mode** (`rzp_test_...`) or **Live Mode** (`rzp_live_...`) Key ID and Key Secret.
3. Create a `.env.local` file in the project root (`c:\D drive\Projects\BRATT\.env.local`) with:

```env
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_your_key_id_here
RAZORPAY_KEY_SECRET=your_private_key_secret_here
```

4. Restart the Next.js server (`npm run dev`).
   - `/api/razorpay/create-order` will automatically switch to `demoMode: false` and create real orders via `https://api.razorpay.com/v1/orders`.
   - `/api/razorpay/verify` will cryptographically verify every payment using `HMAC-SHA256` (`crypto.timingSafeEqual`) before confirming the order.

> **Security Note:** Never commit `.env.local` to Git or expose `RAZORPAY_KEY_SECRET` with a `NEXT_PUBLIC_` prefix.

---

## 3. 1-Click Deployment to Vercel

1. Push this repository to **GitHub**, **GitLab**, or **Bitbucket**.
2. Go to [vercel.com/new](https://vercel.com/new) and **Import** your `BRATT` repository (Vercel auto-detects Next.js 15 — leave Build Command as `next build` and Output Directory as default).
3. Expand **Environment Variables** before clicking Deploy (or add them later under **Project Settings → Environment Variables**):
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` → your Razorpay Key ID *(leave blank if you want Vercel preview builds to run in Demo Checkout Mode)*
   - `RAZORPAY_KEY_SECRET` → your Razorpay Key Secret
4. Click **Deploy**. Within ~60 seconds your live storefront URL will be active.
5. *(Optional)* Go to **Project Settings → Domains** in Vercel to attach your custom domain (e.g., `bratt.in` or `www.bratt.in`) with automatic SSL.
