import React from 'react';

export interface EqCurveDisplayProps {
  bands: number[];
  preamp?: number;
  min?: number;
  max?: number;
  enabled?: boolean;
  className?: string;
}

export const EqCurveDisplay: React.FC<EqCurveDisplayProps> = ({
  bands,
  preamp = 0,
  min = -12,
  max = 12,
  enabled = true,
  className = '',
}) => {
  const width = 140;
  const height = 22;
  const span = Math.max(1, max - min);

  const points = bands.map((val, idx) => {
    const x = bands.length <= 1 ? width / 2 : (idx / (bands.length - 1)) * (width - 8) + 4;
    const effective = Math.min(max, Math.max(min, val + preamp * 0.35));
    const norm = (effective - min) / span;
    const y = height - 3 - norm * (height - 6);
    return { x, y };
  });

  const pathData = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const midY = height / 2;

  return (
    <div className={`wc-eq-curve ${className}`.trim()} aria-hidden="true">
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <line
          x1="0"
          y1={midY}
          x2={width}
          y2={midY}
          stroke="var(--wc-eq-curve-grid, rgba(45, 78, 128, 0.35))"
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />
        {points.length > 0 && (
          <path
            d={pathData}
            fill="none"
            stroke={enabled ? 'var(--wc-eq-curve-stroke, #1f54ab)' : 'var(--wc-eq-curve-muted, #6e8197)'}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
};
