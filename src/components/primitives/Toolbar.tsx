import React, { useRef } from 'react';
import { ChromeButton, type ChromeButtonProps } from './ChromeButton';
import { Separator } from './LayoutPrimitives';

export interface ToolbarProps {
  'aria-label'?: string;
  className?: string;
  children: React.ReactNode;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  'aria-label': ariaLabel = 'Toolbar',
  className = '',
  children,
}) => {
  const barRef = useRef<HTMLDivElement | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!barRef.current) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const focusables = Array.from(
      barRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length <= 1) return;
    const idx = focusables.indexOf(document.activeElement as HTMLElement);
    if (idx < 0) return;

    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % focusables.length
        : (idx - 1 + focusables.length) % focusables.length;
    focusables[nextIdx]?.focus();
  };

  return (
    <div
      ref={barRef}
      role="toolbar"
      aria-label={ariaLabel}
      className={`wc-toolbar ${className}`.trim()}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
};

export const ToolbarButton: React.FC<ChromeButtonProps> = ({
  variant = 'pill',
  ...props
}) => <ChromeButton variant={variant} {...props} />;

export const ToolbarSeparator: React.FC<{ className?: string }> = ({ className = '' }) => (
  <Separator orientation="vertical" decorative={false} className={className} />
);

export const ToolbarLink: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <a className={`wc-navmenu__link ${className}`.trim()} {...rest}>
    {children}
  </a>
);
