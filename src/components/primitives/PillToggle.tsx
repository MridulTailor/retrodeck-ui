import React, { useState } from 'react';

export interface PillToggleProps {
  active?: boolean;
  defaultActive?: boolean;
  onChange?: (active: boolean) => void;
  round?: boolean;
  led?: boolean;
  disabled?: boolean;
  id?: string;
  title?: string;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const PillToggle: React.FC<PillToggleProps> = ({
  active: controlledActive,
  defaultActive = false,
  onChange,
  round = false,
  led = false,
  disabled = false,
  id,
  title,
  'aria-label': ariaLabel,
  className = '',
  style,
  children,
}) => {
  const [internalActive, setInternalActive] = useState(defaultActive);
  const active = controlledActive !== undefined ? controlledActive : internalActive;

  const handleToggle = () => {
    const next = !active;
    if (controlledActive === undefined) setInternalActive(next);
    onChange?.(next);
  };

  return (
    <span className="wc-inline-toggle" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <button
        id={id}
        type="button"
        className={`wc-pill ${active ? 'wc-pill--active' : ''} ${round ? 'wc-pill--round' : ''} ${led && round ? 'wc-pill--has-led' : ''} ${className}`.trim()}
        data-has-led={led ? 'true' : undefined}
        aria-pressed={active}
        aria-label={ariaLabel}
        title={title}
        disabled={disabled}
        style={style}
        onClick={handleToggle}
      >
        <span className="wc-pill__cap">{children}</span>
      </button>
      {led && <span className={`wc-led ${active ? 'wc-led--on' : ''}`} aria-hidden="true" />}
    </span>
  );
};
