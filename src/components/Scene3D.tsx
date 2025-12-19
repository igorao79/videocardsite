'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, Center, PerspectiveCamera } from '@react-three/drei';
import { Suspense, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';

function VideoCard() {
  const { scene } = useGLTF('/videocard.glb');
  const meshRef = useRef<THREE.Group>(null);
  
  // Вычисляем размер модели один раз
  const modelScale = useMemo(() => {
    console.log('✅ Model loaded:', scene);
    
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    console.log('📦 Model size:', size);
    console.log('📏 Max dimension:', maxDim);
    
    // Нормализуем размер модели до 12 единиц (больше!)
    const targetSize = 12;
    const calculatedScale = targetSize / maxDim;
    console.log('🔧 Calculated scale:', calculatedScale);
    console.log('🎯 Final size:', maxDim * calculatedScale);
    
    return calculatedScale;
  }, [scene]);
  
  useEffect(() => {
    // Настройка материалов
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const material = mesh.material as THREE.MeshStandardMaterial;
          material.metalness = 0.9;
          material.roughness = 0.1;
          material.emissive = new THREE.Color(0x333333);
          material.needsUpdate = true;
        }
      }
    });
  }, [scene]);
  
  // Супер медленное вращение модели
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0008;
    }
  });
  
  console.log('🎯 Rendering with scale:', modelScale);
  
  return (
    <group ref={meshRef} position={[0, 2, 0]}>
      <Center>
        <primitive object={scene} scale={modelScale} />
      </Center>
    </group>
  );
}

function LoadingIndicator() {
  return (
    <mesh>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="hotpink" wireframe />
    </mesh>
  );
}

