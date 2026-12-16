import React, { useRef } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from './Icons';

export interface ChromeScrollbarProps {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
  onScrollTo: (nextScrollTop: number) => void;
  stepSize?: number;
  className?: string;
}

export const ChromeScrollbar: React.FC<ChromeScrollbarProps> = ({
  scrollTop,
  scrollHeight,
  clientHeight,
  onScrollTo,
  stepSize = 18,
  className = '',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const maxScroll = Math.max(0, scrollHeight - clientHeight);
  const thumbRatio = scrollHeight <= 0 ? 1 : Math.min(1, clientHeight / scrollHeight);
  const thumbPercent = Math.max(18, thumbRatio * 100);
  const maxTopPercent = 100 - thumbPercent;
  const topPercent = maxScroll <= 0 ? 0 : (scrollTop / maxScroll) * maxTopPercent;

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current || maxScroll <= 0) return;
    if (e.target !== trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickRatio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    onScrollTo(Math.round(clickRatio * maxScroll));
  };

  const handleThumbDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current || maxScroll <= 0) return;
    e.preventDefault();
    const startY = e.clientY;
    const startScrollTop = scrollTop;
    const trackHeight = trackRef.current.getBoundingClientRect().height;
    const thumbPx = (thumbPercent / 100) * trackHeight;
    const usableTrack = Math.max(1, trackHeight - thumbPx);

    const handleMove = (ev: PointerEvent) => {
      const deltaY = ev.clientY - startY;
      const next = Math.min(maxScroll, Math.max(0, startScrollTop + (deltaY / usableTrack) * maxScroll));
      onScrollTo(Math.round(next));
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  return (
    <div className={`wc-scrollbar ${className}`.trim()} aria-hidden="true">
      <button
        type="button"
        className="wc-scrollbar__step"
        tabIndex={-1}
        onClick={() => onScrollTo(Math.max(0, scrollTop - stepSize))}
      >
        <ChevronUpIcon size={6} />
      </button>
      <div ref={trackRef} className="wc-scrollbar__track" onClick={handleTrackClick}>
        <div
          className="wc-scrollbar__thumb"
          style={{
            height: `${thumbPercent}%`,
            top: `${topPercent}%`,
          }}
          onPointerDown={handleThumbDrag}
        >
          <span className="wc-scrollbar__grip" />
          <span className="wc-scrollbar__grip" />
          <span className="wc-scrollbar__grip" />
        </div>
      </div>
      <button
        type="button"
        className="wc-scrollbar__step"
        tabIndex={-1}
        onClick={() => onScrollTo(Math.min(maxScroll, scrollTop + stepSize))}
      >
        <ChevronDownIcon size={6} />
      </button>
    </div>
  );
};
