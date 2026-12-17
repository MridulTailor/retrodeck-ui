import React, { createContext, useContext, useId, useRef, useState } from 'react';
import { playPlasticClick } from './plasticSound';
import { useRetroDeckPreferences } from './Theme';

/* ---------- Checkbox ---------- */
export interface CheckboxProps {
  checked?: boolean | 'indeterminate';
  defaultChecked?: boolean | 'indeterminate';
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  label,
  disabled = false,
  id,
  'aria-label': ariaLabel,
  className = '',
  style,
}) => {
  const [internalChecked, setInternalChecked] = useState<boolean | 'indeterminate'>(defaultChecked);
  const checked = controlledChecked !== undefined ? controlledChecked : internalChecked;
  const autoId = useId();
  const inputId = id ?? autoId;
  const isChecked = checked === true;
  const isIndeterminate = checked === 'indeterminate';

  const handleToggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (controlledChecked === undefined) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  return (
    <label
      htmlFor={inputId}
      className={`wc-checkbox-wrap ${disabled ? 'wc-checkbox-wrap--disabled' : ''} ${className}`.trim()}
      style={style}
    >
      <button
        id={inputId}
        type="button"
        role="checkbox"
        aria-checked={isIndeterminate ? 'mixed' : isChecked}
        aria-label={ariaLabel}
        disabled={disabled}
        className={`wc-checkbox ${isChecked || isIndeterminate ? 'wc-checkbox--checked' : ''}`}
        onClick={handleToggle}
      >
        {isChecked && (
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polyline points="2,5.5 4.2,7.8 8.2,2.4" />
          </svg>
        )}
        {isIndeterminate && (
          <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
            <rect x="2" y="4.2" width="6" height="1.6" />
          </svg>
        )}
      </button>
      {label && <span>{label}</span>}
    </label>
  );
};

/* ---------- Switch ---------- */
export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Switch: React.FC<SwitchProps> = ({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  label,
  disabled = false,
  id,
  'aria-label': ariaLabel,
  className = '',
  style,
}) => {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const checked = controlledChecked !== undefined ? controlledChecked : internalChecked;
  const autoId = useId();
  const switchId = id ?? autoId;
  const { soundEffects } = useRetroDeckPreferences();

  const handleToggle = () => {
    if (disabled) return;
    if (soundEffects) playPlasticClick('rocker');
    const next = !checked;
    if (controlledChecked === undefined) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  return (
    <label
      htmlFor={switchId}
      className={`wc-switch-wrap ${disabled ? 'wc-switch-wrap--disabled' : ''} ${className}`.trim()}
      style={style}
    >
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        className={`wc-switch ${checked ? 'wc-switch--checked' : ''}`}
        onClick={handleToggle}
      >
        <span className="wc-switch__thumb" aria-hidden="true" />
      </button>
      {label && <span>{label}</span>}
    </label>
  );
};

/* ---------- RadioGroup & RadioGroupItem ---------- */
interface RadioGroupCtxValue {
  value: string;
  onValueChange: (val: string) => void;
  disabled?: boolean;
}

const RadioGroupContext = createContext<RadioGroupCtxValue | null>(null);

export interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  orientation = 'vertical',
  disabled = false,
  'aria-label': ariaLabel,
  className = '',
  style,
  children,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const groupRef = useRef<HTMLDivElement | null>(null);

  const handleSelect = (nextVal: string) => {
    if (controlledValue === undefined) setInternalValue(nextVal);
    onValueChange?.(nextVal);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !groupRef.current) return;
    const isNext = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const isPrev = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!isNext && !isPrev) return;

    const radios = Array.from(
      groupRef.current.querySelectorAll<HTMLButtonElement>('button[role="radio"]:not(:disabled)')
    );
    if (radios.length === 0) return;

    e.preventDefault();
    const currentIndex = Math.max(
      0,
      radios.findIndex((el) => el === document.activeElement || el.getAttribute('aria-checked') === 'true')
    );
    const nextIndex = isNext
      ? (currentIndex + 1) % radios.length
      : (currentIndex - 1 + radios.length) % radios.length;
    const target = radios[nextIndex];
    const nextValue = target.getAttribute('data-value');
    target.focus();
    if (nextValue !== null) {
      handleSelect(nextValue);
    }
  };

  return (
    <RadioGroupContext.Provider value={{ value, onValueChange: handleSelect, disabled }}>
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        className={`wc-radiogroup ${orientation === 'horizontal' ? 'wc-radiogroup--horizontal' : ''} ${className}`.trim()}
        style={style}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
};

export interface RadioGroupItemProps {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export const RadioGroupItem: React.FC<RadioGroupItemProps> = ({
  value,
  label,
  disabled = false,
  id,
  className = '',
}) => {
  const ctx = useContext(RadioGroupContext);
  const autoId = useId();
  const radioId = id ?? autoId;
  const isSelected = ctx?.value === value;
  const isDisabled = Boolean(disabled || ctx?.disabled);

  return (
    <label
      htmlFor={radioId}
      className={`wc-radio-wrap ${isDisabled ? 'wc-radio-wrap--disabled' : ''} ${className}`.trim()}
    >
      <button
        id={radioId}
        type="button"
        role="radio"
        data-value={value}
        tabIndex={isSelected ? 0 : -1}
        aria-checked={isSelected}
        disabled={isDisabled}
        className={`wc-radio ${isSelected ? 'wc-radio--checked' : ''}`}
        onClick={() => !isDisabled && ctx?.onValueChange(value)}
      >
        <span className="wc-radio__jewel" aria-hidden="true" />
      </button>
      <span>{label}</span>
    </label>
  );
};
