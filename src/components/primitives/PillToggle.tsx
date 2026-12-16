import React from 'react';

export interface PillToggleProps {
  active: boolean;
  onChange: (active: boolean) => void;
  round?: boolean;
  led?: boolean;
  disabled?: boolean;
  title?: string;
  'aria-label'?: string;
  className?: string;
  children: React.ReactNode;
}

export const PillToggle: React.FC<PillToggleProps> = ({
  active,
  onChange,
  round = false,
  led = false,
  disabled = false,
  title,
  'aria-label': ariaLabel,
  className = '',
  children,
}) => {
  return (
    <span className="wc-inline-toggle" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <button
        type="button"
        className={`wc-pill ${active ? 'wc-pill--active' : ''} ${round ? 'wc-pill--round' : ''} ${led && round ? 'wc-pill--has-led' : ''} ${className}`.trim()}
        aria-pressed={active}
        aria-label={ariaLabel}
        title={title}
        disabled={disabled}
        onClick={() => onChange(!active)}
      >
        <span className="wc-pill__cap">{children}</span>
      </button>
      {led && <span className={`wc-led ${active ? 'wc-led--on' : ''}`} aria-hidden="true" />}
    </span>
  );
};
