import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChromeScrollbar } from './ChromeScrollbar';

export interface ListBoxItem {
  id: string;
  label: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  meta?: React.ReactNode;
  disabled?: boolean;
}

/** Keyboard-navigable scrollable list panel paired with `ChromeScrollbar`. */
export interface ListBoxProps {
  items: ListBoxItem[];
  activeId?: string;
  value?: string;
  defaultValue?: string;
  onSelect?: (id: string, index: number) => void;
  onValueChange?: (id: string) => void;
  onDoubleClickItem?: (id: string, index: number) => void;
  emptyMessage?: React.ReactNode;
  /** Scroll viewport pixel height (default `84`). */
  height?: number;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const ListBox: React.FC<ListBoxProps> = ({
  items,
  activeId,
  value,
  defaultValue,
  onSelect,
  onValueChange,
  onDoubleClickItem,
  emptyMessage = 'No items',
  height = 84,
  'aria-label': ariaLabel = 'List',
  className = '',
  style,
}) => {
  const listRef = useRef<HTMLUListElement | null>(null);
  const [internalId, setInternalId] = useState<string | undefined>(defaultValue);
  const controlledId = activeId !== undefined ? activeId : value;
  const resolvedActiveId = controlledId !== undefined ? controlledId : internalId;

  const [metrics, setMetrics] = useState({
    scrollTop: 0,
    scrollHeight: 100,
    clientHeight: 100,
  });

  const syncMetrics = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    setMetrics({
      scrollTop: el.scrollTop,
      scrollHeight: el.scrollHeight || height,
      clientHeight: el.clientHeight || height,
    });
  }, [height]);

  useEffect(() => {
    syncMetrics();
  }, [items, height, syncMetrics]);

  const handleScrollTo = (nextTop: number) => {
    if (!listRef.current) return;
    listRef.current.scrollTop = nextTop;
    syncMetrics();
  };

  const selectItem = (id: string, idx: number) => {
    if (controlledId === undefined) setInternalId(id);
    onSelect?.(id, idx);
    onValueChange?.(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (items.length === 0) return;
    const currentIndex = Math.max(
      0,
      items.findIndex((item) => item.id === resolvedActiveId)
    );
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      let nextIdx = Math.min(items.length - 1, currentIndex + 1);
      while (nextIdx < items.length - 1 && items[nextIdx].disabled) nextIdx++;
      if (!items[nextIdx].disabled) selectItem(items[nextIdx].id, nextIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      let prevIdx = Math.max(0, currentIndex - 1);
      while (prevIdx > 0 && items[prevIdx].disabled) prevIdx--;
      if (!items[prevIdx].disabled) selectItem(items[prevIdx].id, prevIdx);
    } else if (e.key === 'Enter' && items[currentIndex] && !items[currentIndex].disabled) {
      e.preventDefault();
      onDoubleClickItem?.(items[currentIndex].id, currentIndex);
    }
  };

  return (
    <div className={`wc-listbox-shell ${className}`.trim()} style={style}>
      <ul
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label={ariaLabel}
        className="wc-listbox"
        style={{ height }}
        onScroll={syncMetrics}
        onKeyDown={handleKeyDown}
      >
        {items.length === 0 ? (
          <li className="wc-listbox__empty">{emptyMessage}</li>
        ) : (
          items.map((item, idx) => {
            const isActive = item.id === resolvedActiveId;
            return (
              <li
                key={item.id}
                role="option"
                aria-selected={isActive}
                aria-disabled={item.disabled || undefined}
                className={`wc-listbox__row ${isActive ? 'wc-listbox__row--active' : ''} ${
                  item.disabled ? 'wc-listbox__row--disabled' : ''
                }`}
                onClick={() => !item.disabled && selectItem(item.id, idx)}
                onDoubleClick={() => !item.disabled && onDoubleClickItem?.(item.id, idx)}
              >
                <div className="wc-listbox__main">
                  {item.leading && <span className="wc-listbox__leading">{item.leading}</span>}
                  <div className="wc-listbox__text">
                    <span className="wc-listbox__label">{item.label}</span>
                    {item.subtitle && <span className="wc-listbox__subtitle">{item.subtitle}</span>}
                  </div>
                </div>
                {item.meta && <span className="wc-listbox__meta">{item.meta}</span>}
              </li>
            );
          })
        )}
      </ul>
      <ChromeScrollbar
        scrollTop={metrics.scrollTop}
        scrollHeight={metrics.scrollHeight}
        clientHeight={metrics.clientHeight}
        onScrollTo={handleScrollTo}
      />
    </div>
  );
};
