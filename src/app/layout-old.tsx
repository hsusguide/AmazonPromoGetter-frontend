// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css"; // Imports your global styles, including Tailwind CSS

export const metadata: Metadata = {
  title: "Amazon Promo Codes Finder", // You can customize this
  description: "Discover the latest Amazon promo codes and save big!", // Customize this too
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900 antialiased"> {/* Added some basic body styling */}
        {children}
      </body>
    </html>
  );
}