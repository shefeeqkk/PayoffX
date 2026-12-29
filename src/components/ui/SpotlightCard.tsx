import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { useCallback, useRef } from 'react';

export type SpotlightTone = 'indigo' | 'amber' | 'emerald' | 'rose' | 'neutral';

const TONE_VARS: Record<SpotlightTone, { spot: string; border: string }> = {
  indigo: {
    spot: 'rgba(99, 102, 241, 0.08)',
    border: 'rgba(99, 102, 241, 0.34)',
  },
  amber: {
    spot: 'rgba(245, 158, 11, 0.08)',
    border: 'rgba(245, 158, 11, 0.32)',
  },
  emerald: {
    spot: 'rgba(16, 185, 129, 0.08)',
    border: 'rgba(16, 185, 129, 0.34)',
  },
  rose: {
    spot: 'rgba(244, 63, 94, 0.08)',
    border: 'rgba(244, 63, 94, 0.34)',
  },
  neutral: {
    spot: 'rgba(15, 23, 42, 0.04)',
    border: 'rgba(148, 163, 184, 0.45)',
  },
};

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  tone?: SpotlightTone;
}

export function SpotlightCard({
  children,
  className = '',
  tone = 'indigo',
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }, []);

  const vars = TONE_VARS[tone];
  const style = {
    '--spot-color': vars.spot,
    '--spot-border': vars.border,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      style={style}
      className={`spotlight-card rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] transition-colors duration-300 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#121215]/90 dark:shadow-none dark:backdrop-blur-md dark:hover:border-white/[0.14] ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
