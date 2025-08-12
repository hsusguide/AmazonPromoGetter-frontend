// src/components/HomePageClient.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { X, ArrowDown, ArrowUp } from "lucide-react";

import ProductCardV2 from "@/components/ProductCardV2";
import FilterControls from "@/components/FilterControls";
import FilterDrawer from "@/components/FilterDrawer";
import AdvancedSortDrawer from "@/components/AdvancedSortDrawer";

import { formatLastUpdated } from "@/utils/dateUtils";
import { usePromoDataManagement } from "@/hooks/usePromoDataManagement";

import type {
  CategoryForUI,
  ApiResponseCategories,
  ApiResponseLastUpdated,
  SortableFieldKey,
  SortDirection,
  SimpleSortOption,
  AdvancedSortFieldOption,
  AdvancedSortCriterion,
} from "@/types";

const ITEMS_PER_PAGE = 20;
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8888/api";

const availableSortFields: AdvancedSortFieldOption[] = [
  { value: "start_date", label: "Start Date" },
  { value: "end_date", label: "End Date" },
  { value: "discount_percent", label: "Discount %" },
  { value: "price_original", label: "Price (Original)" },
  { value: "price_discounted", label: "Price (Discounted)" },
  { value: "rating_stars", label: "Rating" },
  { value: "reviews_count", label: "Number of Reviews" },
  { value: "title", label: "Title" },
  { value: "BSR", label: "Best Sellers Rank" },
];

const mainSortOptions: SimpleSortOption[] = [
  { value: "start_date:DESC", label: "Newest" },
  { value: "end_date:ASC", label: "Expiring soon" },
  { value: "BSR:ASC", label: "Most Popular" },
  { value: "discount_percent:DESC", label: "Highest Discount" },
  { value: "price_discounted:ASC", label: "Lowest Price" },
  { value: "rating_stars:DESC", label: "Highest Rating" },
  { value: "advanced", label: "Advanced Sort..." },
];

