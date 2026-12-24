import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope, Cormorant_Garamond, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import QuickViewModal from "@/components/overlays/QuickViewModal";
import SearchPalette from "@/components/overlays/SearchPalette";
import CustomCursor from "@/components/ui/CustomCursor";



const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RovaWare Motion — Discover the World of Motion",
    template: "%s | RovaWare Motion",
  },
  description:
    "Explore exceptional websites, interactive experiences, 3D worlds and creative digital inspiration by RovaWare Technologies. Curated concept gallery and live interactive motion lab.",
  keywords: ["RovaWare Motion", "website inspiration", "motion design", "3D websites", "WebGL", "RovaWare Technologies"],
  metadataBase: new URL("https://rovaware.com/"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "RovaWare Motion — Discover the World of Motion",
    description: "Curated website concepts, live motion demos and 3D experiences by RovaWare Technologies.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${cormorantGaramond.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#f6f7f9] text-[#0d0f14] antialiased">
        <AppProviders>
          <SiteHeader />
          <main id="main-content" className="min-h-[75vh]">{children}</main>
          <SiteFooter />
          <QuickViewModal />
          <SearchPalette />
          <CustomCursor />
        </AppProviders>
      </body>
    </html>
  );
}
