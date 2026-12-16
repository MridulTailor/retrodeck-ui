import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChromeScrollbar } from './ChromeScrollbar';
import { PillToggle } from './PillToggle';

/* ---------- Separator ---------- */
export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  className?: string;
}

export const Separator: React.FC<SeparatorProps> = ({
  orientation = 'horizontal',
  decorative = true,
  className = '',
}) => (
  <hr
    role={decorative ? 'none' : 'separator'}
    aria-orientation={decorative ? undefined : orientation}
    className={`wc-separator wc-separator--${orientation} ${className}`.trim()}
  />
);

/* ---------- Progress ---------- */
export interface ProgressProps {
  value: number;
  max?: number;
  segmented?: boolean;
  'aria-label'?: string;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  segmented = false,
  'aria-label': ariaLabel = 'Progress',
  className = '',
}) => {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`wc-progress ${segmented ? 'wc-progress--segmented' : ''} ${className}`.trim()}
    >
      <div className="wc-progress__indicator" style={{ width: `${pct}%` }} />
    </div>
  );
};

/* ---------- ToggleGroup ---------- */
export interface ToggleGroupOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface ToggleGroupProps {
  type?: 'single' | 'multiple';
  value: string | string[];
  onValueChange: (next: string | string[]) => void;
  options: ToggleGroupOption[];
  'aria-label'?: string;
  className?: string;
}

export const ToggleGroup: React.FC<ToggleGroupProps> = ({
  type = 'single',
  value,
  onValueChange,
  options,
  'aria-label': ariaLabel = 'Toggle group',
  className = '',
}) => {
  const isSelected = (optVal: string) =>
    Array.isArray(value) ? value.includes(optVal) : value === optVal;

  const handleToggle = (optVal: string) => {
    if (type === 'single') {
      onValueChange(optVal);
      return;
    }
    const list = Array.isArray(value) ? value : value ? [value] : [];
    const next = list.includes(optVal)
      ? list.filter((v) => v !== optVal)
      : [...list, optVal];
    onValueChange(next);
  };

  return (
    <div role="group" aria-label={ariaLabel} className={`wc-togglegroup ${className}`.trim()}>
      {options.map((opt) => (
        <PillToggle
          key={opt.value}
          active={isSelected(opt.value)}
          disabled={opt.disabled}
          title={opt.title}
          onChange={() => handleToggle(opt.value)}
        >
          {opt.label}
        </PillToggle>
      ))}
    </div>
  );
};

/* ---------- ScrollArea ---------- */
export interface ScrollAreaProps {
  height?: number;
  className?: string;
  children: React.ReactNode;
}

export const ScrollArea: React.FC<ScrollAreaProps> = ({
  height = 110,
  className = '',
  children,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState({
    scrollTop: 0,
    scrollHeight: 100,
    clientHeight: 100,
  });

  const syncMetrics = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    setMetrics({
      scrollTop: el.scrollTop,
      scrollHeight: el.scrollHeight || height,
      clientHeight: el.clientHeight || height,
    });
  }, [height]);

  useEffect(() => {
    syncMetrics();
  }, [children, height, syncMetrics]);

  const handleScrollTo = (nextTop: number) => {
    if (!viewportRef.current) return;
    viewportRef.current.scrollTop = nextTop;
    syncMetrics();
  };

  return (
    <div className={`wc-scrollarea ${className}`.trim()}>
      <div
        ref={viewportRef}
        className="wc-scrollarea__viewport"
        style={{ height }}
        onScroll={syncMetrics}
      >
        {children}
      </div>
      <ChromeScrollbar
        scrollTop={metrics.scrollTop}
        scrollHeight={metrics.scrollHeight}
        clientHeight={metrics.clientHeight}
        onScrollTo={handleScrollTo}
      />
    </div>
  );
};

/* ---------- AspectRatio ---------- */
export interface AspectRatioProps {
  ratio?: number;
  framed?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const AspectRatio: React.FC<AspectRatioProps> = ({
  ratio = 16 / 9,
  framed = true,
  className = '',
  children,
}) => (
  <div
    className={`wc-aspect-ratio ${framed ? 'wc-aspect-ratio--framed' : ''} ${className}`.trim()}
    style={{ paddingBottom: `${100 / Math.max(0.01, ratio)}%` }}
  >
    <div className="wc-aspect-ratio__inner">{children}</div>
  </div>
);

/* ---------- Avatar ---------- */
export interface AvatarProps {
  src?: string;
  alt: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg';
  status?: 'online' | 'offline';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  fallback,
  size = 'md',
  status,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const initials =
    fallback ??
    alt
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

  return (
    <span className={`wc-avatar wc-avatar--${size} ${className}`.trim()} role="img" aria-label={alt}>
      {src && !imgFailed ? (
        <img
          src={src}
          alt={alt}
          className="wc-avatar__img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="wc-avatar__fallback">{initials || '?'}</span>
      )}
      {status && (
        <span
          className={`wc-led wc-avatar__status ${status === 'online' ? 'wc-led--on' : ''}`}
          aria-hidden="true"
        />
      )}
    </span>
  );
};
