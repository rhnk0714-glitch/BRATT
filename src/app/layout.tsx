import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { PincodeModal } from "@/components/PincodeModal";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ToastNotification } from "@/components/ToastNotification";

export const metadata: Metadata = {
  title: "BRATT | Heavyweight Indian Rebel Streetwear — Built Heavy. Worn Loud.",
  description:
    "Discover BRATT Drop '26: 480 GSM heavyweight armor hoodies, 260 GSM Supima oversized tees, tactical cargos, and Sneaker Lab releases. Free Pan-India Express Shipping.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-obsidian font-sans text-cream antialiased">
        <StoreProvider>
          <div className="flex min-h-screen flex-col">
            <AnnouncementBar />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>

          {/* Interactive Global Overlays */}
          <CartDrawer />
          <SearchModal />
          <PincodeModal />
          <QuickViewModal />
          <ToastNotification />
        </StoreProvider>
      </body>
    </html>
  );
}
