import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { FloatingPortal } from './FloatingPortal';

interface DropdownCtxValue {
  close: () => void;
}

const DropdownContext = createContext<DropdownCtxValue | null>(null);

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
  children: React.ReactNode;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  align = 'left',
  className = '',
  children,
}) => {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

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
    <DropdownContext.Provider value={{ close: () => setOpen(false) }}>
      <div ref={anchorRef} className={`wc-menu-anchor ${className}`.trim()}>
        <span
          className={open ? 'wc-trigger--open' : undefined}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          style={{ display: 'inline-flex' }}
        >
          {trigger}
        </span>
        <FloatingPortal
          open={open}
          anchorRef={anchorRef}
          panelRef={panelRef}
          align={align}
          side="bottom"
          offset={3}
          zIndex={230}
        >
          <div role="menu" className="wc-menu-panel">
            {children}
          </div>
        </FloatingPortal>
      </div>
    </DropdownContext.Provider>
  );
};

export interface DropdownMenuItemProps {
  onSelect?: () => void;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  shortcut?: string;
  className?: string;
  children: React.ReactNode;
}

export const DropdownMenuItem: React.FC<DropdownMenuItemProps> = ({
  onSelect,
  onClick,
  disabled = false,
  shortcut,
  className = '',
  children,
}) => {
  const ctx = useContext(DropdownContext);

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      className={`wc-menu-item ${className}`.trim()}
      onClick={(e) => {
        if (disabled) return;
        onClick?.(e);
        onSelect?.();
        ctx?.close();
      }}
    >
      <span>{children}</span>
      {shortcut && <span style={{ opacity: 0.7, fontSize: 8.5 }}>{shortcut}</span>}
    </button>
  );
};

export const DropdownMenuSeparator: React.FC = () => (
  <div role="separator" className="wc-menu-sep" />
);

export const DropdownMenuLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="wc-menu-label">{children}</div>
);
