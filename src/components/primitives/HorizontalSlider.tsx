import React, { useCallback, useRef, useState } from 'react';

export interface HorizontalSliderProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
  showFill?: boolean;
  disabled?: boolean;
  thumbWidth?: number;
  'aria-label'?: string;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

const snapStep = (raw: number, min: number, max: number, step: number) => {
  const stepped = Math.round((raw - min) / step) * step + min;
  return Number(clamp(stepped, min, max).toFixed(4));
};

export const HorizontalSlider: React.FC<HorizontalSliderProps> = ({
  value: controlledValue,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  showFill = true,
  disabled = false,
  thumbWidth = 16,
  'aria-label': ariaLabel = 'Slider',
  title,
  className = '',
  style,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const commit = useCallback(
    (nextVal: number) => {
      if (controlledValue === undefined) setInternalValue(nextVal);
      onChange?.(nextVal);
    },
    [controlledValue, onChange]
  );

  const ratio = max === min ? 0 : clamp((value - min) / (max - min), 0, 1);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current || disabled) return;
      const rect = trackRef.current.getBoundingClientRect();
      const rawRatio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      commit(snapStep(min + rawRatio * (max - min), min, max, step));
    },
    [commit, disabled, max, min, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    setDragging(true);
    updateFromClientX(e.clientX);

    const handleMove = (ev: PointerEvent) => updateFromClientX(ev.clientX);
    const handleUp = () => {
      setDragging(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    let next = value;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = value + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = value - step;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    else return;

    e.preventDefault();
    commit(Number(clamp(next, min, max).toFixed(4)));
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-disabled={disabled || undefined}
      title={title}
      className={`wc-hslider ${dragging ? 'wc-hslider--dragging' : ''} ${disabled ? 'wc-hslider--disabled' : ''} ${className}`.trim()}
      style={style}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <div className="wc-hslider__track">
        {showFill && (
          <div
            className="wc-hslider__fill"
            style={{ width: `${ratio * 100}%` }}
          />
        )}
      </div>
      <div
        className="wc-hslider__thumb"
        style={{
          left: `calc(${ratio * 100}% + ${(0.5 - ratio) * thumbWidth}px)`,
          width: thumbWidth,
        }}
      />
    </div>
  );
};

/* ---------- Dual-Thumb RangeSlider ---------- */
export interface RangeSliderProps {
  value: [number, number];
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: [number, number]) => void;
  disabled?: boolean;
  thumbWidth?: number;
  'aria-label': string;
  className?: string;
}

export const RangeSlider: React.FC<RangeSliderProps> = ({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  disabled = false,
  thumbWidth = 14,
  'aria-label': ariaLabel,
  className = '',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<0 | 1 | null>(null);

  const low = Math.min(value[0], value[1]);
  const high = Math.max(value[0], value[1]);
  const span = Math.max(1, max - min);
  const lowRatio = clamp((low - min) / span, 0, 1);
  const highRatio = clamp((high - min) / span, 0, 1);

  const updateThumbFromX = (idx: 0 | 1, clientX: number) => {
    if (!trackRef.current || disabled) return;
    const rect = trackRef.current.getBoundingClientRect();
    const rawRatio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const nextVal = snapStep(min + rawRatio * span, min, max, step);
    if (idx === 0) {
      onChange([Math.min(nextVal, high), high]);
    } else {
      onChange([low, Math.max(nextVal, low)]);
    }
  };

  const startDrag = (idx: 0 | 1, e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setDraggingIdx(idx);
    updateThumbFromX(idx, e.clientX);

    const onMove = (ev: PointerEvent) => updateThumbFromX(idx, ev.clientX);
    const onUp = () => {
      setDraggingIdx(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current || disabled) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickVal = min + clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1) * span;
    const nearestIdx: 0 | 1 = Math.abs(clickVal - low) <= Math.abs(clickVal - high) ? 0 : 1;
    startDrag(nearestIdx, e);
  };

  const handleThumbKeyDown = (idx: 0 | 1, e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const curr = idx === 0 ? low : high;
    let next = curr;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = curr + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = curr - step;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    else return;
    e.preventDefault();
    const snapped = Number(clamp(next, min, max).toFixed(4));
    onChange(idx === 0 ? [Math.min(snapped, high), high] : [low, Math.max(snapped, low)]);
  };

  return (
    <div
      ref={trackRef}
      className={`wc-hslider ${draggingIdx !== null ? 'wc-hslider--dragging' : ''} ${disabled ? 'wc-hslider--disabled' : ''} ${className}`.trim()}
      onPointerDown={handleTrackPointerDown}
    >
      <div className="wc-hslider__track">
        <div
          className="wc-hslider__fill"
          style={{
            left: `${lowRatio * 100}%`,
            width: `${(highRatio - lowRatio) * 100}%`,
          }}
        />
      </div>
      {([0, 1] as const).map((idx) => {
        const curr = idx === 0 ? low : high;
        const r = idx === 0 ? lowRatio : highRatio;
        return (
          <div
            key={idx}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={`${ariaLabel} ${idx === 0 ? 'minimum' : 'maximum'}`}
            aria-valuemin={idx === 0 ? min : low}
            aria-valuemax={idx === 0 ? high : max}
            aria-valuenow={curr}
            aria-disabled={disabled || undefined}
            className="wc-hslider__thumb"
            style={{
              left: `calc(${r * 100}% + ${(0.5 - r) * thumbWidth}px)`,
              width: thumbWidth,
              pointerEvents: 'auto',
            }}
            onPointerDown={(e) => startDrag(idx, e)}
            onKeyDown={(e) => handleThumbKeyDown(idx, e)}
          />
        );
      })}
    </div>
  );
};
