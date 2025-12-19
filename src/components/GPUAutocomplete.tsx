'use client';

import { useState, useEffect, useRef } from 'react';
import { GPU } from '@/types/gpu';
import { gpuApi } from '@/lib/api';

interface GPUAutocompleteProps {
  label: string;
  value: GPU | null;
  onChange: (gpu: GPU | null) => void;
  placeholder?: string;
}

export default function GPUAutocomplete({ 
  label, 
  value, 
  onChange, 
  placeholder = 'Введите название видеокарты...' 
}: GPUAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GPU[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      try {
        const gpus = await gpuApi.getAllGpus({ search: query });
        
        // Дополнительная фильтрация на клиенте
        const queryTokens = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
        const filtered = Array.isArray(gpus) 
          ? gpus.filter(gpu => {
              const searchString = `${gpu.model} ${gpu.brand} ${gpu.series}`.toLowerCase();
              // Проверяем, что все токены запроса присутствуют в названии
              return queryTokens.every(token => searchString.includes(token));
            }).slice(0, 10)
          : [];
        
        setSuggestions(filtered);
      } catch (error) {
        console.error('Failed to fetch suggestions:', error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleSelect = (gpu: GPU) => {
    onChange(gpu);
    setQuery(gpu.model || gpu.id);
    setShowSuggestions(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    setShowSuggestions(true);
    
    if (!newQuery) {
      onChange(null);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <label className="block text-sm font-medium text-black mb-2">
        {label}
      </label>
      <input
        type="text"
        value={value ? (value.model || value.id) : query}
        onChange={handleInputChange}
        onFocus={() => setShowSuggestions(true)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-white/10 backdrop-blur-md border border-black rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-black transition-all shadow-lg hover:shadow-xl placeholder:text-black text-black relative before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent before:pointer-events-none"
      />
      
      {showSuggestions && (query.length >= 2 || suggestions.length > 0) && (
        <div className="absolute z-[9999] w-full mt-2 bg-white/30 backdrop-blur-lg border border-white/40 rounded-xl shadow-2xl max-h-80 overflow-y-auto">
          {loading ? (
            <div className="px-4 py-3 text-black text-center">
              <span className="inline-block animate-spin mr-2">⌛</span>
              Поиск...
            </div>
          ) : suggestions.length > 0 ? (
            <ul>
              {suggestions.map((gpu) => (
                <li
                  key={gpu.id}
                  onClick={() => handleSelect(gpu)}
                  className="px-4 py-3 hover:bg-black/10 cursor-pointer transition-colors border-b border-black/20 last:border-b-0"
                >
                  <div className="font-medium text-black">
                    {gpu.model || gpu.id}
                  </div>
                  <div className="text-sm text-black/70">
                    {gpu.brand} • {gpu.series} • {gpu.architecture}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3 text-black text-center">
              Видеокарты не найдены
            </div>
          )}
        </div>
      )}
    </div>
  );
}

