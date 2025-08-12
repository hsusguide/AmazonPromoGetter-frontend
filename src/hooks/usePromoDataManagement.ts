// src/hooks/usePromoDataManagement.ts
import { useState, useCallback, useEffect } from 'react';

// TODO: Replace all placeholder types below with actual imports from your central types file (e.g., '@/types')
// For example:
// import type {
//   PromoCode,
//   RawPromoCodeFromPHP,
//   PaginatedPromoCodesResponse,
//   ApiResponsePromocodes,
//   SimpleSortOption, // If mainSortOptions prop type needs it
//   SortableFieldKey, // If needed for props or internal logic beyond string
//   SortDirection
// } from '@/types';

// --- Placeholder/Improved Types (MUST REPLACE with actual imports for type safety) ---
interface PromoCode {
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
  rating_stars: number | null;
  reviews_count: number | null;
  asin_signature: string | null;
  created_at: string;
  // Ensure this matches your actual PromoCode interface from page.tsx or types.ts
}

interface RawPromoCodeFromPHP {
  id: number;
  category?: string | null;
  discount_percent?: string | number | null;
  company?: string | null;
  promo_code?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  title?: string | null;
  image_url?: string | null;
  affiliate_url?: string | null;
  price_original?: string | number | null;
  price_discounted?: string | number | null;
  created_at?: string;
  rating_stars?: number | string | null;
  reviews_count?: number | string | null;
  asin_signature?: string | null;
  // Ensure this matches your actual RawPromoCodeFromPHP interface from page.tsx or types.ts
}

