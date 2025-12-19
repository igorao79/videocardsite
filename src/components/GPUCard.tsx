'use client';

import { GPU, GPUFlat } from '@/types/gpu';
import { formatNumber, getGpuName } from '@/lib/utils';

interface GPUCardProps {
  gpu: GPU;
  onCompare?: (gpu: GPU) => void;
  isSelected?: boolean;
  onViewDetails?: (gpu: GPU) => void;
}

export default function GPUCard({ gpu, onCompare, isSelected, onViewDetails }: GPUCardProps) {
  const gpuFlat = gpu as unknown as GPUFlat;
  
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-4 sm:p-6 hover:shadow-xl transition-shadow border border-zinc-200 dark:border-zinc-800">
      {/* Заголовок */}
      <div className="mb-4">
        <h3 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white mb-2">
          {getGpuName(gpu)}
        </h3>
        <div className="flex flex-wrap gap-2">
          <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold px-2 py-1 rounded">
            {gpu.brand}
          </span>
          {gpu.series && (
            <span className="inline-block bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs font-semibold px-2 py-1 rounded">
              {gpu.series}
            </span>
          )}
        </div>
      </div>

      {/* Основные характеристики */}
      <div className="space-y-2 mb-4">
        {/* Память (плоская структура) */}
        {gpuFlat.vram_gb && (
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Память:</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {gpuFlat.vram_gb} GB {gpuFlat.vram_type || ''}
            </span>
          </div>
        )}
        
        {/* Производительность (плоская структура) */}
        {gpuFlat.fps_1080p && (
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">FPS 1080p:</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {gpuFlat.fps_1080p} FPS
            </span>
          </div>
        )}
        
        {gpuFlat.benchmark_score && (
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Benchmark:</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {formatNumber(gpuFlat.benchmark_score)}
            </span>
          </div>
        )}
        
        {/* TDP (плоская структура) */}
        {gpuFlat.tdp_w && (
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">TDP:</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {gpuFlat.tdp_w} W
            </span>
          </div>
        )}
        
        {/* Ray Tracing (плоская структура) */}
        {gpuFlat.ray_tracing && (
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Ray Tracing:</span>
            <span className="font-semibold text-green-600 dark:text-green-400">
              ✓ Есть
            </span>
          </div>
        )}
      </div>

      {/* Цена (плоская структура) */}
      {gpuFlat.msrp_usd && (
        <div className="mb-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            ${gpuFlat.msrp_usd}
          </div>
          {gpuFlat.rank_overall && (
            <div className="text-sm text-zinc-500">
              Рейтинг: #{gpuFlat.rank_overall}
            </div>
          )}
        </div>
      )}

      {/* Кнопки действий */}
      <div className="flex flex-col sm:flex-row gap-2">
        {onViewDetails && (
          <button
            onClick={() => onViewDetails(gpu)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
          >
            Подробнее
          </button>
        )}
        {onCompare && (
          <button
            onClick={() => onCompare(gpu)}
            className={`flex-1 font-semibold py-2 px-4 rounded transition-colors ${
              isSelected
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white'
            }`}
          >
            {isSelected ? 'Выбрана' : 'Сравнить'}
          </button>
        )}
      </div>
    </div>
  );
}

