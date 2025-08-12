// src/types.ts

// For individual promotion data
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
  rating_stars: number | null;
  reviews_count: number | null;
  asin_signature: string | null;
  created_at: string;
  // If BSR is a property you expect on promo code objects in the frontend,
  // you might add it here, e.g.:
  // BSR?: number | null;
}

// For raw data coming from your PHP API
export interface RawPromoCodeFromPHP {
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
  // If your PHP API will return the BSR field, add it here:
  // BSR?: number | string | null;
}

// For category display in the UI
export interface CategoryForUI {
  category: string;
  count: number;
}

// For raw category data from your PHP API
export interface CategoryFromPHPAPI {
  category: string;
  product_count: number;
}

// For active filters state
export interface AppliedFilters {
  category?: string;
  search?: string;
}

// For the overall structure of paginated promo code responses (used by promoData state)
export interface PaginatedPromoCodesResponse {
  promoCodes: PromoCode[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  sortBy: string; // Or your specific SortableFieldKey type
  sortOrder: SortDirection; // Use your SortDirection type
  filters: AppliedFilters;
}

// For the structure of the entire API response from promocodes.php
export interface ApiResponsePromocodes {
  data: RawPromoCodeFromPHP[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    itemsPerPage: number;
    sortBy: string; // Or your specific SortableFieldKey type
    sortOrder: SortDirection; // Use your SortDirection type
    categoryFilter: string | null;
    searchTermApplied: string | null;
  };
}

// For the structure of the API response from categories.php
export interface ApiResponseCategories {
  categories: CategoryFromPHPAPI[];
  totalAllCount: number;
}

// For the structure of the API response from last_updated.php
export interface ApiResponseLastUpdated {
  last_updated: string | null;
}

// For sortable field keys
// MODIFIED_LINE: Added 'BSR' to the SortableFieldKey type
export type SortableFieldKey =
  | "start_date"
  | "end_date"
  | "discount_percent"
  | "title"
  | "price_original"
  | "price_discounted"
  | "created_at"
  | "rating_stars"
  | "reviews_count"
  | "BSR"; // Added BSR for sorting

// For sort direction
export type SortDirection = "ASC" | "DESC";

// For simple sort options in the main dropdown
export interface SimpleSortOption {
  value: string;
  label: string;
}

// For advanced sort field options
export interface AdvancedSortFieldOption {
  value: SortableFieldKey; // This will now include 'BSR'
  label: string;
}

// For a single criterion in the advanced sort levels
export interface AdvancedSortCriterion {
  id: string;
  field: SortableFieldKey | ""; // This will now include 'BSR'
  order: SortDirection;
}