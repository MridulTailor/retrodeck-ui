import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { FloatingPortal } from './FloatingPortal';
import { ChevronDownIcon } from './Icons';

interface NavMenuCtxValue {
  openId: string | null;
  setOpenId: (id: string | null) => void;
}

const NavMenuContext = createContext<NavMenuCtxValue | null>(null);

export interface NavigationMenuProps {
  'aria-label'?: string;
  className?: string;
  children: React.ReactNode;
}

export const NavigationMenu: React.FC<NavigationMenuProps> = ({
  'aria-label': ariaLabel = 'Main navigation',
  className = '',
  children,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId]);

  return (
    <NavMenuContext.Provider value={{ openId, setOpenId }}>
      <nav ref={navRef} aria-label={ariaLabel} className={`wc-navmenu ${className}`.trim()}>
        {children}
      </nav>
    </NavMenuContext.Provider>
  );
};

export interface NavigationMenuItemProps {
  id: string;
  label: React.ReactNode;
  children: React.ReactNode;
}

export const NavigationMenuItem: React.FC<NavigationMenuItemProps> = ({
  id,
  label,
  children,
}) => {
  const ctx = useContext(NavMenuContext);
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
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="wc-navmenu__trigger"
        onClick={() => ctx?.setOpenId(isOpen ? null : id)}
      >
        <span>{label}</span>
        <ChevronDownIcon size={6} />
      </button>
      <FloatingPortal
        open={isOpen}
        anchorRef={anchorRef}
        panelRef={panelRef}
        align="left"
        side="bottom"
        offset={4}
        zIndex={235}
      >
        <div className="wc-menu-panel wc-navmenu__panel">{children}</div>
      </FloatingPortal>
    </div>
  );
};

export interface NavigationMenuLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  onSelect?: () => void;
}

export const NavigationMenuLink: React.FC<NavigationMenuLinkProps> = ({
  active = false,
  onSelect,
  className = '',
  onClick,
  children,
  ...rest
}) => {
  const ctx = useContext(NavMenuContext);

  return (
    <a
      className={`wc-navmenu__link ${active ? 'wc-navmenu__link--active' : ''} ${className}`.trim()}
      aria-current={active ? 'page' : undefined}
      onClick={(e) => {
        onClick?.(e);
        onSelect?.();
        ctx?.setOpenId(null);
      }}
      {...rest}
    >
      {children}
    </a>
  );
};
