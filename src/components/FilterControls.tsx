// src/components/FilterControls.tsx
import React from 'react';
import { ChevronDown, Filter as FilterIconLucide } from 'lucide-react';
// Assuming SimpleSortOption is defined in your types file or passed/defined here
// For example: import type { SimpleSortOption } from '@/types';

interface SimpleSortOption { // If not importing from a central types file
  value: string;
  label: string;
}

interface FilterControlsProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  toggleFilterDrawer: () => void;
  isLoadingFilters: boolean;
  currentSortValue: string;
  setCurrentSortValue: (value: string) => void;
  mainSortOptions: SimpleSortOption[];
  toggleAdvancedSortDrawer: () => void;
}

const FilterControls: React.FC<FilterControlsProps> = ({
  searchTerm,
  setSearchTerm,
  toggleFilterDrawer,
  isLoadingFilters,
  currentSortValue,
  setCurrentSortValue,
  mainSortOptions,
  toggleAdvancedSortDrawer,
}) => {
  return (
    <div className="mb-8 p-4 sm:p-6 bg-white rounded-lg shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4 items-end">
        <div className="md:col-span-2">
          <input
            type="text"
            id="search"
            placeholder="Search Deals (e.g., laptop, ASIN)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 placeholder:text-gray-500"
          />
        </div>
        <div className="md:col-span-1">
          <button
            id="filter-button"
            onClick={toggleFilterDrawer}
            disabled={isLoadingFilters}
            className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <FilterIconLucide className="w-5 h-5" /> {/* Renamed Filter to FilterIconLucide if that's your import alias */}
            <span className="ml-2">Filter Offers</span>
          </button>
        </div>
        <div className="md:col-span-1 relative">
          <select
            id="mainSort"
            value={
              currentSortValue.startsWith("advanced_multiple:") ||
              currentSortValue === "advanced" ||
              !mainSortOptions.find((opt) => opt.value === currentSortValue)
                ? "advanced"
                : currentSortValue
            }
            onChange={(e) => {
              if (e.target.value === "advanced") {
                toggleAdvancedSortDrawer();
              } else {
                setCurrentSortValue(e.target.value);
              }
            }}
            className="w-full appearance-none px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
            aria-label="Sort By"
          >
            {mainSortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};

export default FilterControls;