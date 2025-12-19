'use client';

import { useState, Suspense } from 'react';
import { GPU } from '@/types/gpu';
import GPUAutocomplete from '@/components/GPUAutocomplete';
import ShuffleText from '@/components/ShuffleText';
import dynamic from 'next/dynamic';

// Компонент модального окна
function InfoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Информация о проекте</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>
        <div className="text-gray-700">
          <p className="mb-4">
            Это сайт для сравнения видеокарт с использованием данных из базы GPU.
          </p>
          <p className="mb-4">
            Вы можете выбрать две видеокарты для детального сравнения характеристик.
          </p>
          <p className="text-sm text-gray-500">
            Версия: 1.0.0 | Создано с ❤️
          </p>
        </div>
      </div>
    </div>
  );
}

const Scene3D = dynamic(() => import('@/components/Scene3D'), { 
  ssr: false,
  loading: () => null
});

export default function Home() {
  const [gpu1, setGpu1] = useState<GPU | null>(null);
  const [gpu2, setGpu2] = useState<GPU | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'boolean') return value ? '✓' : '✗';
    if (typeof value === 'object') return 'N/A';
    return String(value);
  };

  // Функция для определения типа сравнения для каждого поля
  const getCompareType = (key: string): 'higher-better' | 'lower-better' | 'none' => {
    const higherBetterKeys = [
      'release_year', 'vram_gb', 'bus_width_bit', 'memory_bandwidth_gbps',
      'fps_1080p', 'fps_1440p', 'fps_4k', 'benchmark_score',
      'cuda_cores', 'tensor_cores', 'rt_cores',
      'ray_tracing', 'dlss', 'fsr'
    ];

    const lowerBetterKeys = [
      'tdp_w', 'psu_recommended_w', 'length_mm', 'msrp_usd',
      'rank_1080p', 'rank_1440p', 'rank_overall'
    ];

    if (higherBetterKeys.includes(key)) return 'higher-better';
    if (lowerBetterKeys.includes(key)) return 'lower-better';
    return 'none';
  };

  // Функция для определения лучших значений
  const getBestIndices = (spec: { key: string }, gpus: (GPU | null)[]): number[] => {
    const compareType = getCompareType(spec.key);
    if (compareType === 'none' || gpus.length < 2) return [];

    const values = gpus.map(gpu => gpu ? gpu[spec.key as keyof GPU] : null);
    const bestIndices: number[] = [];

    if (compareType === 'higher-better') {
      // Для числовых значений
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
      // Для булевых значений
      else if (values.some(v => typeof v === 'boolean')) {
        values.forEach((value, index) => {
          if (value === true) {
            bestIndices.push(index);
          }
        });
      }
    } else if (compareType === 'lower-better') {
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

    return bestIndices;
  };

  const renderComparison = () => {
    if (!gpu1 && !gpu2) {
      return (
        <div className="text-center py-20">
          <div className="inline-block px-6 py-4 bg-white/10 backdrop-blur-md border border-black rounded-xl shadow-lg">
            <p className="text-xl text-black">Выберите видеокарты для сравнения</p>
          </div>
        </div>
      );
    }

    const specs = [
      { label: 'Бренд', key: 'brand' },
      { label: 'Серия', key: 'series' },
      { label: 'Архитектура', key: 'architecture' },
      { label: 'Год выпуска', key: 'release_year' },
      { label: 'Видеопамять (GB)', key: 'vram_gb' },
      { label: 'Тип памяти', key: 'vram_type' },
      { label: 'Шина памяти (bit)', key: 'bus_width_bit' },
      { label: 'Пропускная способность (GB/s)', key: 'memory_bandwidth_gbps' },
      { label: 'FPS 1080p', key: 'fps_1080p' },
      { label: 'FPS 1440p', key: 'fps_1440p' },
      { label: 'FPS 4K', key: 'fps_4k' },
      { label: 'Benchmark Score', key: 'benchmark_score' },
      { label: 'TDP (W)', key: 'tdp_w' },
      { label: 'Рекомендуемый БП (W)', key: 'psu_recommended_w' },
      { label: 'Питание', key: 'power_connectors' },
      { label: 'Ray Tracing', key: 'ray_tracing' },
      { label: 'DLSS', key: 'dlss' },
      { label: 'FSR', key: 'fsr' },
      { label: 'CUDA Cores', key: 'cuda_cores' },
      { label: 'Tensor Cores', key: 'tensor_cores' },
      { label: 'RT Cores', key: 'rt_cores' },
      { label: 'PCI Express', key: 'pcie_version' },
      { label: 'HDMI', key: 'hdmi' },
      { label: 'DisplayPort', key: 'displayport' },
      { label: 'Длина (mm)', key: 'length_mm' },
      { label: 'Слотов', key: 'slot_size' },
      { label: 'MSRP (USD)', key: 'msrp_usd' },
    ];

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-black/30">
              <th className="text-left py-4 px-6 font-medium text-black uppercase text-xs tracking-wider">
                Характеристика
              </th>
              {gpu1 && (
                <th className="text-center py-4 px-6 font-semibold text-black">
                  {gpu1.model || gpu1.id}
                </th>
              )}
              {gpu2 && (
                <th className="text-center py-4 px-6 font-semibold text-black">
                  {gpu2.model || gpu2.id}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {specs.map((spec, index) => {
              const gpus = [gpu1, gpu2].filter(Boolean);
              const bestIndices = getBestIndices(spec, gpus);

              const value1 = gpu1 ? gpu1[spec.key as keyof GPU] : null;
              const value2 = gpu2 ? gpu2[spec.key as keyof GPU] : null;

              // Скрываем строку если оба значения N/A
              if ((!value1 || value1 === 'N/A') && (!value2 || value2 === 'N/A')) {
                return null;
              }

              return (
                <tr
                  key={spec.key}
                  className={`${index % 2 === 0 ? 'bg-black/5' : 'bg-transparent'} hover:bg-black/10 transition-colors`}
                >
                  <td className="py-3 px-6 text-sm font-medium text-black">
                    {spec.label}
                  </td>
                  {gpu1 && (
                    <td className={`py-3 px-6 text-center text-black transition-colors ${
                      bestIndices.includes(0) ? 'bg-green-200/80' : ''
                    }`}>
                      {formatValue(value1)}
                    </td>
                  )}
                  {gpu2 && (
                    <td className={`py-3 px-6 text-center text-black transition-colors ${
                      bestIndices.includes(gpu1 ? 1 : 0) ? 'bg-green-200/80' : ''
                    }`}>
                      {formatValue(value2)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <>
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
      
      <main className="min-h-screen relative overflow-hidden" style={{ zIndex: 10 }}>
        <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-3 tracking-tight">
            <ShuffleText
              text="GPU COMPARISON"
              shuffleDirection="right"
              duration={1.0}
              stagger={0.03}
              shuffleTimes={1}
              delay={0.3}
              ease="power3.out"
              scrambleCharset="!<>_\\/[]{}=+*^?#"
              onComplete={() => console.log('Shuffle animation completed!')}
              specialChars={{
                'I': {
                  type: 'interactive',
                  onClick: () => setIsModalOpen(true),
                  className: 'gradient-text'
                }
              }}
            />
          </h1>
          <div 
            className="text-gray-600 text-lg"
            style={{
              animation: 'slideDown 0.8s ease-out 2s forwards',
              opacity: '0',
              transform: 'translateY(-50px)',
              minHeight: '2rem'
            }}
          >
            Сравните производительность видеокарт
          </div>
        </div>

        {/* Comparison Inputs */}
        <div className="relative z-[9999] max-w-5xl mx-auto mb-12 p-8 bg-white/10 backdrop-blur-md border border-black rounded-2xl shadow-xl">
          <div className="grid md:grid-cols-2 gap-8">
            <GPUAutocomplete
              label="Первая видеокарта"
              value={gpu1}
              onChange={setGpu1}
              placeholder="Начните вводить название..."
            />
            <GPUAutocomplete
              label="Вторая видеокарта"
              value={gpu2}
              onChange={setGpu2}
              placeholder="Начните вводить название..."
            />
          </div>
        </div>

        {/* Comparison Table */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/10 backdrop-blur-md border border-black rounded-2xl shadow-xl overflow-hidden">
            {renderComparison()}
          </div>
        </div>
        </div>
      </main>

      {/* Модальное окно */}
      <InfoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
