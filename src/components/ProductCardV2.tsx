// src/components/ProductCardV2.tsx
"use client";

import React from "react";
import Image from "next/image";
import {
  formatDateMMDDYYYY,
  formatDateTimeMMDDYYYYHHMM,
} from "@/utils/dateUtils"; // Assuming utils is at src/utils

// Re-define or import PromoCode interface if not globally available
export interface PromoCode {
  id: number;
  promo_url: string;
  category: string | null;
  discount_percent: number | null;
  company: string | null;
  promo_code: string | null;
  start_date: string | null;
  end_date: string | null;
  title: string | null;
  image_url: string | null;
  affiliate_url: string | null;
  price_original: number | null;
  price_discounted: number | null;
  // rating_stars and reviews_count are removed for V2
  asin_signature: string | null;
  created_at: string;
}

interface ProductCardProps {
  promo: PromoCode;
  onImageError: (id: number) => void;
  imageErrorIds: Set<number>; // Pass this down if ProductCard needs to check it directly
  isPriorityImage: boolean; // For priority prop on Next/Image
}

const ProductCardV2: React.FC<ProductCardProps> = ({
  promo,
  onImageError,
  imageErrorIds,
  isPriorityImage,
}) => {
  const originalPrice = promo.price_original;
  const discountPercent = promo.discount_percent;
  const calculatedPriceDiscounted = promo.price_discounted;
  const showPriceInfo =
    typeof originalPrice === "number" &&
    typeof calculatedPriceDiscounted === "number";
  const linkUrl = promo.affiliate_url || promo.promo_url || "#";

  const canDisplayImage =
    typeof promo.image_url === "string" &&
    promo.image_url !== "" &&
    !imageErrorIds.has(promo.id);

  return (
    <div className="bg-white p-4 sm:p-5 rounded-lg shadow-lg border border-gray-200 flex flex-col justify-between hover:shadow-xl transition-shadow duration-200">
      <div className="flex-grow">
        <a
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block mb-3 group cursor-pointer relative aspect-square"
        >
          {canDisplayImage ? (
            <Image
              src={promo.image_url!}
              alt={promo.title || "Promo image"}
              title={promo.title || "Promo image"}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 23vw"
              className="object-contain rounded border border-gray-100 group-hover:scale-105 transition-transform duration-200 ease-in-out"
              onError={() => onImageError(promo.id)}
              priority={isPriorityImage}
              unoptimized={true}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 rounded border border-gray-200 group-hover:scale-105 transition-transform duration-200 ease-in-out">
              Image unavailable
            </div>
          )}
        </a>

        {typeof discountPercent === "number" && discountPercent > 0 && (
          <div className="my-2 text-center">
            <span className="bg-red-600 text-white text-lg font-bold px-4 py-1.5 rounded-md shadow-md">
              {Math.round(discountPercent)}% OFF
            </span>
          </div>
        )}

        <h2
          className="text-sm font-semibold text-gray-800 mb-1.5 line-clamp-2 hover:text-blue-600 text-center"
          title={promo.title || "N/A"}
          style={{ minHeight: "2.5em" }}
        >
          <a href={linkUrl} target="_blank" rel="noopener noreferrer">
            {promo.title || "N/A"}
          </a>
        </h2>

        {showPriceInfo && (
          <div className="mb-2 flex items-baseline flex-wrap gap-x-1.5 justify-center text-center">
            <p className="text-xl font-bold text-gray-900">
              ${calculatedPriceDiscounted!.toFixed(2)}*{" "}
            </p>
            {originalPrice !== calculatedPriceDiscounted && (
              <p className="text-sm text-gray-500 line-through">
                ${originalPrice!.toFixed(2)}
              </p>
            )}
          </div>
        )}

        <p className="text-xs text-gray-500 mb-1 text-center">
          Discount code auto-applies at checkout.
        </p>
        {promo.end_date && (
          <p className="text-xs text-red-500 text-center">
            Ends: {formatDateTimeMMDDYYYYHHMM(promo.end_date)}
          </p>
        )}
      </div>

      <div className="mt-3">
        <a
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-3 rounded-md text-sm transition-colors duration-150"
        >
          Shop at Amazon
        </a>
      </div>

      {promo.start_date && (
        <p className="text-xs text-gray-500 text-center mt-3">
          * Amazon Price As of {formatDateMMDDYYYY(promo.start_date)}
        </p>
      )}
    </div>
  );
};

export default ProductCardV2;
