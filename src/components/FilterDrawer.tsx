// src/components/FilterDrawer.tsx
import React from 'react';
import { X } from 'lucide-react';
// Assuming CategoryForUI is defined in your types file or passed/defined here
// For example: import type { CategoryForUI } from '@/types';

interface CategoryForUI { // If not importing from a central types file
  category: string;
  count: number;
}

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  allCategories: CategoryForUI[];
  isLoadingFilters: boolean;
  // Removed onApplyFilters as the primary action is selection and then closing
  // The actual filtering happens when selectedCategory changes in page.tsx
}

const FilterDrawer: React.FC<FilterDrawerProps> = ({
  isOpen,
  onClose,
  selectedCategory,
  setSelectedCategory,
  allCategories,
  isLoadingFilters,
}) => {
  if (!isOpen) {
    return null;
  }

  const totalAllCount = allCategories.reduce((sum, cat) => sum + cat.count, 0);

  return (
    <>
      <div
        className="fixed inset-0 bg-black/[0.3] z-40"
        onClick={onClose} // Close when clicking on the overlay
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        role="button"
        tabIndex={0}
        aria-label="Close filter drawer"
      ></div>
      <div
        className={`fixed top-0 left-0 w-72 sm:w-80 h-full bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Filter By
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              aria-label="Close filter drawer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {isLoadingFilters && allCategories.length === 0 ? (
            <p className="text-gray-600">Loading filters...</p>
          ) : (
            <div className="space-y-6 overflow-y-auto flex-grow">
              <div>
                <label
                  htmlFor="drawer-category"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Category
                </label>
                <select
                  id="drawer-category"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    // Optionally close drawer on selection, or keep it open
                    // onClose(); // Uncomment if you want it to close immediately
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">
                    All ({totalAllCount})
                  </option>
                  {allCategories.map((catObj) => (
                    <option key={catObj.category} value={catObj.category}>
                      {catObj.category} ({catObj.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <button
            onClick={onClose} // This button now primarily closes the drawer
            className="mt-auto w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Done
            {/* Previously "Apply Filters & View", changed to "Done" as filtering applies on select change */}
          </button>
        </div>
      </div>
    </>
  );
};

export default FilterDrawer;