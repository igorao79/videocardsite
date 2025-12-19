// Утилиты для работы с GPU API
import { GPU, GPUFilter, GPUComparison } from '@/types/gpu';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class GPUApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Получить список всех GPU
  async getAllGpus(filters?: GPUFilter): Promise<GPU[]> {
    const params = new URLSearchParams();
    
    if (filters) {
      if (filters.brand?.length) params.append('brand', filters.brand.join(','));
      if (filters.series?.length) params.append('series', filters.series.join(','));
      if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters.minMemory) params.append('minMemory', filters.minMemory.toString());
      if (filters.maxMemory) params.append('maxMemory', filters.maxMemory.toString());
      if (filters.search) params.append('search', filters.search);
    }

    const queryString = params.toString();
    const endpoint = `/api/gpus${queryString ? `?${queryString}` : ''}`;
    
    const response = await this.fetchApi<GPU[] | { data?: GPU[], gpus?: GPU[] }>(endpoint);
    
    // Обработка разных форматов ответа от API
    if (Array.isArray(response)) {
      return response;
    }
    
    // Если API возвращает объект с данными внутри
    if (response && typeof response === 'object') {
      if ('data' in response && Array.isArray(response.data)) {
        return response.data;
      }
      if ('gpus' in response && Array.isArray(response.gpus)) {
        return response.gpus;
      }
    }
    
    // Если не удалось найти массив, возвращаем пустой массив
    console.warn('API response is not in expected format:', response);
    return [];
  }

  // Получить конкретную GPU по ID
  async getGpuById(id: string): Promise<GPU> {
    const response = await this.fetchApi<GPU | { success?: boolean, data?: GPU }>(`/api/gpus/${id}`);
    
    // Если API возвращает объект с обёрткой { success, data }
    if (response && typeof response === 'object' && 'data' in response && response.data) {
      return response.data;
    }
    
    // Если API возвращает GPU напрямую
    if (response && typeof response === 'object' && 'id' in response) {
      return response as GPU;
    }
    
    throw new Error('Invalid GPU data format from API');
  }

  // Сравнить GPU
  async compareGpus(ids: string[]): Promise<GPUComparison> {
    return this.fetchApi<GPUComparison>('/api/gpus/compare', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    });
  }

  // Получить список брендов
  async getBrands(): Promise<string[]> {
    try {
      const response = await this.fetchApi<string[] | { data?: string[], brands?: string[] }>('/api/gpus/brands/list');
      
      if (Array.isArray(response)) {
        return response;
      }
      
      if (response && typeof response === 'object') {
        if ('data' in response && Array.isArray(response.data)) {
          return response.data;
        }
        if ('brands' in response && Array.isArray(response.brands)) {
          return response.brands;
        }
      }
      
      return [];
    } catch (error) {
      console.error('Failed to fetch brands:', error);
      return [];
    }
  }

  // Получить список серий
  async getSeries(): Promise<string[]> {
    try {
      const response = await this.fetchApi<string[] | { data?: string[], series?: string[] }>('/api/gpus/series/list');
      
      if (Array.isArray(response)) {
        return response;
      }
      
      if (response && typeof response === 'object') {
        if ('data' in response && Array.isArray(response.data)) {
          return response.data;
        }
        if ('series' in response && Array.isArray(response.series)) {
          return response.series;
        }
      }
      
      return [];
    } catch (error) {
      console.error('Failed to fetch series:', error);
      return [];
    }
  }
}

export const gpuApi = new GPUApiClient(API_URL);

