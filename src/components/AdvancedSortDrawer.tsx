// src/components/AdvancedSortDrawer.tsx
import React from 'react';
import { X } from 'lucide-react';
// Assuming types are in '@/types' or a similar central location
import type {
  AdvancedSortCriterion,
  SortableFieldKey,
  SortDirection,
  AdvancedSortFieldOption
} from '@/types';

interface AdvancedSortDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  advancedSortLevels: AdvancedSortCriterion[];
  availableSortFields: AdvancedSortFieldOption[];
  onAddSortLevel: () => void;
  onRemoveSortLevel: (id: string) => void;
  // Corrected type for onSortLevelChange's 'change' parameter's 'field' property
  onSortLevelChange: (id: string, change: { field?: SortableFieldKey | ""; order?: SortDirection }) => void;
  onApplySort: () => void;
}

const AdvancedSortDrawer: React.FC<AdvancedSortDrawerProps> = ({
  isOpen,
  onClose,
  advancedSortLevels,
  availableSortFields,
  onAddSortLevel,
  onRemoveSortLevel,
  onSortLevelChange,
  onApplySort,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/[0.3] z-40"
        onClick={onClose}
        aria-hidden="true" // For accessibility, as it's an overlay
      ></div>
      <div
        role="dialog" // For accessibility
        aria-modal="true"
        aria-labelledby="advanced-sort-drawer-title"
        className={`fixed top-0 right-0 w-80 sm:w-96 h-full bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-6 h-full flex flex-col text-gray-900 dark:text-gray-900">
          <div className="flex justify-between items-center mb-6">
            <h2 id="advanced-sort-drawer-title" className="text-xl font-semibold text-gray-800">
              Advanced Sort
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              aria-label="Close advanced sort drawer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-3 flex-grow overflow-y-auto pr-1 mb-3">
            {advancedSortLevels.map((level, index) => {
              const usedFieldsByOtherLevels = new Set(
                advancedSortLevels
                  .filter(l => l.id !== level.id)
                  .map(l => l.field)
                  .filter(Boolean) // Filter out empty string fields that are not yet selected
              );

              const fieldsForThisDropdown = availableSortFields.filter(
                (opt) => !usedFieldsByOtherLevels.has(opt.value) || opt.value === level.field
              );

              return (
                <div key={level.id} className="p-3 border rounded-md bg-gray-50 space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-medium text-gray-700"> 
                      Priority {index + 1}
                    </p>
                    <button
                      onClick={() => onRemoveSortLevel(level.id)}
                      disabled={advancedSortLevels.length <= 1}
                      className="text-red-500 hover:text-red-700 disabled:text-gray-300 disabled:cursor-not-allowed p-1 -mr-1"
                      aria-label={`Remove sort priority ${index + 1}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 items-center">
                    <label htmlFor={`sort-field-${level.id}`} className="sr-only">Sort field for priority {index + 1}</label>
                    <select
                      id={`sort-field-${level.id}`}
                      value={level.field}
                      onChange={(e) =>
                        onSortLevelChange(level.id, {
                          field: e.target.value as SortableFieldKey | "", // Ensure value is correctly typed
                        })
                      }
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Field...</option>
                      {fieldsForThisDropdown.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <label htmlFor={`sort-order-${level.id}`} className="sr-only">Sort order for priority {index + 1}</label>
                    <select
                      id={`sort-order-${level.id}`}
                      value={level.order}
                      onChange={(e) =>
                        onSortLevelChange(level.id, {
                          order: e.target.value as SortDirection,
                        })
                      }
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                      disabled={!level.field} // Disable if no field is selected
                    >
                      <option value="DESC">Descending</option>
                      <option value="ASC">Ascending</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          {advancedSortLevels.length < 5 && (
            <button
              onClick={onAddSortLevel}
              className="w-full mb-4 px-4 py-2 border border-dashed border-gray-400 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              + Add Sort Level (Priority {advancedSortLevels.length + 1})
            </button>
          )}
          
          <div className="mt-auto pt-4 border-t flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={onApplySort}
              disabled={advancedSortLevels.some(level => !level.field)} // Disable if any level has an unselected field
              className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:bg-blue-300"
            >
              Apply Sort
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdvancedSortDrawer;