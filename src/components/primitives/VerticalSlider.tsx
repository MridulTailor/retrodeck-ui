import React, { useCallback, useRef, useState } from 'react';

export interface VerticalSliderProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
  label?: string;
  height?: number;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

export const VerticalSlider: React.FC<VerticalSliderProps> = ({
  value: controlledValue,
  defaultValue = 0,
  min = -12,
  max = 12,
  step = 0.5,
  onChange,
  label,
  height = 66,
  disabled = false,
  'aria-label': ariaLabel = 'Slider',
  className = '',
  style,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const ratio = max === min ? 0.5 : clamp((value - min) / (max - min), 0, 1);

  const commit = useCallback(
    (nextVal: number) => {
      if (controlledValue === undefined) setInternalValue(nextVal);
      onChange?.(nextVal);
    },
    [controlledValue, onChange]
  );

  const updateFromClientY = useCallback(
    (clientY: number) => {
      if (!bodyRef.current || disabled) return;
      const rect = bodyRef.current.getBoundingClientRect();
      const pad = 6;
      const usable = Math.max(1, rect.height - pad * 2);
      const rawRatio = clamp(1 - (clientY - (rect.top + pad)) / usable, 0, 1);
      const rawValue = min + rawRatio * (max - min);
      const stepped = Math.round((rawValue - min) / step) * step + min;
      commit(Number(clamp(stepped, min, max).toFixed(4)));
    },
    [commit, disabled, max, min, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    updateFromClientY(e.clientY);

    const handleMove = (ev: PointerEvent) => updateFromClientY(ev.clientY);
    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    const midpoint = Number(((min + max) / 2).toFixed(4));
    commit(midpoint);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    let next = value;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') next = value + step;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') next = value - step;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    else return;
    e.preventDefault();
    commit(Number(clamp(next, min, max).toFixed(4)));
  };

  const usablePercent = ratio * 82 + 9;

  return (
    <div className={`wc-vslider ${className}`.trim()} style={style}>
      <div
        ref={bodyRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-orientation="vertical"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-disabled={disabled || undefined}
        className="wc-vslider__body"
        style={{ height }}
        onPointerDown={handlePointerDown}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        title={`${label ?? ariaLabel}: ${value > 0 ? `+${value}` : value}`}
      >
        <div className="wc-vslider__groove">
          <div className="wc-vslider__fill" style={{ height: `${ratio * 100}%` }} />
        </div>
        <div className="wc-vslider__dotted" />
        <div
          className="wc-vslider__thumb"
          style={{ bottom: `${usablePercent}%` }}
        />
      </div>
      {label && <span className="wc-vslider__label">{label}</span>}
    </div>
  );
};
