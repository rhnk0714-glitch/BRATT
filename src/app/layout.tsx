import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { PincodeModal } from "@/components/PincodeModal";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ToastNotification } from "@/components/ToastNotification";

export const metadata: Metadata = {
  title: "BRATT — Own Your Street. | House of Heavyweight Streetwear",
  description:
    "Discover House of BRATT: curated winter jackets, 480 GSM hoodies, oversized tees, tactical cargos, and sneaker silhouettes with Mix & Match Bundle Offers.",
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
          href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@500;700&family=Josefin+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white font-sans text-[#121212] antialiased">
        <StoreProvider>
          <div className="flex min-h-screen flex-col">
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
