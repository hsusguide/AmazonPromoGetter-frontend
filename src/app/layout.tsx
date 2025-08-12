// src/app/layout.tsx
import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css"; // Imports your global styles, including Tailwind CSS

export const metadata: Metadata = {
  title: "Amazon Promo Code Finder: Get Exclusive Deals Before Expiry", // You can customize this
  description: "Find the best Amazon promo codes for huge savings! Shop top deals and grab discounts before they end. Don't miss out—discover great offers now!", // Customize this too
  alternates: {
    canonical: "https://deals.hsusguide.com/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* Google Analytics Scripts */}
      <Script
        strategy="afterInteractive"
        src="https://www.googletagmanager.com/gtag/js?id=G-XJC0C306D1"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-XJC0C306D1');
        `}
      </Script>

      <body className="bg-gray-100 text-gray-900 antialiased">
        {" "}
        {/* Added some basic body styling */}
        {children}
      </body>
    </html>
  );
}
