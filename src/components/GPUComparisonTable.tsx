'use client';

import { GPU, GPUFlat } from '@/types/gpu';
import { formatNumber, getGpuName } from '@/lib/utils';

interface GPUComparisonTableProps {
  gpus: GPU[];
  onRemove?: (gpuId: string) => void;
}

type FormatFunction = (value: unknown, gpu: GPUFlat) => string | number;

interface CompareRow {
  label: string;
  key: string;
  format: FormatFunction;
  category?: string;
  compareType?: 'higher-better' | 'lower-better' | 'none'; // Как сравнивать значения
}

export default function GPUComparisonTable({ gpus, onRemove }: GPUComparisonTableProps) {
  if (gpus.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-600 dark:text-zinc-400">
        <p className="text-xl">Выберите видеокарты для сравнения</p>
        <p className="mt-2">Минимум 2 карты для сравнения</p>
      </div>
    );
  }

  // Функция для определения лучшего значения
  const getBestValueIndices = (row: CompareRow, gpus: GPU[]) => {
    if (row.compareType === 'none' || gpus.length < 2) return [];

    const values = gpus.map(gpu => gpu[row.key as keyof GPU]);
    const bestIndices: number[] = [];

    console.log(`Comparing ${row.key}:`, values); // Debug

    if (row.compareType === 'higher-better') {
      // Для числовых значений - больше лучше
      if (values.some(v => typeof v === 'number')) {
        const numericValues = values.filter(v => typeof v === 'number' && !isNaN(v)) as number[];
        if (numericValues.length > 0) {
          const maxValue = Math.max(...numericValues);
          values.forEach((value, index) => {
            if (typeof value === 'number' && value === maxValue) {
              bestIndices.push(index);
            }
          });
        }
      }
      // Для булевых значений - true лучше
      else if (values.some(v => typeof v === 'boolean')) {
        values.forEach((value, index) => {
          if (value === true) {
            bestIndices.push(index);
          }
        });
      }
    } else if (row.compareType === 'lower-better') {
      // Для числовых значений - меньше лучше
      const numericValues = values.filter(v => typeof v === 'number' && !isNaN(v)) as number[];
      if (numericValues.length > 0) {
        const minValue = Math.min(...numericValues);
        values.forEach((value, index) => {
          if (typeof value === 'number' && value === minValue) {
            bestIndices.push(index);
          }
        });
      }
    }

    console.log(`Best indices for ${row.key}:`, bestIndices); // Debug
    return bestIndices;
  };

  const compareRows: CompareRow[] = [
    // Базовая информация
    { label: 'Модель', key: 'model', format: (_v: unknown, gpu: GPUFlat) => getGpuName(gpu as GPU), category: '📋 Базовая информация', compareType: 'none' },
    { label: 'Бренд', key: 'brand', format: (_v: unknown, gpu: GPUFlat) => gpu.brand || 'N/A', category: '📋 Базовая информация', compareType: 'none' },
    { label: 'Серия', key: 'series', format: (_v: unknown, gpu: GPUFlat) => gpu.series || 'N/A', category: '📋 Базовая информация', compareType: 'none' },
    { label: 'Архитектура', key: 'architecture', format: (_v: unknown, gpu: GPUFlat) => gpu.architecture || 'N/A', category: '📋 Базовая информация', compareType: 'none' },
    { label: 'Год выпуска', key: 'release_year', format: (_v: unknown, gpu: GPUFlat) => gpu.release_year ? String(gpu.release_year) : 'N/A', category: '📋 Базовая информация', compareType: 'higher-better' },

    // Производительность (плоская структура)
    { label: 'FPS 1080p', key: 'fps_1080p', format: (_v: unknown, gpu: GPUFlat) => gpu.fps_1080p ? `${gpu.fps_1080p} FPS` : 'N/A', category: '🎮 Производительность', compareType: 'higher-better' },
    { label: 'FPS 1440p', key: 'fps_1440p', format: (_v: unknown, gpu: GPUFlat) => gpu.fps_1440p ? `${gpu.fps_1440p} FPS` : 'N/A', category: '🎮 Производительность', compareType: 'higher-better' },
    { label: 'FPS 4K', key: 'fps_4k', format: (_v: unknown, gpu: GPUFlat) => gpu.fps_4k ? `${gpu.fps_4k} FPS` : 'N/A', category: '🎮 Производительность', compareType: 'higher-better' },
    { label: 'Benchmark Score', key: 'benchmark_score', format: (_v: unknown, gpu: GPUFlat) => gpu.benchmark_score ? formatNumber(gpu.benchmark_score) : 'N/A', category: '🎮 Производительность', compareType: 'higher-better' },

    // Память (плоская структура)
    { label: 'Видеопамять', key: 'vram_gb', format: (_v: unknown, gpu: GPUFlat) => {
      const vram = gpu.vram_gb;
      return vram ? `${vram} GB` : 'N/A';
    }, category: '💾 Память', compareType: 'higher-better' },
    { label: 'Тип памяти', key: 'vram_type', format: (_v: unknown, gpu: GPUFlat) => gpu.vram_type || 'N/A', category: '💾 Память', compareType: 'none' },
    { label: 'Шина памяти', key: 'bus_width_bit', format: (_v: unknown, gpu: GPUFlat) => {
      const bus = gpu.bus_width_bit;
      return bus ? `${bus}-bit` : 'N/A';
    }, category: '💾 Память', compareType: 'higher-better' },
    { label: 'Пропускная способность', key: 'memory_bandwidth_gbps', format: (_v: unknown, gpu: GPUFlat) => {
      const bandwidth = gpu.memory_bandwidth_gbps;
      return bandwidth ? `${bandwidth} GB/s` : 'N/A';
    }, category: '💾 Память', compareType: 'higher-better' },

    // Энергопотребление (плоская структура)
    { label: 'TDP', key: 'tdp_w', format: (_v: unknown, gpu: GPUFlat) => {
      const tdp = gpu.tdp_w;
      return tdp ? `${tdp} W` : 'N/A';
    }, category: '⚡ Энергопотребление', compareType: 'lower-better' },
    { label: 'Рекомендуемый БП', key: 'psu_recommended_w', format: (_v: unknown, gpu: GPUFlat) => gpu.psu_recommended_w ? `${gpu.psu_recommended_w} W` : 'N/A', category: '⚡ Энергопотребление', compareType: 'lower-better' },
    { label: 'Питание', key: 'power_connectors', format: (_v: unknown, gpu: GPUFlat) => gpu.power_connectors || 'N/A', category: '⚡ Энергопотребление', compareType: 'none' },

    // Технологии (плоская структура)
    { label: 'Ray Tracing', key: 'ray_tracing', format: (_v: unknown, gpu: GPUFlat) => gpu.ray_tracing ? '✅ Да' : '❌ Нет', category: '🧠 Технологии', compareType: 'higher-better' },
    { label: 'DLSS', key: 'dlss', format: (_v: unknown, gpu: GPUFlat) => gpu.dlss ? '✅ Да' : '❌ Нет', category: '🧠 Технологии', compareType: 'higher-better' },
    { label: 'FSR', key: 'fsr', format: (_v: unknown, gpu: GPUFlat) => gpu.fsr ? '✅ Да' : '❌ Нет', category: '🧠 Технологии', compareType: 'higher-better' },
    { label: 'CUDA Cores', key: 'cuda_cores', format: (_v: unknown, gpu: GPUFlat) => {
      const cores = gpu.cuda_cores;
      return cores ? formatNumber(cores) : 'N/A';
    }, category: '🧠 Технологии', compareType: 'higher-better' },
    { label: 'Tensor Cores', key: 'tensor_cores', format: (_v: unknown, gpu: GPUFlat) => {
      const cores = gpu.tensor_cores;
      return cores ? formatNumber(cores) : 'N/A';
    }, category: '🧠 Технологии', compareType: 'higher-better' },
    { label: 'RT Cores', key: 'rt_cores', format: (_v: unknown, gpu: GPUFlat) => {
      const cores = gpu.rt_cores;
      return cores ? formatNumber(cores) : 'N/A';
    }, category: '🧠 Технологии', compareType: 'higher-better' },

    // Интерфейсы (плоская структура)
    { label: 'PCI Express', key: 'pcie_version', format: (_v: unknown, gpu: GPUFlat) => gpu.pcie_version || 'N/A', category: '🔌 Интерфейсы', compareType: 'none' },
    { label: 'HDMI', key: 'hdmi', format: (_v: unknown, gpu: GPUFlat) => gpu.hdmi || 'N/A', category: '🔌 Интерфейсы', compareType: 'none' },
    { label: 'DisplayPort', key: 'displayport', format: (_v: unknown, gpu: GPUFlat) => gpu.displayport || 'N/A', category: '🔌 Интерфейсы', compareType: 'none' },

    // Габариты (плоская структура)
    { label: 'Длина', key: 'length_mm', format: (_v: unknown, gpu: GPUFlat) => gpu.length_mm ? `${gpu.length_mm} мм` : 'N/A', category: '📐 Габариты', compareType: 'lower-better' },
    { label: 'Слоты', key: 'slot_size', format: (_v: unknown, gpu: GPUFlat) => {
      const slots = gpu.slot_size;
      return slots ? `${slots}` : 'N/A';
    }, category: '📐 Габариты', compareType: 'none' },

    // Цена и рейтинг (плоская структура)
    { label: 'MSRP', key: 'msrp_usd', format: (_v: unknown, gpu: GPUFlat) => {
      const price = gpu.msrp_usd;
      return price ? `$${price}` : 'Цена не указана';
    }, category: '💰 Цена', compareType: 'lower-better' },
    { label: 'Рейтинг 1080p', key: 'rank_1080p', format: (_v: unknown, gpu: GPUFlat) => gpu.rank_1080p ? `#${gpu.rank_1080p}` : 'N/A', category: '💰 Рейтинг', compareType: 'lower-better' },
    { label: 'Рейтинг 1440p', key: 'rank_1440p', format: (_v: unknown, gpu: GPUFlat) => gpu.rank_1440p ? `#${gpu.rank_1440p}` : 'N/A', category: '💰 Рейтинг', compareType: 'lower-better' },
    { label: 'Общий рейтинг', key: 'rank_overall', format: (_v: unknown, gpu: GPUFlat) => gpu.rank_overall ? `#${gpu.rank_overall}` : 'N/A', category: '💰 Рейтинг', compareType: 'lower-better' },
  ];

  // Фильтруем строки: скрываем если все значения N/A или "❌ Нет"
  const visibleRows = compareRows.filter(row => {
    return gpus.some(gpu => {
      const value = row.format(null, gpu as GPUFlat);
      const strValue = String(value);
      // Показываем строку, если хотя бы у одной GPU есть значение
      return strValue !== 'N/A' && 
             strValue !== 'Цена не указана' && 
             strValue !== '❌ Нет' &&
             strValue !== 'undefined';
    });
  });

  // Группируем по категориям
  const groupedRows = visibleRows.reduce((acc, row) => {
    const category = row.category || 'Другое';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(row);
    return acc;
  }, {} as Record<string, CompareRow[]>);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-white dark:bg-zinc-900 shadow-lg rounded-lg overflow-hidden">
        <thead className="bg-zinc-100 dark:bg-zinc-800">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider sticky left-0 bg-zinc-100 dark:bg-zinc-800 z-10">
              Характеристика
            </th>
            {gpus.map((gpu, index) => (
              <th
                key={gpu.id || `gpu-header-${index}`}
                className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider min-w-[200px]"
              >
                <div className="flex justify-between items-start">
                  <span className="break-words">{getGpuName(gpu) || `GPU ${index + 1}`}</span>
                  {onRemove && (
                    <button
                      onClick={() => onRemove(gpu.id || String(index))}
                      className="ml-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      title="Удалить из сравнения"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {Object.entries(groupedRows).map(([category, rows]) => (
            <React.Fragment key={category}>
              {/* Заголовок категории */}
              <tr className="bg-zinc-50 dark:bg-zinc-800">
                <td 
                  colSpan={gpus.length + 1} 
                  className="px-4 py-2 text-sm font-bold text-zinc-900 dark:text-white"
                >
                  {category}
                </td>
              </tr>
              {/* Строки данных категории */}
              {rows.map((row) => {
                const bestIndices = getBestValueIndices(row, gpus);
                return (
                  <tr key={row.key} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                    <td className="px-4 py-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300 sticky left-0 bg-white dark:bg-zinc-900 z-10">
                      {row.label}
                    </td>
                    {gpus.map((gpu, gpuIndex) => {
                      const value = row.format(null, gpu as GPUFlat);
                      const uniqueKey = gpu.id ? `${row.key}-${gpu.id}` : `${row.key}-${gpuIndex}`;
                      const isBest = bestIndices.includes(gpuIndex);
                      return (
                        <td
                          key={uniqueKey}
                          className={`px-4 py-3 text-sm text-zinc-900 dark:text-white transition-colors ${
                            isBest ? 'bg-green-100 dark:bg-green-900/30' : ''
                          }`}
                        >
                          {value}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Добавляем React import для Fragment
import React from 'react';
