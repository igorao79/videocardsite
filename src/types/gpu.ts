// Плоская структура GPU (как приходит от вашего API)
export interface GPUFlat {
  id: string;
  name?: string;
  model?: string;
  brand: string;
  series?: string;
  architecture?: string;
  release_year?: number;
  
  // Производительность (плоские поля)
  fps_1080p?: number;
  fps_1440p?: number;
  fps_4k?: number;
  benchmark_score?: number;
  
  // Память (плоские поля)
  vram_gb?: number;
  vram_type?: string;
  bus_width_bit?: number;
  memory_bandwidth_gbps?: number;
  
  // Энергопотребление (плоские поля)
  tdp_w?: number;
  psu_recommended_w?: number;
  power_connectors?: string;
  
  // Технологии (плоские поля)
  ray_tracing?: boolean;
  dlss?: boolean;
  fsr?: boolean;
  xe_ss?: boolean;
  cuda_cores?: number;
  tensor_cores?: number;
  rt_cores?: number;
  
  // Интерфейсы (плоские поля)
  pcie_version?: string;
  hdmi?: string;
  displayport?: string;
  
  // Габариты (плоские поля)
  length_mm?: number;
  slot_size?: number;
  
  // Цена и рейтинг (плоские поля)
  msrp_usd?: number;
  rank_1080p?: number;
  rank_1440p?: number;
  rank_overall?: number;
}

// Типы данных для GPU API (с вложенными объектами - старый формат)
export interface GPU extends GPUFlat {
  id: string;
  name?: string;
  model?: string; // Некоторые API используют model вместо name
  brand: string;
  series?: string;
  architecture?: string;
  release_year?: number;
  
  // 🎮 Производительность
  performance?: {
    fps_1080p?: number;
    fps_1440p?: number;
    fps_4k?: number;
    benchmark_score?: number;
    gaming?: number;
    rendering?: number;
    mining?: number;
    ai?: number;
  };
  
  // 💾 Память
  memory?: {
    vram_gb?: number;
    vram_type?: string;
    bus_width_bit?: number;
    memory_bandwidth_gbps?: number;
    // Старый формат для совместимости
    size?: number;
    type?: string;
    bandwidth?: number;
    bus?: number;
  };
  
  // ⚡ Энергопотребление
  power?: {
    tdp_w?: number;
    psu_recommended_w?: number;
    power_connectors?: string;
  };
  
  // 🧠 Технологии
  technologies?: {
    ray_tracing?: boolean;
    dlss?: boolean;
    fsr?: boolean;
    xe_ss?: boolean;
    cuda_cores?: number;
    tensor_cores?: number;
    rt_cores?: number;
  };
  
  // 🔌 Интерфейсы
  interfaces?: {
    pcie_version?: string;
    hdmi?: string;
    displayport?: string;
  };
  
  // 📐 Габариты
  dimensions?: {
    length_mm?: number;
    slot_size?: number;
    width?: number;
    slots?: number;
  };
  
  // 💰 Цена и рейтинг
  pricing?: {
    msrp_usd?: number;
    rank_1080p?: number;
    rank_1440p?: number;
    rank_overall?: number;
  };
  
  // Старые поля для совместимости
  cudaCores?: number;
  tensorCores?: number;
  rtCores?: number;
  baseClock?: number;
  boostClock?: number;
  tdp?: number;
  ports?: string[];
  pciExpress?: string;
  price?: number;
  msrp?: number;
}

export interface GPUFilter {
  brand?: string[];
  series?: string[];
  minPrice?: number;
  maxPrice?: number;
  minMemory?: number;
  maxMemory?: number;
  minTdp?: number;
  maxTdp?: number;
  search?: string;
}

export interface GPUComparison {
  gpus: GPU[];
  winner?: string;
  differences: Record<string, unknown>;
}

export interface APIResponse<T> {
  data: T;
  total?: number;
  page?: number;
  limit?: number;
}

