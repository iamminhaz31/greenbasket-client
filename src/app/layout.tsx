import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/context/CartContext";
import InitialLoader from "@/components/ui/InitialLoader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GreenBasket | Smart Grocery Marketplace",
    template: "%s | GreenBasket",
  },
  description:
    "Order fresh groceries online from local stores and get them delivered to your door.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {/* Without JavaScript the loading screen would never close, so it is hidden */}
        <noscript>
          <style>{"#gb-splash{display:none!important}"}</style>
        </noscript>
        <InitialLoader />
        <CartProvider>{children}</CartProvider>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      </body>
    </html>
  );
}