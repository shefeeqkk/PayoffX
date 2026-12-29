import { useEffect, useRef, useState } from 'react';
import { formatINR, formatPercent } from '../../lib/format';

interface CountUpProps {
  value: number;
  mode?: 'inr' | 'percent';
  showSign?: boolean;
  durationMs?: number;
  className?: string;
}

export function CountUp({
  value,
  mode = 'inr',
  showSign = false,
  durationMs = 520,
  className = '',
}: CountUpProps) {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const [displayValue, setDisplayValue] = useState(safeTarget);
  const prevValueRef = useRef(safeTarget);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || prevValueRef.current === safeTarget) {
      setDisplayValue(safeTarget);
      prevValueRef.current = safeTarget;
      return;
    }

    const startValue = prevValueRef.current;
    const delta = safeTarget - startValue;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + delta * eased);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayValue(safeTarget);
        prevValueRef.current = safeTarget;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      prevValueRef.current = safeTarget;
    };
  }, [safeTarget, durationMs]);

  const formatted =
    mode === 'inr'
      ? formatINR(displayValue, { showSign })
      : formatPercent(displayValue);

  return <span className={`font-mono tabular-nums ${className}`}>{formatted}</span>;
}
