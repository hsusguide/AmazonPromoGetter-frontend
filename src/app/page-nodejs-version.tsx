// src/app/page.tsx
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
// Ensure you have lucide-react installed: npm install lucide-react
// Removed 'Search' as it's not used in the current JSX. 'ChevronDown' is used.
import { ChevronDown, Filter as FilterIconLucide, X, ArrowDown, ArrowUp } from 'lucide-react';

// --- TypeScript Interfaces ---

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
}

interface RawPromoCode {
  id: number;
  promo_url: string;
  category: string | null;
  discount_percent: string | number | null;
  company: string | null;
  promo_code: string | null;
  start_date: string | null;
  end_date: string | null;
  title: string | null;
  image_url: string | null;
  affiliate_url: string | null;
  price_original: string | number | null;
  price_discounted?: string | number | null;
  rating_stars: number | null;
  reviews_count: number | null;
  asin_signature: string | null;
  created_at: string;
}

interface CategoryWithCount {
  category: string;
  count: number;
}

interface AppliedFilters {
  category?: string;
  company?: string;
  search?: string;
}

interface PaginatedPromoCodesResponse {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  itemsPerPage: number;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
  filters: AppliedFilters;
  promoCodes: PromoCode[];
}

interface LastUpdatedResponse {
  lastUpdatedAt: string | null;
}

type SortableFieldKey =
  | 'start_date'
  | 'end_date'
  | 'discount_percent'
  | 'title'
  | 'price_original'
  | 'rating_stars'
  | 'reviews_count';

type SortDirection = 'ASC' | 'DESC';

interface SimpleSortOption {
  value: string;
  label: string;
}

interface AdvancedSortFieldOption {
    value: SortableFieldKey;
    label: string;
}

interface AdvancedSortCriterion {
  id: string;
  field: SortableFieldKey | '';
  order: SortDirection;
}

const availableSortFields: AdvancedSortFieldOption[] = [
  { value: 'start_date', label: 'Start Date' },
  { value: 'end_date', label: 'End Date' },
  { value: 'discount_percent', label: 'Discount %' },
  { value: 'price_original', label: 'Price' },
  { value: 'rating_stars', label: 'Rating' },
  { value: 'reviews_count', label: 'Review Count'},
  { value: 'title', label: 'Title' },
];

const mainSortOptions: SimpleSortOption[] = [
  { value: 'start_date:DESC', label: 'Start Date (Newest)' },
  { value: 'end_date:ASC',  label: 'Expiring soon' },
  { value: 'discount_percent:DESC', label: 'Discount % (Highest)' },
  { value: 'price_original:ASC',  label: 'Price (Lowest)' },
  { value: 'rating_stars:DESC', label: 'Star Rating (Highest)' },
  { value: 'advanced', label: 'Advanced Sort...' },
];

const FilterIcon = FilterIconLucide; 

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';


