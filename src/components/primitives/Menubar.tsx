import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { FloatingPortal } from './FloatingPortal';

interface MenubarCtxValue {
  openId: string | null;
  setOpenId: (id: string | null) => void;
}

const MenubarContext = createContext<MenubarCtxValue | null>(null);

export interface MenubarProps {
  'aria-label'?: string;
  className?: string;
  children: React.ReactNode;
}

export const Menubar: React.FC<MenubarProps> = ({
  'aria-label': ariaLabel = 'Menu bar',
  className = '',
  children,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenId(null);
      } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && barRef.current) {
        const triggers = Array.from(
          barRef.current.querySelectorAll<HTMLButtonElement>('.wc-menubar__trigger')
        );
        const idx = triggers.findIndex((t) => t.getAttribute('data-menu-id') === openId);
        if (idx >= 0 && triggers.length > 1) {
          const next =
            e.key === 'ArrowRight'
              ? triggers[(idx + 1) % triggers.length]
              : triggers[(idx - 1 + triggers.length) % triggers.length];
          const nextId = next.getAttribute('data-menu-id');
          next.focus();
          setOpenId(nextId);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [openId]);

  return (
    <MenubarContext.Provider value={{ openId, setOpenId }}>
      <div
        ref={barRef}
        role="menubar"
        aria-label={ariaLabel}
        className={`wc-menubar ${className}`.trim()}
      >
        {children}
      </div>
    </MenubarContext.Provider>
  );
};

export interface MenubarMenuProps {
  id: string;
  label: React.ReactNode;
  children: React.ReactNode;
}

export const MenubarMenu: React.FC<MenubarMenuProps> = ({ id, label, children }) => {
  const ctx = useContext(MenubarContext);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isOpen = ctx?.openId === id;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        anchorRef.current &&
        !anchorRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        ctx?.setOpenId(null);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isOpen, ctx]);

  return (
    <div ref={anchorRef} className="wc-menu-anchor">
      <button
        type="button"
        role="menuitem"
        data-menu-id={id}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="wc-menubar__trigger"
        onClick={() => ctx?.setOpenId(isOpen ? null : id)}
        onMouseEnter={() => {
          if (ctx?.openId && ctx.openId !== id) {
            ctx.setOpenId(id);
          }
        }}
      >
        {label}
      </button>
      <FloatingPortal
        open={isOpen}
        anchorRef={anchorRef}
        panelRef={panelRef}
        align="left"
        side="bottom"
        offset={3}
        zIndex={235}
      >
        <div role="menu" className="wc-menu-panel">
          {children}
        </div>
      </FloatingPortal>
    </div>
  );
};

export interface MenubarItemProps {
  onSelect?: () => void;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  shortcut?: string;
  children: React.ReactNode;
}

export const MenubarItem: React.FC<MenubarItemProps> = ({
  onSelect,
  onClick,
  disabled = false,
  shortcut,
  children,
}) => {
  const ctx = useContext(MenubarContext);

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
        ctx?.setOpenId(null);
      }}
    >
      <span>{children}</span>
      {shortcut && <span style={{ opacity: 0.7, fontSize: 8.5 }}>{shortcut}</span>}
    </button>
  );
};

export const MenubarSeparator: React.FC = () => (
  <div role="separator" className="wc-menu-sep" />
);
