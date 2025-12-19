'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { gsap } from 'gsap';

interface ShuffleTextProps {
  text: string;
  className?: string;
  shuffleDirection?: 'left' | 'right';
  duration?: number;
  ease?: string;
  shuffleTimes?: number;
  stagger?: number;
  delay?: number;
  scrambleCharset?: string;
  onComplete?: () => void;
  specialChars?: { [key: string]: { type: 'interactive', onClick?: () => void, className?: string } };
}

export default function ShuffleText({
  text,
  className = '',
  shuffleDirection = 'right',
  duration = 0.35,
  ease = 'power3.out',
  shuffleTimes = 1,
  stagger = 0.03,
  delay = 0.3,
  scrambleCharset = '!<>_\\/[]{}=+*^?#',
  onComplete,
  specialChars = {}
}: ShuffleTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Функция для запуска волновой анимации
  const startWaveAnimation = useCallback(() => {
    if (!containerRef.current) return;

    // Найдем элемент с буквой "I"
    const waveElements = containerRef.current.querySelectorAll('[data-char="I"]');
    waveElements.forEach(el => {
      el.classList.add('wave-active');
    });
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const chars = text.split('');
    
    // Очистка контейнера
    container.innerHTML = '';
    
    const wrappersRef: HTMLElement[] = [];
    const rolls = Math.max(1, Math.floor(shuffleTimes));
    const rand = (set: string) => set.charAt(Math.floor(Math.random() * set.length)) || '';

    // Создаем обертки для каждого символа
    chars.forEach((char) => {
      // Пропускаем пробелы - они не анимируются
      if (char === ' ') {
        const spaceSpan = document.createElement('span');
        spaceSpan.textContent = ' ';
        spaceSpan.style.display = 'inline-block';
        spaceSpan.style.width = '0.3em';
        container.appendChild(spaceSpan);
        return;
      }

      const wrap = document.createElement('span');
      Object.assign(wrap.style, {
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'baseline',
        minWidth: '0'
      });

      const inner = document.createElement('span');
      Object.assign(inner.style, {
        display: 'inline-block',
        whiteSpace: 'nowrap',
        willChange: 'transform'
      });

      wrap.appendChild(inner);
      container.appendChild(wrap);

      // Временно добавляем символ чтобы измерить ширину
      const tempChar = document.createElement('span');
      tempChar.textContent = char;
      Object.assign(tempChar.style, {
        display: 'inline-block',
        visibility: 'hidden'
      });
      inner.appendChild(tempChar);

      const w = tempChar.getBoundingClientRect().width || 20;
      inner.removeChild(tempChar);

      // Обновляем ширину обертки
      wrap.style.width = w + 'px';

      // Создаем первую копию
      const firstOrig = document.createElement('span');
      firstOrig.textContent = char;
      Object.assign(firstOrig.style, {
        display: 'inline-block',
        width: w + 'px',
        textAlign: 'center'
      });

      // Создаем оригинальный символ
      const origChar = document.createElement('span');
      origChar.textContent = char;
      origChar.setAttribute('data-orig', '1');
      origChar.setAttribute('data-char', char);
      Object.assign(origChar.style, {
        display: 'inline-block',
        width: w + 'px',
        textAlign: 'center'
      });

      // Применяем стили для специальных символов сразу
      const specialCharConfig = specialChars[char];
      if (specialCharConfig && specialCharConfig.type === 'interactive') {
        // Просто голубой цвет
        Object.assign(origChar.style, {
          color: '#3b82f6'
        });
      }

      inner.appendChild(firstOrig);

      // Добавляем случайные символы
      for (let k = 0; k < rolls; k++) {
        const c = document.createElement('span');
        if (scrambleCharset) {
          c.textContent = rand(scrambleCharset);
        } else {
          c.textContent = char;
        }
        Object.assign(c.style, {
          display: 'inline-block',
          width: w + 'px',
          textAlign: 'center'
        });
        inner.appendChild(c);
      }

      inner.appendChild(origChar);

      const steps = rolls + 1;
      let startX = 0;
      let finalX = -steps * w;

      if (shuffleDirection === 'right') {
        // Для right направления меняем порядок
        const firstCopy = inner.firstElementChild;
        const real = inner.lastElementChild;
        if (real) inner.insertBefore(real, inner.firstChild);
        if (firstCopy) inner.appendChild(firstCopy);
        startX = -steps * w;
        finalX = 0;
      }

      gsap.set(inner, { x: startX, force3D: true });

      inner.setAttribute('data-final-x', String(finalX));
      inner.setAttribute('data-start-x', String(startX));

      wrappersRef.push(wrap);
    });

    // Функция для получения всех внутренних полос
    const inners = () => wrappersRef.map(w => w.firstElementChild as HTMLElement);

    // Запускаем анимацию
    const play = () => {
      const strips = inners();
      if (!strips.length) return;

      const tl = gsap.timeline({
        delay,
        onComplete: () => {
          // После завершения анимации заменяем весь контент на правильный текст
          if (containerRef.current) {
            // Для каждого анимированного символа заменяем на правильный
            const animatedElements = containerRef.current.querySelectorAll('[data-orig="1"]');
            animatedElements.forEach((el, index) => {
              // Находим индекс в оригинальном тексте, пропуская пробелы
              let textIndex = 0;
              let animatedIndex = 0;
              for (let i = 0; i < text.length; i++) {
                const char = text[i];
                if (char !== ' ') {
                  if (animatedIndex === index) {
                    textIndex = i;
                    break;
                  }
                  animatedIndex++;
                }
              }

              const char = text[textIndex];
              el.textContent = char;

              // Если символ специальный, добавляем кликабельность и класс для волн
              const specialCharConfig2 = specialChars[char];
              if (specialCharConfig2 && specialCharConfig2.type === 'interactive') {
                (el as HTMLElement).style.cursor = 'pointer';
                (el as HTMLElement).className = 'wave-effect';
                (el as HTMLElement).onclick = () => specialCharConfig2.onClick?.();
              }
            });

            // Запускаем волновую анимацию через 1 секунду
            setTimeout(() => {
              startWaveAnimation();
            }, 1000);
          }
          onComplete?.();
        }
      });

      // Разделяем на четные и нечетные
      const odd = strips.filter((_, i) => i % 2 === 1);
      const even = strips.filter((_, i) => i % 2 === 0);

      const oddTotal = duration + Math.max(0, odd.length - 1) * stagger;
      const evenStart = odd.length ? oddTotal * 0.7 : 0;

      // Анимация нечетных
      if (odd.length) {
        tl.to(
          odd,
          {
            x: (i: number, t: HTMLElement) => parseFloat(t.getAttribute('data-final-x') || '0'),
            duration,
            ease,
            force3D: true,
            stagger
          },
          0
        );
      }

      // Анимация четных
      if (even.length) {
        tl.to(
          even,
          {
            x: (i: number, t: HTMLElement) => parseFloat(t.getAttribute('data-final-x') || '0'),
            duration,
            ease,
            force3D: true,
            stagger
          },
          evenStart
        );
      }
    };

    play();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, duration, stagger, shuffleTimes, delay, shuffleDirection, ease, scrambleCharset, onComplete, specialChars]);

  return (
    <span
      ref={containerRef}
      className={`inline-block ${className}`}
      style={{
        lineHeight: 1.2,
        whiteSpace: 'normal',
        wordWrap: 'break-word'
      }}
    />
  );
}