// Кинематографическая анимация с остановками на ключевых ракурсах
function CameraAnimation() {
  const { camera } = useThree();
  const timeRef = useRef(0);
  const initializedRef = useRef(false);
  const currentPositionRef = useRef(new THREE.Vector3());
  const currentTargetRef = useRef(new THREE.Vector3(0, 2.5, 0));
  
  // Ключевые кадры - красивые ракурсы с эффектами приближения
  const keyframes = [
    { angle: 0, radius: 16, height: 4, duration: 4, zoom: 10 },        // Спереди - далеко
    { angle: 0.1, radius: 9, height: 4, duration: 3, zoom: 0 },        // Приближение спереди
    { angle: Math.PI * 0.4, radius: 14, height: 5, duration: 4, zoom: 0 },  // Справа сверху
    { angle: Math.PI * 0.5, radius: 10, height: 3, duration: 3, zoom: 0 },  // Приближение справа
    { angle: Math.PI, radius: 16, height: 3, duration: 4, zoom: 0 },   // Сзади
    { angle: Math.PI * 1.2, radius: 10, height: 4, duration: 3, zoom: 0 }, // Приближение сзади
    { angle: Math.PI * 1.5, radius: 15, height: 6, duration: 4, zoom: 0 }, // Слева сверху
    { angle: Math.PI * 1.7, radius: 9, height: 2.5, duration: 3, zoom: 0 }, // Приближение снизу
  ];
  
  useFrame((state, delta) => {
    // Инициализация начальной позиции камеры
    if (!initializedRef.current) {
      const firstKeyframe = keyframes[0];
      const x = Math.cos(firstKeyframe.angle) * firstKeyframe.radius;
      const z = Math.sin(firstKeyframe.angle) * firstKeyframe.radius;
      camera.position.set(x, firstKeyframe.height, z);
      currentPositionRef.current.set(x, firstKeyframe.height, z);
      camera.lookAt(0, 2.5, 0);
      initializedRef.current = true;
    }
    
    timeRef.current += delta;
    
    // Общая длительность всех кадров + время на переходы
    const totalDuration = keyframes.reduce((sum, kf) => sum + kf.duration, 0);
    const transitionDuration = 1.5; // 1.5 секунды на плавный переход
    const cycleDuration = totalDuration + keyframes.length * transitionDuration;
    
    const timeInCycle = timeRef.current % cycleDuration;
    
    let accumulatedTime = 0;
    let targetKeyframe = keyframes[0];
    let nextKeyframe = keyframes[1];
    let blendFactor = 0;
    
    // Находим текущий и следующий ключевой кадр
    for (let i = 0; i < keyframes.length; i++) {
      const kf = keyframes[i];
      const nextKf = keyframes[(i + 1) % keyframes.length];
      
      if (timeInCycle < accumulatedTime + kf.duration) {
        // Находимся на этом кадре (статично)
        targetKeyframe = kf;
        nextKeyframe = kf;
        blendFactor = 0;
        break;
      } else if (timeInCycle < accumulatedTime + kf.duration + transitionDuration) {
        // Переход к следующему кадру
        targetKeyframe = kf;
        nextKeyframe = nextKf;
        blendFactor = (timeInCycle - accumulatedTime - kf.duration) / transitionDuration;
        break;
      }
      
      accumulatedTime += kf.duration + transitionDuration;
    }
    
    // Плавная интерполяция между ключевыми кадрами (smooth easing)
    const smoothBlend = blendFactor < 0.5 
      ? 2 * blendFactor * blendFactor 
      : 1 - Math.pow(-2 * blendFactor + 2, 2) / 2;
    
    const angle = THREE.MathUtils.lerp(targetKeyframe.angle, nextKeyframe.angle, smoothBlend);
    const radius = THREE.MathUtils.lerp(targetKeyframe.radius, nextKeyframe.radius, smoothBlend);
    const height = THREE.MathUtils.lerp(targetKeyframe.height, nextKeyframe.height, smoothBlend);
    
    // Эффект zoom - небольшое покачивание вперед-назад для живости
    const zoomEffect = Math.sin(timeRef.current * 0.3) * 0.5;
    
    // Целевая позиция камеры с эффектом zoom
    const effectiveRadius = radius + zoomEffect;
    const targetX = Math.cos(angle) * effectiveRadius;
    const targetZ = Math.sin(angle) * effectiveRadius;
    const targetPosition = new THREE.Vector3(targetX, height, targetZ);
    
    // Плавная интерполяция текущей позиции к целевой (медленнее = плавнее)
    currentPositionRef.current.lerp(targetPosition, 0.03);
    camera.position.copy(currentPositionRef.current);
    
    // Камера смотрит на модель с небольшим смещением для динамики
    const lookAtY = 2.5 + Math.sin(timeRef.current * 0.2) * 0.3;
    currentTargetRef.current.y = lookAtY;
    camera.lookAt(currentTargetRef.current);
  });
  
  return null;
}

export default function Scene3D() {
  
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-200/40 via-slate-300/30 to-gray-200/40" style={{ zIndex: 0 }}>
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
        onCreated={() => {
          console.log('🎨 Canvas created');
        }}
      >
        <PerspectiveCamera makeDefault position={[12, 4, 12]} fov={60} />

          <Suspense fallback={<LoadingIndicator />}>
            {/* Светло-серый фон сцены */}
            <color attach="background" args={['#e2e8f0']} />
            <fog attach="fog" args={['#e2e8f0', 30, 100]} />
            
            {/* Яркое освещение */}
            <ambientLight intensity={2} />
            <hemisphereLight intensity={1.2} groundColor="#ffffff" />
            <directionalLight position={[5, 10, 5]} intensity={3} castShadow />
            <directionalLight position={[-5, 10, -5]} intensity={2} />
            <pointLight position={[0, 5, 0]} intensity={2} />
            <pointLight position={[10, 2, 0]} intensity={1.5} />
            
            <VideoCard />
            
            {/* Кинематографическая анимация камеры */}
            <CameraAnimation />
            
            <Environment preset="warehouse" />
          </Suspense>
      </Canvas>
    </div>
  );
}