interface PaginatedPromoCodesResponse {
  promoCodes: PromoCode[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  sortBy: string; // Ideally, this would be your actual SortableFieldKey type
  sortOrder: "ASC" | "DESC";
  filters: { category?: string; search?: string; asinSignature?: string }; // Made more specific than 'any'
  // Ensure this matches your actual PaginatedPromoCodesResponse interface from page.tsx or types.ts
}

interface ApiResponsePromocodes {
  data: RawPromoCodeFromPHP[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    itemsPerPage: number;
    sortBy: string; // Ideally, this would be your actual SortableFieldKey type
    sortOrder: "ASC" | "DESC";
    categoryFilter: string | null;
    searchTermApplied: string | null;
    asinSignatureFilter: string | null;
  };
  // Ensure this matches your actual ApiResponsePromocodes interface from page.tsx or types.ts
}

// Replace with your actual SortableFieldKey union type from your types file
type SortableFieldKey = string; 
type SortDirection = "ASC" | "DESC";
// --- End Placeholder/Improved Types ---


interface UsePromoDataManagementProps {
  initialCurrentPage?: number;
  itemsPerPage: number;
  apiBaseUrl: string;
  mainSortOptions: { value: string, label: string }[]; // This could use your SimpleSortOption type
  debouncedSearchTerm: string;
  selectedCategory: string;
  currentSortValue: string;
  asinSignature: string | null;
  hasMounted: boolean;
  isLoadingFilters: boolean;
}

export function usePromoDataManagement({
  initialCurrentPage = 1,
  itemsPerPage,
  apiBaseUrl,
  mainSortOptions,
  debouncedSearchTerm,
  selectedCategory,
  currentSortValue,
  asinSignature,
  hasMounted,
  isLoadingFilters,
}: UsePromoDataManagementProps) {
  const [promoData, setPromoData] = useState<PaginatedPromoCodesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(initialCurrentPage);

  const fetchPromoCodes = useCallback(async (pageToFetch: number) => {
    if (!hasMounted || isLoadingFilters) return;
    setIsLoading(true);
    setError(null);

    if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const params = new URLSearchParams();
    params.append("page", pageToFetch.toString());
    params.append("limit", itemsPerPage.toString());

    if (debouncedSearchTerm) {
      params.append("search_term", debouncedSearchTerm);
    }
    if (selectedCategory) {
      params.append("category", selectedCategory);
    }
    if (asinSignature) {
      params.append("asin_signature", asinSignature);
    }

    if (currentSortValue.startsWith("advanced_multiple:")) {
        try {
            const criteriaString = currentSortValue.substring("advanced_multiple:".length);
            const advancedCriteria = JSON.parse(criteriaString);
            if (Array.isArray(advancedCriteria) && advancedCriteria.length > 0) {
                 params.append("sort_criteria", JSON.stringify(advancedCriteria));
            } else {
                const defaultSortParts = mainSortOptions[0].value.split(":");
                params.append("sort_by", defaultSortParts[0] as SortableFieldKey); // Cast needed if SortableFieldKey is just string
                params.append("sort_order", (defaultSortParts[1] || "DESC") as SortDirection);
            }
        } catch {
            console.error("Error parsing advanced sort criteria from currentSortValue, falling back to default sort.");
            const defaultSortParts = mainSortOptions[0].value.split(":");
            params.append("sort_by", defaultSortParts[0] as SortableFieldKey); // Cast needed
            params.append("sort_order", (defaultSortParts[1] || "DESC") as SortDirection);
        }
    } else {
        const sortParts = currentSortValue.split(":");
        const sortByFieldRaw = sortParts[0];
        const sortOrderByDirection = (sortParts[1]?.toUpperCase() || "DESC") as SortDirection;
        
        if (sortByFieldRaw && sortByFieldRaw !== "advanced") {
            params.append("sort_by", sortByFieldRaw as SortableFieldKey); // Cast needed
            params.append("sort_order", sortOrderByDirection);
        } else {
            const defaultSort = mainSortOptions[0].value.split(":");
            params.append("sort_by", defaultSort[0] as SortableFieldKey); // Cast needed
            params.append("sort_order", (defaultSort[1] || "DESC") as SortDirection);
        }
    }

    const apiUrl = `${apiBaseUrl}/promocodes.php?${params.toString()}`;
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        let errMsg = `API Error: ${response.status} (${response.statusText})`;
        try {
          const errorData = await response.json();
          errMsg = errorData.message || errorData.error || errMsg;
        } catch { /* Ignore error from parsing error response itself */ }
        throw new Error(errMsg);
      }
      const apiResponse: ApiResponsePromocodes = await response.json();
      const transformedPromoCodes: PromoCode[] = apiResponse.data.map(
        (rawPromo: RawPromoCodeFromPHP): PromoCode => {
          let priceNum: number | null = null;
          if (rawPromo.price_original !== null && rawPromo.price_original !== undefined) {
            priceNum = parseFloat(String(rawPromo.price_original));
            if (isNaN(priceNum)) priceNum = null;
          }
          let discountNum: number | null = null;
          if (rawPromo.discount_percent !== null && rawPromo.discount_percent !== undefined) {
            discountNum = parseFloat(String(rawPromo.discount_percent));
            if (isNaN(discountNum)) discountNum = null;
          }
          let priceDiscountedNum: number | null = null;
          if (rawPromo.price_discounted !== undefined && rawPromo.price_discounted !== null) {
            priceDiscountedNum = parseFloat(String(rawPromo.price_discounted));
            if (isNaN(priceDiscountedNum)) priceDiscountedNum = null;
          } else if (priceNum !== null && discountNum !== null && discountNum > 0 && discountNum <= 100) {
            priceDiscountedNum = parseFloat((priceNum * (1 - discountNum / 100)).toFixed(2));
          }
          let ratingStarsNum: number | null = null;
          if (rawPromo.rating_stars !== undefined && rawPromo.rating_stars !== null && String(rawPromo.rating_stars).trim() !== "") {
            const parsed = parseFloat(String(rawPromo.rating_stars));
            if (!isNaN(parsed) && parsed >= 0 && parsed <=5) ratingStarsNum = parsed;
          }
          let reviewsCountNum: number | null = null;
          if (rawPromo.reviews_count !== undefined && rawPromo.reviews_count !== null && String(rawPromo.reviews_count).trim() !== "") {
            const parsed = parseInt(String(rawPromo.reviews_count), 10);
            if (!isNaN(parsed) && parsed >= 0) reviewsCountNum = parsed;
          }
          // Ensure all fields of PromoCode are returned, using null or default for missing optional fields from RawPromoCodeFromPHP
          return {
            id: rawPromo.id,
            promo_url: rawPromo.affiliate_url || "#", // Assuming affiliate_url is primary for promo_url
            category: rawPromo.category || null,
            discount_percent: discountNum,
            company: rawPromo.company || null,
            promo_code: rawPromo.promo_code || null,
            start_date: rawPromo.start_date || null,
            end_date: rawPromo.end_date || null,
            title: rawPromo.title || null,
            image_url: rawPromo.image_url || null,
            affiliate_url: rawPromo.affiliate_url || null,
            price_original: priceNum,
            price_discounted: priceDiscountedNum,
            rating_stars: ratingStarsNum,
            reviews_count: reviewsCountNum,
            asin_signature: rawPromo.asin_signature || null,
            created_at: rawPromo.created_at || new Date().toISOString(), // Provide a fallback for created_at
          };
        }
      );
      setPromoData({
        totalItems: apiResponse.pagination.totalItems,
        totalPages: apiResponse.pagination.totalPages,
        currentPage: apiResponse.pagination.currentPage,
        itemsPerPage: apiResponse.pagination.itemsPerPage,
        sortBy: apiResponse.pagination.sortBy,
        sortOrder: apiResponse.pagination.sortOrder as SortDirection,
        filters: {
          category: apiResponse.pagination.categoryFilter || undefined,
          search: apiResponse.pagination.searchTermApplied || undefined,
          asinSignature: apiResponse.pagination.asinSignatureFilter || undefined,
        },
        promoCodes: transformedPromoCodes,
      });
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("Unknown fetch error.");
      setPromoData(null);
    } finally {
      setIsLoading(false);
    }
  }, [
    hasMounted,
    isLoadingFilters,
    itemsPerPage,
    apiBaseUrl,
    mainSortOptions,
    debouncedSearchTerm,
    selectedCategory,
    currentSortValue,
    asinSignature,
  ]);

  useEffect(() => {
    if (hasMounted && !isLoadingFilters) {
      fetchPromoCodes(currentPage);
    }
  }, [currentPage, fetchPromoCodes, hasMounted, isLoadingFilters]);


  const handleNextPage = () => {
    if (promoData && promoData.currentPage < promoData.totalPages) {
      setCurrentPage((p) => p + 1);
    }
  };

  const handlePreviousPage = () => {
    if (promoData && promoData.currentPage > 1) {
      setCurrentPage((p) => p - 1);
    }
  };

  return {
    promoData,
    isLoading,
    error,
    currentPage,
    setCurrentPage, // Exposing setCurrentPage for external reset (e.g., by filter changes in page.tsx)
    handleNextPage,
    handlePreviousPage,
    fetchPromoCodes // Exposing fetchPromoCodes for "Try Again" button or initial load trigger
  };
}