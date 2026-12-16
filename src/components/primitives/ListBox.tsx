import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChromeScrollbar } from './ChromeScrollbar';

export interface ListBoxItem {
  id: string;
  label: string;
  meta?: string;
}

export interface ListBoxProps {
  items: ListBoxItem[];
  activeId?: string;
  onSelect?: (id: string, index: number) => void;
  onDoubleClickItem?: (id: string, index: number) => void;
  height?: number;
  'aria-label'?: string;
  className?: string;
}

export const ListBox: React.FC<ListBoxProps> = ({
  items,
  activeId,
  onSelect,
  onDoubleClickItem,
  height = 84,
  'aria-label': ariaLabel = 'List',
  className = '',
}) => {
  const listRef = useRef<HTMLUListElement | null>(null);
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (items.length === 0) return;
    const currentIndex = Math.max(
      0,
      items.findIndex((item) => item.id === activeId)
    );
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = Math.min(items.length - 1, currentIndex + 1);
      onSelect?.(items[nextIdx].id, nextIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = Math.max(0, currentIndex - 1);
      onSelect?.(items[prevIdx].id, prevIdx);
    } else if (e.key === 'Enter' && items[currentIndex]) {
      e.preventDefault();
      onDoubleClickItem?.(items[currentIndex].id, currentIndex);
    }
  };

  return (
    <div className={`wc-listbox-shell ${className}`.trim()}>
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
        {items.map((item, idx) => {
          const isActive = item.id === activeId;
          return (
            <li
              key={item.id}
              role="option"
              aria-selected={isActive}
              className={`wc-listbox__row ${isActive ? 'wc-listbox__row--active' : ''}`}
              onClick={() => onSelect?.(item.id, idx)}
              onDoubleClick={() => onDoubleClickItem?.(item.id, idx)}
            >
              <span className="wc-listbox__label">{item.label}</span>
              {item.meta && <span className="wc-listbox__meta">{item.meta}</span>}
            </li>
          );
        })}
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
