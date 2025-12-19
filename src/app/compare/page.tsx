'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { GPU } from '@/types/gpu';
import { gpuApi } from '@/lib/api';
import { getGpuName } from '@/lib/utils';
import GPUComparisonTable from '@/components/GPUComparisonTable';
import Link from 'next/link';

function CompareContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [gpus, setGpus] = useState<GPU[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const idsParam = searchParams.get('ids');
    if (!idsParam) {
      router.push('/');
      return;
    }

    const ids = idsParam.split(',').filter(Boolean);
    if (ids.length < 2) {
      setError('Необходимо выбрать минимум 2 видеокарты для сравнения');
      setLoading(false);
      return;
    }

    loadGpus(ids);
  }, [searchParams, router]);

  const loadGpus = async (ids: string[]) => {
    try {
      setLoading(true);
      const gpuPromises = ids.map((id) => gpuApi.getGpuById(id));
      const gpusData = await Promise.all(gpuPromises);
      
      // Проверяем, что данные валидны
      const validGpus = gpusData.filter(gpu => gpu && (gpu.id || gpu.name || gpu.model));
      
      if (validGpus.length === 0) {
        setError('Не удалось загрузить данные видеокарт. Проверьте, что API возвращает корректные данные.');
        return;
      }
      
      setGpus(validGpus);
      setError(null);
    } catch (err) {
      console.error('Failed to load GPUs:', err);
      setError('Не удалось загрузить данные видеокарт. Проверьте подключение к API.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = (gpuId: string) => {
    const remainingGpus = gpus.filter((gpu) => gpu.id !== gpuId);
    
    if (remainingGpus.length < 2) {
      router.push('/');
      return;
    }

    const newIds = remainingGpus.map((gpu) => gpu.id).join(',');
    router.push(`/compare?ids=${newIds}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Загрузка данных...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-4">
            Ошибка
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">{error}</p>
          <Link
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Вернуться назад
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      {/* Header */}
      <header className="bg-white dark:bg-zinc-900 shadow-md sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <Link
                href="/"
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-semibold mb-2 inline-block"
              >
                ← Вернуться к списку
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
                Сравнение видеокарт
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Сравниваем {gpus.length} видеокарт
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {gpus.map((gpu) => (
            <div
              key={gpu.id}
              className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-6 border-2 border-blue-500"
            >
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">
                {getGpuName(gpu)}
              </h3>
              <div className="flex gap-2 mb-4">
                <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold px-2 py-1 rounded">
                  {gpu.brand}
                </span>
                {gpu.series && (
                  <span className="inline-block bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs font-semibold px-2 py-1 rounded">
                    {gpu.series}
                  </span>
                )}
              </div>
              {gpu.price && (
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-4">
                  {new Intl.NumberFormat('ru-RU', {
                    style: 'currency',
                    currency: 'RUB',
                    maximumFractionDigits: 0,
                  }).format(gpu.price)}
                </div>
              )}
              <button
                onClick={() => handleRemove(gpu.id)}
                className="w-full bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 text-red-700 dark:text-red-200 font-semibold py-2 px-4 rounded transition-colors"
              >
                Удалить из сравнения
              </button>
            </div>
          ))}
        </div>

        {/* Detailed Comparison Table */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-4 sm:p-6 mb-8">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">
            Детальное сравнение
          </h2>
          <GPUComparisonTable gpus={gpus} onRemove={handleRemove} />
        </div>

        {/* Performance Insights */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-4">Как выбрать?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">🎮 Для игр</h3>
              <p className="text-sm text-white/90">
                Обратите внимание на частоту Boost Clock, объем и тип видеопамяти.
                Для игр в 4K рекомендуется минимум 10GB GDDR6X.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">🎨 Для рендеринга</h3>
              <p className="text-sm text-white/90">
                Важны CUDA Cores и Tensor Cores для AI-ускорения.
                Больше видеопамяти позволит работать с более сложными сценами.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">⚡ TDP и охлаждение</h3>
              <p className="text-sm text-white/90">
                Убедитесь, что ваш блок питания поддерживает TDP видеокарты.
                Добавьте 20% запас для стабильной работы системы.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">💰 Цена/производительность</h3>
              <p className="text-sm text-white/90">
                Сравните цену за единицу производительности.
                Иногда средний сегмент дает лучшее соотношение цены и качества.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors shadow-lg"
          >
            Выбрать другие видеокарты
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black text-zinc-400 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p>© 2024 GPU Comparison. Все данные предоставлены в информационных целях.</p>
        </div>
      </footer>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-zinc-600 dark:text-zinc-400">Загрузка...</p>
          </div>
        </div>
      }
    >
      <CompareContent />
    </Suspense>
  );
}

