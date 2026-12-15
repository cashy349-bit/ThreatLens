import { useEffect, useState } from 'react';
import type { Category } from '../types';

const STROKE: Record<Category, [string, string]> = {
  low: ['#34d399', '#059669'],
  medium: ['#fbbf24', '#d97706'],
  high: ['#fb923c', '#ea580c'],
  critical: ['#f87171', '#dc2626'],
};

export function ScoreRing({ score, category, size = 148 }: { score: number; category: Category; size?: number }) {
  const stroke = size > 100 ? 11 : 8;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score));
  const offset = circ - (pct / 100) * circ;
  const gradId = `grad-${category}-${size}`;
  const [c1, c2] = STROKE[category];

  const [anim, setAnim] = useState(0);
  useEffect(() => {
    setAnim(0);
    const id = setTimeout(() => setAnim(pct), 50);
    return () => clearTimeout(id);
  }, [pct]);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={`url(#${gradId})`} strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={circ - (anim / 100) * circ}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`mono font-bold leading-none ${size > 100 ? 'text-3xl' : 'text-2xl'}`}>{score}</span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{category}</span>
      </div>
    </div>
  );
}
