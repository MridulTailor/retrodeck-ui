import React from 'react';

export interface ChromeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'round' | 'round-sm' | 'pill' | 'square';
  pressed?: boolean;
}

export const ChromeButton: React.FC<ChromeButtonProps> = ({
  variant = 'pill',
  pressed = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`wc-btn wc-btn--${variant} ${pressed ? 'wc-btn--pressed' : ''} ${className}`.trim()}
      aria-pressed={pressed || undefined}
      {...rest}
    >
      <span className="wc-btn__cap">{children}</span>
    </button>
  );
};