function InnerClient({
  asinSignatureFromUrl,
}: {
  asinSignatureFromUrl: string | null;
}) {
  const [hasMounted, setHasMounted] = useState(false);
  const [imageErrorIds, setImageErrorIds] = useState<Set<number>>(new Set());

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [currentSortValue, setCurrentSortValue] = useState<string>(
    mainSortOptions[0].value
  );

  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isAdvancedSortDrawerOpen, setIsAdvancedSortDrawerOpen] =
    useState(false);

  const [advancedSortLevels, setAdvancedSortLevels] = useState<
    AdvancedSortCriterion[]
  >([{ id: Date.now().toString(), field: "start_date", order: "DESC" }]);

  const [allCategories, setAllCategories] = useState<CategoryForUI[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(true);
  const [lastUpdatedTimestamp, setLastUpdatedTimestamp] = useState<
    string | null
  >(null);
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  const {
    promoData,
    isLoading,
    error,
    currentPage,
    setCurrentPage,
    handleNextPage: hookHandleNextPage,
    handlePreviousPage: hookHandlePreviousPage,
    fetchPromoCodes,
  } = usePromoDataManagement({
    itemsPerPage: ITEMS_PER_PAGE,
    apiBaseUrl: API_BASE_URL,
    mainSortOptions,
    debouncedSearchTerm,
    selectedCategory,
    currentSortValue,
    asinSignature: asinSignatureFromUrl,
    hasMounted,
    isLoadingFilters,
  });

  useEffect(() => {
    if (!hasMounted) return;
    const handler = setTimeout(() => setDebouncedSearchTerm(searchTerm), 500);
    return () => clearTimeout(handler);
  }, [searchTerm, hasMounted]);

  useEffect(() => {
    if (!hasMounted) return;
    const fetchInitialFilterData = async () => {
      setIsLoadingFilters(true);
      try {
        const [catRes, luRes] = await Promise.all([
          fetch(`${API_BASE_URL}/categories.php`),
          fetch(`${API_BASE_URL}/last_updated.php`),
        ]);
        if (catRes.ok) {
          const categoryApiResponse: ApiResponseCategories =
            await catRes.json();
          setAllCategories(
            categoryApiResponse.categories.map((c) => ({
              category: c.category,
              count: c.product_count,
            }))
          );
        } else {
          setAllCategories([]);
        }
        if (luRes.ok) {
          const lastUpdatedApiResponse: ApiResponseLastUpdated =
            await luRes.json();
          setLastUpdatedTimestamp(lastUpdatedApiResponse.last_updated);
        } else {
          setLastUpdatedTimestamp(null);
        }
      } catch {
        setAllCategories([]);
        setLastUpdatedTimestamp(null);
      } finally {
        setIsLoadingFilters(false);
      }
    };
    fetchInitialFilterData();
  }, [hasMounted]);

  useEffect(() => {
    if (hasMounted) {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else if (fetchPromoCodes) {
        fetchPromoCodes(1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedSearchTerm,
    selectedCategory,
    currentSortValue,
    asinSignatureFromUrl,
    hasMounted,
  ]);

  useEffect(() => {
    setHasMounted(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleImageError = (promoId: number) =>
    setImageErrorIds((prev) => new Set(prev).add(promoId));
  const toggleFilterDrawer = () => setIsFilterDrawerOpen(!isFilterDrawerOpen);
  const toggleAdvancedSortDrawer = () => {
    if (!isAdvancedSortDrawerOpen && advancedSortLevels.length === 0) {
      setAdvancedSortLevels([
        { id: Date.now().toString(), field: "start_date", order: "DESC" },
      ]);
    }
    setIsAdvancedSortDrawerOpen(!isAdvancedSortDrawerOpen);
  };

  const handleAddSortLevel = () => {
    setAdvancedSortLevels((prevLevels) => {
      if (prevLevels.length >= 5) return prevLevels;
      const usedFields = new Set(
        prevLevels.map((l) => l.field).filter(Boolean)
      );
      let dField: SortableFieldKey | "" = "start_date";
      const dOrder: SortDirection = "DESC";
      const firstAvail = availableSortFields.find(
        (opt) => !usedFields.has(opt.value)
      );
      if (!usedFields.has("start_date")) dField = "start_date";
      else if (firstAvail) dField = firstAvail.value;
      else dField = availableSortFields[0].value;
      return [
        ...prevLevels,
        {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          field: dField,
          order: dOrder,
        },
      ];
    });
  };

  const handleRemoveSortLevel = (id: string) =>
    setAdvancedSortLevels((prev) =>
      prev.length <= 1 ? prev : prev.filter((l) => l.id !== id)
    );

  const handleAdvancedSortLevelChange = (
    id: string,
    change: { field?: SortableFieldKey | ""; order?: SortDirection }
  ) =>
    setAdvancedSortLevels((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...change } : l))
    );

  const handleApplyAdvancedSort = () => {
    const validLevels = advancedSortLevels.filter((level) => level.field);
    if (validLevels.length > 0) {
      const criteriaForApi = validLevels.map((level) => ({
        field: level.field,
        order: level.order,
      }));
      setCurrentSortValue(
        `advanced_multiple:${JSON.stringify(criteriaForApi)}`
      );
    } else {
      setCurrentSortValue(mainSortOptions[0].value);
    }
    if (typeof window !== "undefined") window.scrollTo(0, 0);
    setIsAdvancedSortDrawerOpen(false);
  };

  const getSortLabelForInfoBar = (): string => {
    if (currentSortValue.startsWith("advanced_multiple:")) {
      try {
        const criteria = JSON.parse(
          currentSortValue.substring("advanced_multiple:".length)
        );
        if (Array.isArray(criteria) && criteria.length > 0) {
          return criteria
            .map(
              (c: AdvancedSortCriterion) =>
                `${
                  availableSortFields.find((f) => f.value === c.field)?.label ||
                  c.field
                } (${c.order === "ASC" ? "Asc" : "Desc"})`
            )
            .join("; then by ");
        }
      } catch {}
      return "Advanced Sort";
    }
    if (promoData && promoData.sortBy) {
      const mainOption = mainSortOptions.find(
        (opt) =>
          opt.value === `${promoData.sortBy}:${promoData.sortOrder}` &&
          opt.value !== "advanced"
      );
      if (mainOption) return mainOption.label;
      const fieldDefinition = availableSortFields.find(
        (f) => f.value === promoData.sortBy
      );
      const fieldLabel = fieldDefinition
        ? fieldDefinition.label
        : promoData.sortBy
            .replace(/_/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase());
      const orderLabel =
        promoData.sortOrder?.toUpperCase() === "DESC" ? " (Desc)" : " (Asc)";
      return `${fieldLabel}${orderLabel}`;
    }
    const initialSimpleSort = mainSortOptions.find(
      (opt) => opt.value === currentSortValue
    );
    return initialSimpleSort && initialSimpleSort.value !== "advanced"
      ? initialSimpleSort.label
      : "N/A";
  };

  const handleRemoveInfoBarFilter = (key: string) => {
    if (key === "category") setSelectedCategory("");
    else if (key === "search") setSearchTerm("");
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const handleClearAllInfoBarFilters = () => {
    setSelectedCategory("");
    setSearchTerm("");
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const handleNextPage = () => {
    hookHandleNextPage();
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const handlePreviousPage = () => {
    hookHandlePreviousPage();
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  const activeInfoBarFilters: { key: string; label: string; value: string }[] =
    [];
  if (promoData?.filters?.search)
    activeInfoBarFilters.push({
      key: "search",
      label: "Search",
      value: promoData.filters.search,
    });
  if (promoData?.filters?.category)
    activeInfoBarFilters.push({
      key: "category",
      label: "Category",
      value: promoData.filters.category,
    });
  if (promoData?.filters?.asinSignature)
    activeInfoBarFilters.push({
      key: "asin_signature",
      label: "ASIN",
      value: promoData.filters.asinSignature,
    });

  if (!hasMounted)
    return (
      <div className="text-center">
        <p>Initializing...</p>
      </div>
    );

  return (
    <>
      {hasMounted && (
        <p className="text-xs text-gray-500 mt-[-12px] mb-6 text-center">
          Last Updated: {formatLastUpdated(lastUpdatedTimestamp)}
        </p>
      )}

      <FilterControls
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        toggleFilterDrawer={toggleFilterDrawer}
        isLoadingFilters={isLoadingFilters}
        currentSortValue={currentSortValue}
        setCurrentSortValue={setCurrentSortValue}
        mainSortOptions={mainSortOptions}
        toggleAdvancedSortDrawer={toggleAdvancedSortDrawer}
      />

      {hasMounted &&
        promoData &&
        !isLoading &&
        promoData.promoCodes.length > 0 && (
          <div className="bg-white p-4 rounded-lg shadow mb-6 text-sm text-gray-700">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-2 pb-2 border-b border-gray-200 gap-2">
              <p>
                Showing{" "}
                <strong>
                  {promoData.itemsPerPage * (promoData.currentPage - 1) +
                    (promoData.promoCodes.length > 0 ? 1 : 0)}
                  -
                  {Math.min(
                    promoData.itemsPerPage * promoData.currentPage,
                    promoData.totalItems
                  )}
                </strong>{" "}
                of <strong>{promoData.totalItems}</strong> Promos
              </p>
              <p>
                Page <strong>{promoData.currentPage}</strong> of{" "}
                <strong>{promoData.totalPages}</strong>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2">
              <div className="flex items-center">
                <span className="mr-1">Sorted by:</span>
                <span className="font-semibold text-blue-600">
                  {getSortLabelForInfoBar()}
                </span>
                {promoData.sortOrder === "DESC" &&
                !currentSortValue.startsWith("advanced_multiple:") ? (
                  <ArrowDown className="w-4 h-4 ml-1 text-blue-600" />
                ) : promoData.sortOrder === "ASC" &&
                  !currentSortValue.startsWith("advanced_multiple:") ? (
                  <ArrowUp className="w-4 h-4 ml-1 text-blue-600" />
                ) : null}
              </div>
              {activeInfoBarFilters.length > 0 && (
                <div className="flex items-center flex-wrap gap-2 mt-2 sm:mt-0">
                  <span className="mr-1">Active Filters:</span>
                  {activeInfoBarFilters.map((filter) => (
                    <span
                      key={filter.key}
                      className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs flex items-center"
                    >
                      {filter.label}: {filter.value}
                      <button
                        onClick={() => handleRemoveInfoBarFilter(filter.key)}
                        className="ml-1.5 text-blue-500 hover:text-blue-700"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                  <button
                    onClick={handleClearAllInfoBarFilters}
                    className="text-blue-500 hover:text-blue-700 hover:underline text-xs ml-2"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={toggleFilterDrawer}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        allCategories={allCategories}
        isLoadingFilters={isLoadingFilters}
      />

      <AdvancedSortDrawer
        isOpen={isAdvancedSortDrawerOpen}
        onClose={toggleAdvancedSortDrawer}
        advancedSortLevels={advancedSortLevels}
        availableSortFields={availableSortFields}
        onAddSortLevel={handleAddSortLevel}
        onRemoveSortLevel={handleRemoveSortLevel}
        onSortLevelChange={handleAdvancedSortLevelChange}
        onApplySort={handleApplyAdvancedSort}
      />

      {hasMounted &&
        error &&
        !isLoading &&
        (!promoData || promoData.promoCodes.length === 0) && (
          <div className="text-center py-10">
            <p className="text-xl text-red-500">
              Error loading promotions: {error}
            </p>
            <button
              onClick={() => fetchPromoCodes && fetchPromoCodes(currentPage)}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Try Again
            </button>
          </div>
        )}

      {hasMounted &&
        isLoading &&
        (!promoData || promoData.promoCodes.length === 0) &&
        !error && (
          <div className="text-center py-10">
            <p className="text-xl text-blue-600">Loading promo codes...</p>
          </div>
        )}

      {hasMounted &&
        !isLoading &&
        promoData &&
        promoData.promoCodes.length === 0 &&
        !error && (
          <div className="text-center py-10">
            <p className="text-xl text-gray-500">
              No promo codes match your current filters/search.
            </p>
          </div>
        )}

      {hasMounted && promoData && promoData.promoCodes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {promoData.promoCodes.map((promo, index) => (
            <ProductCardV2
              key={promo.id}
              promo={promo}
              onImageError={handleImageError}
              imageErrorIds={imageErrorIds}
              isPriorityImage={index < 4}
            />
          ))}
        </div>
      )}

      {hasMounted && promoData && promoData.totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center space-x-2 sm:space-x-4">
          <button
            onClick={handlePreviousPage}
            disabled={promoData.currentPage === 1 || isLoading}
            className="px-3 py-2 sm:px-4 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
          >
            Previous
          </button>
          <span className="text-gray-700 text-sm">
            Page {promoData.currentPage} of {promoData.totalPages}
          </span>
          <button
            onClick={handleNextPage}
            disabled={
              promoData.currentPage === promoData.totalPages || isLoading
            }
            className="px-3 py-2 sm:px-4 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
          >
            Next
          </button>
        </div>
      )}

      <footer className="mt-12 text-center text-sm text-gray-500">
        {hasMounted && (
          <p>
            &copy; {currentYear} Amazon Promo Finder. All rights reserved. As an
            Amazon Associate, we earn from qualifying purchases. Content,
            offers, prices, and availability are subject to change.
          </p>
        )}
      </footer>
    </>
  );
}

export default function HomePageClient() {
  const searchParams = useSearchParams();
  const asinSignature = searchParams.get("asin_signature");
  return <InnerClient asinSignatureFromUrl={asinSignature} />;
}
