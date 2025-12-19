'use client';

import { GPU } from '@/types/gpu';
import { formatNumber, getGpuName } from '@/lib/utils';
import { GPUFlat } from '@/types/gpu';

interface GPUTableProps {
  gpus: GPU[];
  onSelectGpu?: (gpu: GPU) => void;
  selectedGpus?: string[];
}

export default function GPUTable({ gpus, onSelectGpu, selectedGpus = [] }: GPUTableProps) {
  if (gpus.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-600 dark:text-zinc-400">
        <p className="text-xl">Видеокарты не найдены</p>
        <p className="mt-2">Попробуйте изменить фильтры поиска</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-white dark:bg-zinc-900 shadow-lg rounded-lg overflow-hidden">
        <thead className="bg-zinc-100 dark:bg-zinc-800">
          <tr>
            {onSelectGpu && (
              <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                Выбрать
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Модель
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Бренд
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Память
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              FPS 1080p
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Benchmark
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              TDP
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Цена
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {gpus.map((gpu) => {
            const isSelected = selectedGpus.includes(gpu.id);
            const gpuFlat = gpu as unknown as GPUFlat;
            return (
              <tr
                key={gpu.id}
                className={`hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors ${
                  isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                }`}
              >
                {onSelectGpu && (
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectGpu(gpu)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                )}
                <td className="px-4 py-4">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {getGpuName(gpu)}
                  </div>
                  {gpu.series && (
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {gpu.series}
                    </div>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold px-2 py-1 rounded">
                    {gpu.brand}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-zinc-900 dark:text-white">
                  {gpuFlat.vram_gb ? (
                    <>
                      <div className="font-semibold">
                        {gpuFlat.vram_gb} GB
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        {gpuFlat.vram_type || 'N/A'}
                      </div>
                      {gpuFlat.memory_bandwidth_gbps && (
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {gpuFlat.memory_bandwidth_gbps} GB/s
                        </div>
                      )}
                    </>
                  ) : (
                    'N/A'
                  )}
                </td>
                <td className="px-4 py-4 text-sm text-zinc-900 dark:text-white">
                  {gpuFlat.fps_1080p ? `${gpuFlat.fps_1080p} FPS` : 'N/A'}
                </td>
                <td className="px-4 py-4 text-sm text-zinc-900 dark:text-white">
                  {gpuFlat.benchmark_score ? formatNumber(gpuFlat.benchmark_score) : 'N/A'}
                </td>
                <td className="px-4 py-4 text-sm text-zinc-900 dark:text-white">
                  {gpuFlat.tdp_w ? `${gpuFlat.tdp_w} W` : 'N/A'}
                </td>
                <td className="px-4 py-4 text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {gpuFlat.msrp_usd ? `$${gpuFlat.msrp_usd}` : 'N/A'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