export default function HomePage() {
  const [hasMounted, setHasMounted] = useState(false);
  const [promoData, setPromoData] = useState<PaginatedPromoCodesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageErrorIds, setImageErrorIds] = useState<Set<number>>(new Set());

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [currentSortValue, setCurrentSortValue] = useState<string>(mainSortOptions[0].value);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isAdvancedSortDrawerOpen, setIsAdvancedSortDrawerOpen] = useState(false);
  const [advancedSortLevels, setAdvancedSortLevels] = useState<AdvancedSortCriterion[]>([
    { id: Date.now().toString(), field: 'start_date', order: 'DESC' }
  ]);

  const [allCategories, setAllCategories] = useState<CategoryWithCount[]>([]);
  const [allCompaniesMasterList, setAllCompaniesMasterList] = useState<string[]>(['All']);
  const [currentCompanyOptions, setCurrentCompanyOptions] = useState<string[]>(['All']);

  const [isLoadingFilters, setIsLoadingFilters] = useState(true);
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const [lastUpdatedTimestamp, setLastUpdatedTimestamp] = useState<string | null>(null);

  const ITEMS_PER_PAGE = 20;
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  useEffect(() => {
    setHasMounted(true);
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    if (!hasMounted) return;
    const handler = setTimeout(() => setDebouncedSearchTerm(searchTerm), 500);
    return () => clearTimeout(handler);
  }, [searchTerm, hasMounted]);

  const fetchPromoCodes = useCallback(async () => {
    if (!hasMounted || isLoadingFilters) return;
    
    setIsLoading(true); 
    setError(null);
    const params = new URLSearchParams();
    params.append('page', currentPage.toString());
    params.append('limit', ITEMS_PER_PAGE.toString());
    if (debouncedSearchTerm) params.append('search', debouncedSearchTerm);
    if (selectedCategory) params.append('category', selectedCategory);
    if (selectedCompany) params.append('company', selectedCompany);
    if (currentSortValue) params.append('sort', currentSortValue);
    
    const apiUrl = `${API_BASE_URL}/promocodes?${params.toString()}`;
    
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        let errMsg = `API Error: ${response.status}`;
        try { errMsg = (await response.json()).message || errMsg; } catch {}
        throw new Error(errMsg);
      }
      const rawData: Omit<PaginatedPromoCodesResponse, 'promoCodes'> & { promoCodes: RawPromoCode[] } = await response.json();
      
      let transformedPromoCodes: PromoCode[] = [];
      if (rawData.promoCodes && Array.isArray(rawData.promoCodes)) {
          transformedPromoCodes = rawData.promoCodes.map((apiPromo: RawPromoCode): PromoCode => {
              let priceNum: number | null = null;
              if (typeof apiPromo.price_original === 'string') {
                  const parsed = parseFloat(apiPromo.price_original);
                  priceNum = isNaN(parsed) ? null : parsed;
              } else if (typeof apiPromo.price_original === 'number') {
                  priceNum = apiPromo.price_original;
              }

              let discountNum: number | null = null;
              if (typeof apiPromo.discount_percent === 'string') {
                  const parsed = parseFloat(apiPromo.discount_percent);
                  discountNum = isNaN(parsed) ? null : parsed;
              } else if (typeof apiPromo.discount_percent === 'number') {
                  discountNum = apiPromo.discount_percent;
              }

              let priceDiscountedNum: number | null = null;
              if (apiPromo.price_discounted !== undefined && apiPromo.price_discounted !== null) {
                if (typeof apiPromo.price_discounted === 'string') {
                    const parsed = parseFloat(apiPromo.price_discounted);
                    priceDiscountedNum = isNaN(parsed) ? null : parsed;
                } else if (typeof apiPromo.price_discounted === 'number') {
                    priceDiscountedNum = apiPromo.price_discounted;
                }
              } else if (priceNum !== null && discountNum !== null && discountNum > 0 && discountNum <= 100) {
                priceDiscountedNum = parseFloat((priceNum * (1 - discountNum / 100)).toFixed(2));
              }

              let imageUrlCleaned: string | null = null;
              if (typeof apiPromo.image_url === 'string' && apiPromo.image_url.trim() !== '' && apiPromo.image_url.toLowerCase() !== 'n/a') {
                  if (apiPromo.image_url.startsWith('http://') || apiPromo.image_url.startsWith('https://') || apiPromo.image_url.startsWith('/')) {
                      imageUrlCleaned = apiPromo.image_url;
                  } else { imageUrlCleaned = null; }
              } else { imageUrlCleaned = null; }
              
              const finalPromo: PromoCode = {
                id: apiPromo.id,
                promo_url: apiPromo.promo_url,
                category: apiPromo.category,
                discount_percent: discountNum,
                company: apiPromo.company,
                promo_code: apiPromo.promo_code,
                start_date: apiPromo.start_date,
                end_date: apiPromo.end_date,
                title: apiPromo.title,
                image_url: imageUrlCleaned,
                affiliate_url: apiPromo.affiliate_url,
                price_original: priceNum,
                price_discounted: priceDiscountedNum,
                rating_stars: apiPromo.rating_stars,
                reviews_count: apiPromo.reviews_count,
                asin_signature: apiPromo.asin_signature,
                created_at: apiPromo.created_at,
              };
              return finalPromo;
          });
      }
      setPromoData({ ...rawData, promoCodes: transformedPromoCodes });
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message); else setError('Unknown fetch error.');
      setPromoData(null); 
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearchTerm, selectedCategory, selectedCompany, currentSortValue, isLoadingFilters, hasMounted]);


  useEffect(() => {
    if (!hasMounted) return;
    const fetchInitialFilterData = async () => {
      setIsLoadingFilters(true);
      try {
        const [catRes, compRes, luRes] = await Promise.all([
          fetch(`${API_BASE_URL}/categories`),
          fetch(`${API_BASE_URL}/companies`),
          fetch(`${API_BASE_URL}/last-updated`)
        ]);
        if (catRes.ok) {
          const categoryData: CategoryWithCount[] = await catRes.json();
          const parsedCategoryData = categoryData.map(c => ({
            ...c,
            count: typeof c.count === 'string' ? parseInt(c.count, 10) : c.count
          }));
          setAllCategories(parsedCategoryData);
        } else {
          console.error("Failed to fetch categories:", await catRes.text());
          setAllCategories([]);
        }
        if (compRes.ok) {
            const data = await compRes.json();
            setAllCompaniesMasterList(['All', ...data]);
            setCurrentCompanyOptions(['All', ...data]);
        } else {
            console.error("Failed to fetch companies:", await compRes.text());
            setAllCompaniesMasterList(['All']); setCurrentCompanyOptions(['All']);
        }
        if (luRes.ok) {
            const lastUpdatedData: LastUpdatedResponse = await luRes.json();
            setLastUpdatedTimestamp(lastUpdatedData.lastUpdatedAt);
        } else {
            console.error("Failed to fetch last updated:", await luRes.text());
            setLastUpdatedTimestamp(null);
        }
      } catch (err) {
        console.error("Failed to fetch initial filter data:", err);
        setAllCategories([]);
        setAllCompaniesMasterList(['All']); setCurrentCompanyOptions(['All']);
        setLastUpdatedTimestamp(null);
      } finally {
        setIsLoadingFilters(false);
      }
    };
    fetchInitialFilterData();
  }, [hasMounted]);

  useEffect(() => {
    if (!hasMounted) return;
    const updateCompanyOptions = async () => {
      if (!selectedCategory) {
        setCurrentCompanyOptions([...allCompaniesMasterList]);
        return;
      }
      setIsLoadingFilters(true);
      try {
        const res = await fetch(`${API_BASE_URL}/companies?category=${encodeURIComponent(selectedCategory)}`);
        if (!res.ok) throw new Error('Failed to fetch companies for category');
        const data = await res.json();
        setCurrentCompanyOptions(['All', ...data]);
        if (selectedCompany && !data.includes(selectedCompany)) setSelectedCompany('');
      } catch (err) {
        console.error("Failed to fetch companies for category:", err);
        setCurrentCompanyOptions(['All']);
      } finally {
        setIsLoadingFilters(false);
      }
    };
    updateCompanyOptions();
  }, [hasMounted, selectedCategory, allCompaniesMasterList, selectedCompany]);

  useEffect(() => {
    fetchPromoCodes();
  }, [fetchPromoCodes]);

  useEffect(() => {
    if (!hasMounted) return;
    if (promoData) { 
        setCurrentPage(1);
    }
  }, [debouncedSearchTerm, selectedCategory, selectedCompany, currentSortValue, hasMounted, promoData]); // Added promoData to condition


  const handleImageError = (promoId: number) => setImageErrorIds(prev => new Set(prev).add(promoId));
  const handleNextPage = () => { if (promoData && promoData.currentPage < promoData.totalPages) setCurrentPage(p => p + 1); };
  const handlePreviousPage = () => { if (promoData && promoData.currentPage > 1) setCurrentPage(p => p - 1); };
  const toggleFilterDrawer = () => setIsFilterDrawerOpen(!isFilterDrawerOpen);

  const toggleAdvancedSortDrawer = () => {
    if (!isAdvancedSortDrawerOpen) {
        const parts = currentSortValue.split(',');
        const initialLevels: AdvancedSortCriterion[] = parts.map((part, index): AdvancedSortCriterion => {
            const [fieldStr, orderStr] = part.split(':');
            const foundField = availableSortFields.find(f => f.value === fieldStr);
            const determinedField: SortableFieldKey | '' = foundField ? fieldStr as SortableFieldKey : '';
            const determinedOrder: SortDirection = orderStr?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
            return { id: Date.now().toString() + index, field: determinedField, order: determinedOrder };
        }).filter(level => level.field !== '' || (parts.length === 1 && level.field === ''));
        if (initialLevels.length > 0 && initialLevels.length <= 3) {
            setAdvancedSortLevels(initialLevels);
        } else {
            const defaultSortParts = mainSortOptions[0].value.split(':');
            const defaultField = defaultSortParts[0] as SortableFieldKey;
            const defaultOrder = (defaultSortParts[1] || 'DESC') as SortDirection;
            setAdvancedSortLevels([{ id: Date.now().toString(), field: availableSortFields.find(f => f.value === defaultField) ? defaultField : 'start_date', order: defaultOrder }]);
        }
    }
    setIsAdvancedSortDrawerOpen(!isAdvancedSortDrawerOpen);
  };

  const handleAddSortLevel = () => { if (advancedSortLevels.length < 3) setAdvancedSortLevels(prev => [...prev, { id: Date.now().toString(), field: '', order: 'ASC' }]); };
  const handleRemoveSortLevel = (idToRemove: string) => { if (advancedSortLevels.length > 1) setAdvancedSortLevels(prev => prev.filter(level => level.id !== idToRemove)); };
  const handleAdvancedSortChange = (id: string, type: 'field' | 'order', value: SortableFieldKey | SortDirection | '') => { setAdvancedSortLevels(prev => prev.map(level => level.id === id ? { ...level, [type]: value } : level )); };
  const handleApplyAdvancedSort = () => {
    const validLevels = advancedSortLevels.filter(level => level.field !== '');
    if (validLevels.length > 0) setCurrentSortValue(validLevels.map(level => `${level.field}:${level.order}`).join(','));
    else setCurrentSortValue(mainSortOptions[0].value);
    setIsAdvancedSortDrawerOpen(false);
  };

  const formatLastUpdated = (isoTimestamp: string | null): string => {
    if (!isoTimestamp) return 'Loading...';
    try { const date = new Date(isoTimestamp); return date.toLocaleString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    catch (e) { console.error("Error formatting date:", e); return "Date unavailable"; }
  };

  const formatDateMMDDYYYY = (isoDateString: string | null): string => {
    if (!isoDateString) return 'N/A';
    try { const date = new Date(isoDateString); if (isNaN(date.getTime())) return 'N/A'; const month = (date.getMonth() + 1).toString().padStart(2, '0'); const day = date.getDate().toString().padStart(2, '0'); const year = date.getFullYear(); return `${month}/${day}/${year}`; }
    catch (e) { console.error("Error formatting date for MMDDYYYY:", e); return 'N/A'; }
  };

  const formatDateTimeMMDDYYYYHHMM = (isoDateString: string | null): string => {
    if (!isoDateString) return 'N/A';
    try {
      const date = new Date(isoDateString);
      if (isNaN(date.getTime())) { 
        return 'N/A';
      }
      return date.toLocaleString(undefined, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch (e) {
      console.error("Error formatting date and time:", e);
      return 'N/A';
    }
  };

  const getSortLabelForInfoBar = (): string => {
    if (!promoData) return 'N/A'; 
    const currentSortToUse = promoData.sortBy && promoData.sortOrder ? `${promoData.sortBy}:${promoData.sortOrder}` : currentSortValue;

    const option = mainSortOptions.find(opt => opt.value === currentSortToUse);
    if (option && option.value !== 'advanced') return option.label;
    
    if (currentSortToUse.includes(',')) {
        const levels = currentSortToUse.split(',');
        const firstLevelParts = levels[0].split(':');
        const firstField = availableSortFields.find(f => f.value === firstLevelParts[0])?.label || firstLevelParts[0].replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const firstOrder = firstLevelParts[1]?.toUpperCase() === 'DESC' ? ' (Desc)' : ' (Asc)';
        return `${firstField}${firstOrder}${levels.length > 1 ? ', ... (Custom)' : ''}`;
    }
    const [field, order] = currentSortToUse.split(':');
    const fieldLabel = availableSortFields.find(f => f.value === field)?.label || field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const orderLabel = order?.toUpperCase() === 'DESC' ? ' (Desc)' : ' (Asc)';
    return `${fieldLabel}${orderLabel}`;
  };

  const handleRemoveInfoBarFilter = (filterKey: string) => {
    if (filterKey === 'category') {
      setSelectedCategory('');
    } else if (filterKey === 'company') {
      setSelectedCompany('');
    } else if (filterKey === 'search') {
      setSearchTerm(''); 
    }
  };

  const handleClearAllInfoBarFilters = () => {
    setSelectedCategory('');
    setSelectedCompany('');
    setSearchTerm('');
  };

  const activeInfoBarFilters: { key: string, label: string, value: string }[] = [];
  if (debouncedSearchTerm) {
    activeInfoBarFilters.push({ key: 'search', label: 'Search', value: debouncedSearchTerm });
  }
  if (selectedCategory) {
    activeInfoBarFilters.push({ key: 'category', label: 'Category', value: selectedCategory });
  }
  if (selectedCompany) {
    activeInfoBarFilters.push({ key: 'company', label: 'Company', value: selectedCompany });
  }


  if (!hasMounted) return <main className="container mx-auto p-4 text-center"><p>Initializing...</p></main>;
  if (isLoading && !promoData && allCategories.length === 0) return <main className="container mx-auto p-4 text-center"><div className="text-xl text-blue-600">Loading initial data...</div></main>;


  return (
    <main className="container mx-auto p-4 sm:p-6 lg:p-8 font-inter">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-blue-600">Amazon Promo Code Finder</h1>
        <p className="text-lg text-gray-700 mt-2">Your one-stop shop for the best deals!</p>
        {hasMounted && <p className="text-xs text-gray-500 mt-2">Last Updated: {formatLastUpdated(lastUpdatedTimestamp)}</p>}
      </header>

      <div className="mb-8 p-4 sm:p-6 bg-white rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4 items-end">
          <div className="md:col-span-2">
            <input type="text" id="search" placeholder="Search Deals (e.g., laptop, ASIN)" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 placeholder:text-gray-500" />
          </div>
          <div className="md:col-span-1">
            <button id="filter-button" onClick={toggleFilterDrawer} disabled={isLoadingFilters && allCategories.length === 0}
              className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50">
              <FilterIcon className="w-5 h-5" /><span className="ml-2">Filter Offers</span>
            </button>
          </div>
          <div className="md:col-span-1">
            <select id="mainSort" value={mainSortOptions.find(opt => opt.value === currentSortValue) ? currentSortValue : 'advanced'}
              onChange={(e) => { if (e.target.value === 'advanced') { toggleAdvancedSortDrawer(); } else { setCurrentSortValue(e.target.value); }}}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
              aria-label="Sort By">
              {mainSortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            {/* ChevronDown icon for the select dropdown */}
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none md:relative md:inset-auto md:inline-block md:ml-[-28px] md:align-middle" />
          </div>
        </div>
      </div>

      {/* --- NEW Results Information Bar - Two-Tiered Design --- */}
      {promoData && promoData.totalItems > 0 && (
        <div className="bg-white p-4 rounded-lg shadow mb-6 text-sm text-gray-700">
          {/* Top Tier: Pagination Info */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-2 pb-2 border-b border-gray-200 gap-2">
            <p>
              Showing{' '}
              <strong>
                {promoData.promoCodes.length > 0 ? promoData.itemsPerPage * (promoData.currentPage - 1) + 1 : 0}-
                {Math.min(promoData.itemsPerPage * promoData.currentPage, promoData.totalItems)}
              </strong>{' '}
              of <strong>{promoData.totalItems}</strong> Promos
            </p>
            <p>
              Page <strong>{promoData.currentPage}</strong> of <strong>{promoData.totalPages}</strong>
            </p>
          </div>

          {/* Bottom Tier: Sort and Active Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2">
            <div className="flex items-center">
              <span className="mr-1">Sorted by:</span>
              <span className="font-semibold text-blue-600">
                {getSortLabelForInfoBar()}
              </span>
              {promoData.sortOrder === 'DESC' ? <ArrowDown className="w-4 h-4 ml-1 text-blue-600" /> : <ArrowUp className="w-4 h-4 ml-1 text-blue-600" />}
            </div>
            
            {activeInfoBarFilters.length > 0 && (
              <div className="flex items-center flex-wrap gap-2 mt-2 sm:mt-0">
                <span className="mr-1">Active Filters:</span>
                {activeInfoBarFilters.map((filter) => (
                  <span key={filter.key} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs flex items-center">
                    {filter.label}: {filter.value}
                    <button onClick={() => handleRemoveInfoBarFilter(filter.key)} className="ml-1.5 text-blue-500 hover:text-blue-700">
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
      {/* --- End NEW Results Information Bar --- */}


      {isFilterDrawerOpen && (
        <>
          <div className="fixed inset-0 bg-black/[0.3] z-40" onClick={toggleFilterDrawer}></div>
          <div className={`fixed top-0 left-0 w-72 sm:w-80 h-full bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${isFilterDrawerOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-6 h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Filter By</h2>
                <button onClick={toggleFilterDrawer} className="text-gray-500 hover:text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                </button>
              </div>
              {isLoadingFilters && allCategories.length === 0 ? <p className="text-gray-600">Loading filters...</p> : (
                <div className="space-y-6 overflow-y-auto flex-grow">
                  <div>
                    <label htmlFor="drawer-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select 
                      id="drawer-category" 
                      value={selectedCategory} 
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">
                        All ({allCategories.reduce((sum, cat) => sum + cat.count, 0)})
                      </option>
                      {allCategories.map(catObj => (
                        <option key={catObj.category} value={catObj.category}>
                          {catObj.category} ({catObj.count})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="drawer-company" className="block text-sm font-medium text-gray-700 mb-1">Company/Brand</label>
                    <select id="drawer-company" value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                      disabled={isLoadingFilters || (selectedCategory === '' && currentCompanyOptions.length <= 1)} >
                      {currentCompanyOptions.map(comp => <option key={comp} value={comp === 'All' ? '' : comp}>{comp}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {isAdvancedSortDrawerOpen && (
         <>
          <div className="fixed inset-0 bg-black/[0.3] z-40" onClick={toggleAdvancedSortDrawer}></div>
          <div className={`fixed top-0 right-0 w-80 sm:w-96 h-full bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${isAdvancedSortDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="p-6 h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Advanced Sort</h2>
                <button onClick={toggleAdvancedSortDrawer} className="text-gray-500 hover:text-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="space-y-4 flex-grow overflow-y-auto pr-2">
                {advancedSortLevels.map((level, index) => (
                  <div key={level.id} className="p-3 border rounded-md bg-gray-50">
                    <p className="text-xs font-medium text-gray-500 mb-1">Priority {index + 1}</p>
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <select
                        value={level.field}
                        onChange={(e) => handleAdvancedSortChange(level.id, 'field', e.target.value as SortableFieldKey | '')}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                        aria-label={`Sort field for priority ${index + 1}`}
                      >
                        <option value="">Select Field...</option>
                        {availableSortFields.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                      <select
                        value={level.order}
                        onChange={(e) => handleAdvancedSortChange(level.id, 'order', e.target.value as SortDirection)}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                        aria-label={`Sort order for priority ${index + 1}`}
                        disabled={!level.field}
                      >
                        <option value="ASC">Ascending</option>
                        <option value="DESC">Descending</option>
                      </select>
                    </div>
                    {advancedSortLevels.length > 1 && (
                      <button
                        onClick={() => handleRemoveSortLevel(level.id)}
                        className="mt-2 text-xs text-red-500 hover:text-red-700"
                      >
                        Remove this level
                      </button>
                    )}
                  </div>
                ))}
                {advancedSortLevels.length < 3 && (
                  <button
                    onClick={handleAddSortLevel}
                    className="mt-3 w-full px-3 py-2 border border-dashed border-gray-400 rounded-md text-sm text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500"
                  >
                    + Add Sort Level ({advancedSortLevels.length}/3)
                  </button>
                )}
              </div>
              <div className="mt-auto pt-4 border-t flex space-x-3">
                <button
                  onClick={toggleAdvancedSortDrawer}
                  className="flex-1 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyAdvancedSort}
                  disabled={advancedSortLevels.some(level => !level.field)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-700"
                >
                  Apply Sort
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      
      {/* Error display, only if no promoData to show */}
      {error && !promoData && (
          <div className="text-center py-10">
            <p className="text-xl text-red-500">Error loading promotions: {error}</p>
            <button onClick={() => fetchPromoCodes()} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
              Try Again
            </button>
          </div>
      )}

      {/* Loading indicator logic */}
      {isLoading && !promoData && !error && ( 
          <div className="text-center py-10">
              <p className="text-xl text-blue-600">Loading promo codes...</p>
          </div>
      )}
      {isLoading && promoData && ( 
          <div className="text-center py-5">
              <p className="text-sm text-gray-500">Updating results...</p>
          </div>
      )}


      {promoData && promoData.promoCodes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {promoData.promoCodes.map((promo) => {
            const originalPrice = promo.price_original;
            const discountPercent = promo.discount_percent;
            let calculatedPriceDiscounted: number | null = promo.price_discounted;
            if (calculatedPriceDiscounted === null && typeof originalPrice === 'number' && typeof discountPercent === 'number' && discountPercent > 0 && discountPercent <= 100) {
                calculatedPriceDiscounted = parseFloat((originalPrice * (1 - discountPercent / 100)).toFixed(2));
            }

            const showPriceInfo = typeof originalPrice === 'number' && typeof calculatedPriceDiscounted === 'number';
            const linkUrl = promo.affiliate_url || promo.promo_url || '#';
            const canDisplayImage = typeof promo.image_url === 'string' && !imageErrorIds.has(promo.id);

            return (
              <div key={promo.id} className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 flex flex-col justify-between">
                <div>
                  <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="block mb-4 group cursor-pointer">
                    {canDisplayImage ? (
                      <Image
                        src={promo.image_url!} 
                        alt={promo.title || 'Promo image'}
                        width={300} height={300}
                        className="w-full h-48 object-contain rounded border border-gray-200 group-hover:scale-105 transition-transform duration-200 ease-in-out"
                        onError={() => handleImageError(promo.id)}
                        priority={promoData.promoCodes.indexOf(promo) < 4}
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center bg-gray-100 text-gray-400 rounded border border-gray-200 group-hover:scale-105 transition-transform duration-200 ease-in-out">
                        Image unavailable
                      </div>
                    )}
                  </a>
                  {typeof discountPercent === 'number' && discountPercent > 0 && (
                    <p className="text-xl font-bold my-3 text-center">
                      <span className="bg-red-600 text-white px-3 py-1 rounded-md">
                        {discountPercent}% OFF
                      </span>
                    </p>
                  )}
                  <h2 className="text-base text-gray-800 mb-2 line-clamp-2" title={promo.title || 'N/A'} style={{ minHeight: '2.5em' }}>
                    <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 hover:underline">
                      {promo.title || 'N/A'}
                    </a>
                  </h2>
                  {showPriceInfo && typeof originalPrice === 'number' && typeof calculatedPriceDiscounted === 'number' && ( 
                    <div className="my-3 flex items-baseline flex-wrap gap-x-2 justify-center">
                      <p className="text-2xl font-bold text-gray-800">
                        ${calculatedPriceDiscounted.toFixed(2)}
                        { originalPrice !== calculatedPriceDiscounted && <span className="font-normal align-super text-sm">*</span>}
                      </p>
                      { originalPrice !== calculatedPriceDiscounted &&
                        <p className="text-lg text-gray-500 line-through">${originalPrice.toFixed(2)}</p>
                      }
                    </div>
                  )}
                  {promo.promo_code && (
                    <p className="text-indigo-600 mb-3 text-sm text-center"> 
                      <span className="font-medium">Code:</span>
                      <strong className="ml-2 p-1 bg-indigo-100 text-indigo-700 rounded break-all">{promo.promo_code}</strong>
                    </p>
                  )}
                  {promo.end_date && (
                     <p className="text-xs text-gray-500 text-center mb-1">Ends: {formatDateTimeMMDDYYYYHHMM(promo.end_date)}</p>
                  )}
                  <p className="text-xs text-gray-500 mb-1 text-center">Discount code auto-applies at checkout.</p>
                </div>
                <div className="mt-4">
                  <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="inline-block w-full text-center bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded text-sm transition-colors duration-150">
                    Shop at Amazon 
                  </a>
                </div>
                {promo.start_date && (
                  <p className="text-xs text-gray-500 text-center mt-2">
                    * Amazon Price As of {formatDateMMDDYYYY(promo.start_date)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        !isLoading && promoData && promoData.promoCodes.length === 0 && (
          <div className="text-center py-10">
            <p className="text-xl text-gray-500">No promo codes match your current filters/search.</p>
          </div>
        )
      )}

      {promoData && promoData.totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center space-x-4">
          <button onClick={handlePreviousPage} disabled={promoData.currentPage === 1 || isLoading} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-150">Previous</button>
          <span className="text-gray-700">Page {promoData.currentPage} of {promoData.totalPages}</span>
          <button onClick={handleNextPage} disabled={promoData.currentPage === promoData.totalPages || isLoading} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-150">Next</button>
        </div>
      )}
      <footer className="mt-12 text-center text-sm text-gray-500">
        {hasMounted && <p>&copy; {currentYear} Amazon Promo Finder. All rights reserved.</p>}
      </footer>
    </main>
  );
}
