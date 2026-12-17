import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface ContextMenuCtxValue {
  close: () => void;
}

const ContextMenuContext = createContext<ContextMenuCtxValue | null>(null);

export interface ContextMenuProps {
  menu: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  menu,
  className = '',
  children,
}) => {
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!coords) return;
    const handleOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setCoords(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCoords(null);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [coords]);

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const x = Math.min(window.innerWidth - 160, Math.max(8, e.clientX));
    const y = Math.min(window.innerHeight - 140, Math.max(8, e.clientY));
    setCoords({ x, y });
  };

  return (
    <ContextMenuContext.Provider value={{ close: () => setCoords(null) }}>
      <div className={className} onContextMenu={handleContextMenu}>
        {children}
      </div>
      {coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={panelRef}
            role="menu"
            aria-label="Context menu"
            className="wc-menu-panel"
            style={{
              position: 'fixed',
              top: coords.y,
              left: coords.x,
              zIndex: 250,
            }}
          >
            {menu}
          </div>,
          document.body
        )}
    </ContextMenuContext.Provider>
  );
};

export interface ContextMenuItemProps {
  onSelect?: () => void;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  shortcut?: string;
  children: React.ReactNode;
}

export const ContextMenuItem: React.FC<ContextMenuItemProps> = ({
  onSelect,
  onClick,
  disabled = false,
  shortcut,
  children,
}) => {
  const ctx = useContext(ContextMenuContext);

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      className="wc-menu-item"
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

export const ContextMenuSeparator: React.FC = () => (
  <div role="separator" className="wc-menu-sep" />
);

export const ContextMenuLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="wc-menu-label">{children}</div>
);
