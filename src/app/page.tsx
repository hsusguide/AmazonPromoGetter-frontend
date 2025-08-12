// src/app/page.tsx  (SERVER COMPONENT — no "use client")
import { Suspense } from 'react';
import HomePageClient from "@/components/HomePageClient";

export default function Page() {
  return (
    <main className="container mx-auto p-4 sm:p-6 lg:p-8 font-inter">
      <header className="mb-8 text-center">
        <a href="https://deals.hsusguide.com" className="text-4xl font-bold text-blue-600 no-underline hover:underline">
          <h1>Amazon Promo Code Finder - Exclusive Deals &amp; Discounts</h1>
        </a>
        <p className="text-lg text-gray-700 mt-2">
          Your one‑stop shop for the best deals!
        </p>
      </header>

      {/* Client-only interactive UI */}
      <Suspense fallback={<div>Loading...</div>}>
        <HomePageClient />
      </Suspense>
    </main>
  );
}
