import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getAtomicSurfaceProps,
  resolveElementAtomicOptions,
  resolveElementTheme,
  useAtomicThemeConfig,
  useRetroDeckTheme,
} from './Theme';

export interface FloatingPortalProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  panelRef?: React.RefObject<HTMLDivElement | null>;
  align?: 'left' | 'right' | 'center';
  side?: 'bottom' | 'top';
  offset?: number;
  zIndex?: number;
  children: React.ReactNode;
}

export const FloatingPortal: React.FC<FloatingPortalProps> = ({
  open,
  anchorRef,
  panelRef,
  align = 'left',
  side = 'bottom',
  offset = 4,
  zIndex = 200,
  children,
}) => {
  const [coords, setCoords] = useState<{ top: number; left: number; ready: boolean }>({
    top: 0,
    left: 0,
    ready: false,
  });

  const updatePosition = () => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const panelWidth = panelRef?.current?.offsetWidth ?? 0;
    const panelHeight = panelRef?.current?.offsetHeight ?? 0;

    let left = rect.left;
    if (align === 'right') {
      left = rect.right - panelWidth;
    } else if (align === 'center') {
      left = rect.left + rect.width / 2 - panelWidth / 2;
    }

    const maxLeft = Math.max(8, window.innerWidth - panelWidth - 8);
    left = Math.min(maxLeft, Math.max(8, left));

    let top = side === 'top' ? rect.top - panelHeight - offset : rect.bottom + offset;
    if (side === 'bottom' && panelHeight > 0 && top + panelHeight > window.innerHeight - 8) {
      const flipped = rect.top - panelHeight - offset;
      if (flipped >= 8) top = flipped;
    } else if (side === 'top' && top < 8) {
      top = rect.bottom + offset;
    }

    setCoords({ top, left, ready: true });
  };

  useLayoutEffect(() => {
    if (!open) {
      setCoords((prev) => ({ ...prev, ready: false }));
      return;
    }
    updatePosition();
  }, [open, align, side, offset]);

  useEffect(() => {
    if (!open) return;
    const onReflow = () => updatePosition();
    window.addEventListener('scroll', onReflow, true);
    window.addEventListener('resize', onReflow);
    return () => {
      window.removeEventListener('scroll', onReflow, true);
      window.removeEventListener('resize', onReflow);
    };
  }, [open, align, side, offset]);

  const contextTheme = useRetroDeckTheme();
  const contextConfig = useAtomicThemeConfig();
  const activeTheme = resolveElementTheme(anchorRef.current, contextTheme);
  const resolvedAtomic = resolveElementAtomicOptions(anchorRef.current, contextConfig);
  const atomicProps =
    activeTheme === 'atomic-plastic' ? getAtomicSurfaceProps(resolvedAtomic) : null;

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={panelRef}
      data-retrodeck-theme={activeTheme}
      {...(atomicProps?.['data-atomic-shell']
        ? { 'data-atomic-shell': atomicProps['data-atomic-shell'] }
        : {})}
      {...(atomicProps?.['data-atomic-circuit']
        ? { 'data-atomic-circuit': atomicProps['data-atomic-circuit'] }
        : {})}
      {...(atomicProps?.['data-atomic-finish']
        ? { 'data-atomic-finish': atomicProps['data-atomic-finish'] }
        : {})}
      className={`wc-theme wc-theme--${activeTheme}`}
      style={{
        position: 'fixed',
        top: coords.top,
        left: coords.left,
        zIndex,
        visibility: coords.ready ? 'visible' : 'hidden',
        ...(atomicProps ? atomicProps.style : {}),
      }}
    >
      {children}
    </div>,
    document.body
  );
};
