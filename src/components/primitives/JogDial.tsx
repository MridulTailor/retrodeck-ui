import React, { useMemo, useRef, useState } from 'react';
import { playPlasticClick } from './plasticSound';
import { useRetroDeckPreferences } from './Theme';

export interface JogDialProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unitsPerRevolution?: number;
  onChange?: (value: number) => void;
  size?: number;
  ticks?: number;
  label?: React.ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function quantize(val: number, min: number, max: number, step: number) {
  const safeStep = step > 0 ? step : 1;
  const snapped = Math.round((val - min) / safeStep) * safeStep + min;
  const precision = safeStep < 1 ? String(safeStep).split('.')[1]?.length ?? 2 : 0;
  return Number(clamp(snapped, min, max).toFixed(precision));
}

/**
 * Tactile rotary jog/scrub dial supporting angular pointer drag, mouse wheel,
 * and keyboard arrow/page controls. Pairs with dot-matrix counters for frame
 * or timeline scrubbing.
 */
export const JogDial: React.FC<JogDialProps> = ({
  value: controlledValue,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  unitsPerRevolution,
  onChange,
  size = 58,
  ticks = 24,
  label,
  disabled = false,
  'aria-label': ariaLabel = 'Jog dial',
  title,
  className = '',
  style,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const wellRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const { soundEffects } = useRetroDeckPreferences();

  const commit = (nextVal: number) => {
    if (nextVal !== value && soundEffects) {
      playPlasticClick('detent');
    }
    if (controlledValue === undefined) setInternalValue(nextVal);
    onChange?.(nextVal);
  };

  const safeSpan = Math.max(1e-6, max - min);
  const unitsPerTurn = unitsPerRevolution ?? Math.max(10, safeSpan / 1.5);
  const clampedValue = clamp(value, min, max);
  const angleDeg = ((clampedValue - min) / unitsPerTurn) * 360;

  const tickAngles = useMemo(
    () => Array.from({ length: Math.max(0, ticks) }, (_, i) => (i / Math.max(1, ticks)) * 360),
    [ticks]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !wellRef.current) return;
    e.preventDefault();
    wellRef.current.focus();
    setDragging(true);

    const rect = wellRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let prevAngle = Math.atan2(e.clientY - cy, e.clientX - cx);
    let accumulatedUnits = 0;
    const startValue = clampedValue;
    const startY = e.clientY;
    const radiusFromCenter = Math.hypot(e.clientX - cx, e.clientY - cy);
    const useVerticalDrag = radiusFromCenter < Math.max(6, rect.width * 0.14);

    e.currentTarget.setPointerCapture?.(e.pointerId);

    const onMove = (ev: PointerEvent) => {
      if (useVerticalDrag) {
        const delta = ((startY - ev.clientY) / 140) * unitsPerTurn;
        commit(quantize(startValue + delta, min, max, step));
        return;
      }

      const nextAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
      let deltaRad = nextAngle - prevAngle;
      if (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
      if (deltaRad < -Math.PI) deltaRad += Math.PI * 2;
      prevAngle = nextAngle;

      accumulatedUnits += (deltaRad / (Math.PI * 2)) * unitsPerTurn;
      commit(quantize(startValue + accumulatedUnits, min, max, step));
    };

    const onUp = () => {
      setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (disabled) return;
    const dir = e.deltaY > 0 ? -1 : e.deltaY < 0 ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    commit(quantize(clampedValue + dir * step, min, max, step));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const pageStep = step * 10;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        commit(quantize(clampedValue + step, min, max, step));
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        commit(quantize(clampedValue - step, min, max, step));
        break;
      case 'PageUp':
        e.preventDefault();
        commit(quantize(clampedValue + pageStep, min, max, step));
        break;
      case 'PageDown':
        e.preventDefault();
        commit(quantize(clampedValue - pageStep, min, max, step));
        break;
      case 'Home':
        e.preventDefault();
        commit(min);
        break;
      case 'End':
        e.preventDefault();
        commit(max);
        break;
      default:
        break;
    }
  };

  return (
    <div
      className={`wc-jog ${dragging ? 'wc-jog--dragging' : ''} ${
        disabled ? 'wc-jog--disabled' : ''
      } ${className}`.trim()}
      style={style}
    >
      <div
        ref={wellRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clampedValue}
        aria-disabled={disabled || undefined}
        title={title ?? `${ariaLabel}: ${clampedValue}`}
        className="wc-jog__well"
        style={{ width: size, height: size }}
        onPointerDown={handlePointerDown}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
      >
        <div className="wc-jog__ticks" aria-hidden="true">
          {tickAngles.map((deg, idx) => (
            <span
              key={idx}
              className={`wc-jog__tick ${idx % 6 === 0 ? 'wc-jog__tick--major' : ''}`}
              style={{ transform: `rotate(${deg}deg)` }}
            />
          ))}
        </div>

        <div
          className="wc-jog__wheel"
          style={{ transform: `rotate(${angleDeg}deg)` }}
          aria-hidden="true"
        >
          <span className="wc-jog__knurl" />
          <span className="wc-jog__dimple" />
        </div>
      </div>

      {label && <span className="wc-jog__label">{label}</span>}
    </div>
  );
};
