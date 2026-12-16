import React, { useEffect, useRef, useState } from 'react';
import { FloatingPortal } from './FloatingPortal';
import { Window } from './Window';

/* ---------- Tooltip ---------- */
export interface TooltipProps {
  content: React.ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  side = 'top',
  className = '',
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  return (
    <span
      ref={anchorRef}
      className={`wc-tooltip-wrap ${className}`.trim()}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      <FloatingPortal
        open={visible}
        anchorRef={anchorRef}
        panelRef={panelRef}
        align="center"
        side={side}
        offset={5}
        zIndex={260}
      >
        <span role="tooltip" className="wc-tooltip" style={{ display: 'inline-block' }}>
          {content}
        </span>
      </FloatingPortal>
    </span>
  );
};

/* ---------- Popover ---------- */
export interface PopoverProps {
  trigger: React.ReactNode;
  title?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  children: React.ReactNode;
}

export const Popover: React.FC<PopoverProps> = ({
  trigger,
  title = 'POPOVER',
  open: controlledOpen,
  onOpenChange,
  width = 210,
  align = 'left',
  className = '',
  children,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen]);

  return (
    <div ref={anchorRef} className={`wc-menu-anchor ${className}`.trim()}>
      <span
        className={isOpen ? 'wc-trigger--open' : undefined}
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
        style={{ display: 'inline-flex' }}
      >
        {trigger}
      </span>
      <FloatingPortal
        open={isOpen}
        anchorRef={anchorRef}
        panelRef={panelRef}
        align={align}
        side="bottom"
        offset={4}
        zIndex={220}
      >
        <div className="wc-popover">
          <Window
            title={title}
            variant="navy"
            width={width}
            showMinimize={false}
            showShade={false}
            onClose={() => setOpen(false)}
          >
            {children}
          </Window>
        </div>
      </FloatingPortal>
    </div>
  );
};

/* ---------- HoverCard ---------- */
export interface HoverCardProps {
  trigger: React.ReactNode;
  title?: string;
  openDelay?: number;
  closeDelay?: number;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  children: React.ReactNode;
}

export const HoverCard: React.FC<HoverCardProps> = ({
  trigger,
  title = 'PREVIEW',
  openDelay = 160,
  closeDelay = 120,
  width = 220,
  align = 'left',
  className = '',
  children,
}) => {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const scheduleOpen = () => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpen(true), openDelay);
  };

  const scheduleClose = () => {
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpen(false), closeDelay);
  };

  useEffect(() => () => clearTimer(), []);

  return (
    <div
      ref={anchorRef}
      className={`wc-menu-anchor ${className}`.trim()}
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
      onFocus={scheduleOpen}
      onBlur={scheduleClose}
    >
      <span style={{ display: 'inline-flex' }}>{trigger}</span>
      <FloatingPortal
        open={open}
        anchorRef={anchorRef}
        panelRef={panelRef}
        align={align}
        side="bottom"
        offset={5}
        zIndex={240}
      >
        <div
          className="wc-popover"
          onMouseEnter={clearTimer}
          onMouseLeave={scheduleClose}
        >
          <Window
            title={title}
            variant="navy"
            width={width}
            showMinimize={false}
            showShade={false}
            showClose={false}
          >
            {children}
          </Window>
        </div>
      </FloatingPortal>
    </div>
  );
};
