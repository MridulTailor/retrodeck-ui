import React, { useEffect, useRef, useState } from 'react';
import { FloatingPortal } from './FloatingPortal';
import { ChevronDownIcon } from './Icons';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Theme-aware custom dropdown picker rendered inside `FloatingPortal`. */
export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Select: React.FC<SelectProps> = ({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  'aria-label': ariaLabel = 'Select option',
  className = '',
  style,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.value === value);

  const handleSelect = (nextVal: string) => {
    if (controlledValue === undefined) setInternalValue(nextVal);
    onValueChange?.(nextVal);
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        anchorRef.current &&
        !anchorRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={anchorRef} className={`wc-menu-anchor ${className}`.trim()} style={style}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        disabled={disabled}
        className="wc-select-trigger"
        onClick={() => !disabled && setOpen((prev) => !prev)}
      >
        <span>{selected?.label ?? placeholder}</span>
        <ChevronDownIcon size={7} />
      </button>

      <FloatingPortal
        open={open}
        anchorRef={anchorRef}
        panelRef={panelRef}
        align="left"
        side="bottom"
        offset={3}
        zIndex={230}
      >
        <div role="listbox" aria-label={ariaLabel} className="wc-menu-panel">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                className={`wc-menu-item ${isSelected ? 'wc-menu-item--selected' : ''}`}
                onClick={() => {
                  handleSelect(opt.value);
                  setOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <span aria-hidden="true">■</span>}
              </button>
            );
          })}
        </div>
      </FloatingPortal>
    </div>
  );
};
