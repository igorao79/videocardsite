'use client';

import { useState, useEffect, useRef } from 'react';
import { GPUFilter } from '@/types/gpu';
import { debounce } from '@/lib/utils';

interface GPUFiltersProps {
  brands: string[];
  series: string[];
  onFilterChange: (filters: GPUFilter) => void;
  initialFilters?: GPUFilter;
}

export default function GPUFilters({
  brands,
  series,
  onFilterChange,
  initialFilters = {},
}: GPUFiltersProps) {
  const [filters, setFilters] = useState<GPUFilter>(initialFilters);
  const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');

  // Создаем стабильную ссылку на debounced функцию
  const debouncedSearchRef = useRef(
    debounce((value: string, currentFilters: GPUFilter, callback: (filters: GPUFilter) => void) => {
      const newFilters = { ...currentFilters, search: value || undefined };
      callback(newFilters);
    }, 500)
  );

  useEffect(() => {
    debouncedSearchRef.current(searchTerm, filters, (newFilters) => {
      setFilters(newFilters);
      onFilterChange(newFilters);
    });
  }, [searchTerm, filters, onFilterChange]);

  const handleBrandChange = (brand: string) => {
    const currentBrands = filters.brand || [];
    const newBrands = currentBrands.includes(brand)
      ? currentBrands.filter((b) => b !== brand)
      : [...currentBrands, brand];
    
    const newFilters = { ...filters, brand: newBrands.length > 0 ? newBrands : undefined };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleSeriesChange = (s: string) => {
    const currentSeries = filters.series || [];
    const newSeries = currentSeries.includes(s)
      ? currentSeries.filter((ser) => ser !== s)
      : [...currentSeries, s];
    
    const newFilters = { ...filters, series: newSeries.length > 0 ? newSeries : undefined };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handlePriceChange = (min?: number, max?: number) => {
    const newFilters = {
      ...filters,
      minPrice: min || undefined,
      maxPrice: max || undefined,
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleMemoryChange = (min?: number, max?: number) => {
    const newFilters = {
      ...filters,
      minMemory: min || undefined,
      maxMemory: max || undefined,
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const resetFilters = () => {
    setFilters({});
    setSearchTerm('');
    onFilterChange({});
  };

  const hasActiveFilters = Object.keys(filters).length > 0 || searchTerm.length > 0;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-4 sm:p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Фильтры</h2>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-semibold"
          >
            Сбросить все
          </button>
        )}
      </div>

      {/* Поиск */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Поиск по названию
        </label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Введите название видеокарты..."
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
        />
      </div>

      {/* Бренды */}
      {brands.length > 0 && (
        <div className="mb-6">
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Бренд
          </label>
          <div className="flex flex-wrap gap-2">
            {brands.map((brand) => (
              <button
                key={brand}
                onClick={() => handleBrandChange(brand)}
                className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                  filters.brand?.includes(brand)
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Серии */}
      {series.length > 0 && (
        <div className="mb-6">
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Серия
          </label>
          <div className="flex flex-wrap gap-2">
            {series.map((s) => (
              <button
                key={s}
                onClick={() => handleSeriesChange(s)}
                className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                  filters.series?.includes(s)
                    ? 'bg-purple-600 text-white'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Цена */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Цена (₽)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Мин"
            value={filters.minPrice || ''}
            onChange={(e) =>
              handlePriceChange(
                e.target.value ? Number(e.target.value) : undefined,
                filters.maxPrice
              )
            }
            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
          />
          <input
            type="number"
            placeholder="Макс"
            value={filters.maxPrice || ''}
            onChange={(e) =>
              handlePriceChange(
                filters.minPrice,
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
          />
        </div>
      </div>

      {/* Память */}
      <div>
        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Память (GB)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Мин"
            value={filters.minMemory || ''}
            onChange={(e) =>
              handleMemoryChange(
                e.target.value ? Number(e.target.value) : undefined,
                filters.maxMemory
              )
            }
            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
          />
          <input
            type="number"
            placeholder="Макс"
            value={filters.maxMemory || ''}
            onChange={(e) =>
              handleMemoryChange(
                filters.minMemory,
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}

