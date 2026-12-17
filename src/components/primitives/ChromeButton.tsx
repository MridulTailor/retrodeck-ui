import React from 'react';

export interface ChromeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'round' | 'round-sm' | 'pill' | 'square';
  pressed?: boolean;
}

export const ChromeButton = React.forwardRef<HTMLButtonElement, ChromeButtonProps>(
  ({ variant = 'pill', pressed, className = '', type = 'button', children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`wc-btn wc-btn--${variant} ${pressed ? 'wc-btn--pressed' : ''} ${className}`.trim()}
        aria-pressed={pressed !== undefined ? pressed : undefined}
        {...rest}
      >
        <span className="wc-btn__cap">{children}</span>
      </button>
    );
  }
);

ChromeButton.displayName = 'ChromeButton';
