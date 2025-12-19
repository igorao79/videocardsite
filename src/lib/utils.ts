// Утилиты для форматирования и работы с данными
import { type ClassValue, clsx } from "clsx";
import { GPU } from '@/types/gpu';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Получить название GPU (name или model)
export function getGpuName(gpu: GPU): string {
  return gpu.name || gpu.model || 'Unknown GPU';
}

// Форматирование чисел
export function formatNumber(num: number | undefined): string {
  if (num === undefined) return 'N/A';
  return new Intl.NumberFormat('ru-RU').format(num);
}

// Форматирование цены
export function formatPrice(price: number | undefined): string {
  if (price === undefined) return 'Цена не указана';
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(price);
}

// Форматирование памяти
export function formatMemory(sizeGB: number | undefined): string {
  if (sizeGB === undefined) return 'N/A';
  return `${sizeGB} GB`;
}

// Форматирование частоты (MHz -> GHz)
export function formatClock(mhz: number | undefined): string {
  if (mhz === undefined) return 'N/A';
  return `${(mhz / 1000).toFixed(2)} GHz`;
}

// Форматирование пропускной способности
export function formatBandwidth(gbps: number | undefined): string {
  if (gbps === undefined) return 'N/A';
  return `${gbps} GB/s`;
}

// Дебаунс для оптимизации поиска
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle для оптимизации скролла
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

