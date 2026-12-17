import React, { useRef } from 'react';
import {
  CloseIcon,
  MenuDiamondIcon,
  MinimizeIcon,
  ShadeIcon,
} from './Icons';
import {
  getAtomicSurfaceProps,
  type AtomicAccentColor,
  type AtomicPlasticFinish,
  type AtomicShellColor,
} from './Theme';
import type { AtomicCircuit } from './atomicCircuits';

/** Props for the retro hardware `Window` container. */
export interface WindowProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Titlebar text rendered across the top strip or folder tab. */
  title?: React.ReactNode;
  /** Full-width bar (`'navy'`) or chamfered trapezoid tab (`'tabbed'`, default `'navy'`). */
  variant?: 'navy' | 'tabbed';
  /** Collapse window body down to its titlebar strip. */
  shaded?: boolean;
  /** Callback invoked when the shade/collapse button is clicked. */
  onToggleShade?: () => void;
  /** Callback invoked when the minimize button is clicked. */
  onMinimize?: () => void;
  /** Callback invoked when the close button is clicked. */
  onClose?: () => void;
  onMenuClick?: () => void;
  showMinimize?: boolean;
  showShade?: boolean;
  showClose?: boolean;
  /** Container width (defaults to `100%`). */
  width?: number | string;
  height?: number | string;
  /** Enable vertical resize handle on the bottom-right corner. */
  resizable?: boolean;
  minHeight?: number;
  maxHeight?: number;
  onResizeHeight?: (height: number) => void;
  draggableHandle?: boolean;
  onTitleMouseDown?: React.MouseEventHandler<HTMLDivElement>;
  /** Override translucent shell tint for this Window when in `atomic-plastic`. */
  shellColor?: AtomicShellColor;
  /** Override illumination/LED accent color for this Window. */
  accentColor?: AtomicAccentColor;
  /** Override LCD/readout display color for this Window. */
  displayColor?: AtomicAccentColor;
  /** Choose internal circuit artwork visible behind translucent plastic. */
  circuit?: AtomicCircuit;
  /** Override circuit visibility multiplier (`0`..`1`) for this Window. */
  circuitOpacity?: number;
  /** Override resin plastic opacity (`0`..`1`) for this Window. */
  plasticOpacity?: number;
  /** Override molded plastic finish (`'crystal' | 'frosted' | 'solid-abs'`) for this Window. */
  plasticFinish?: AtomicPlasticFinish;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const Window: React.FC<WindowProps> = ({
  title,
  variant = 'navy',
  shaded = false,
  onToggleShade,
  onMinimize,
  onClose,
  onMenuClick,
  showMinimize = true,
  showShade = true,
  showClose = true,
  width,
  height,
  resizable = false,
  minHeight = 100,
  maxHeight = 460,
  onResizeHeight,
  draggableHandle = false,
  onTitleMouseDown,
  shellColor,
  accentColor,
  displayColor,
  circuit,
  circuitOpacity,
  plasticOpacity,
  plasticFinish,
  className = '',
  bodyClassName = '',
  style: styleProp,
  children,
  ...rest
}) => {
  const windowRef = useRef<HTMLElement | null>(null);

  const handleResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizable || !onResizeHeight || !windowRef.current) return;
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = windowRef.current.getBoundingClientRect().height;

    const handleMove = (moveEvent: PointerEvent) => {
      const next = Math.min(
        maxHeight,
        Math.max(minHeight, Math.round(startHeight + (moveEvent.clientY - startY)))
      );
      onResizeHeight(next);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const atomicProps = getAtomicSurfaceProps({
    shellColor,
    accentColor,
    displayColor,
    circuit,
    circuitOpacity,
    plasticOpacity,
    plasticFinish,
  });
  const style: React.CSSProperties = {
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined && !shaded ? { height } : {}),
    ...atomicProps.style,
    ...styleProp,
  };
  const labelText = typeof title === 'string' ? title : 'Window';

  const controls = (
    <div className="wc-titlebar__controls">
      {showMinimize && onMinimize && (
        <button
          type="button"
          className="wc-titlebar__btn"
          aria-label={`Minimize ${labelText}`}
          onClick={onMinimize}
        >
          <span className="wc-titlebar__btn-cap">
            <MinimizeIcon />
          </span>
        </button>
      )}
      {showShade && onToggleShade && (
        <button
          type="button"
          className="wc-titlebar__btn"
          aria-label={shaded ? `Expand ${labelText}` : `Shade ${labelText}`}
          aria-pressed={shaded}
          onClick={onToggleShade}
        >
          <span className="wc-titlebar__btn-cap">
            <ShadeIcon />
          </span>
        </button>
      )}
      {showClose && onClose && (
        <button
          type="button"
          className="wc-titlebar__btn"
          aria-label={`Close ${labelText}`}
          onClick={onClose}
        >
          <span className="wc-titlebar__btn-cap">
            <CloseIcon />
          </span>
        </button>
      )}
    </div>
  );

  return (
    <section
      ref={windowRef}
      className={`wc-window ${variant === 'tabbed' ? 'wc-window--tabbed' : ''} ${className}`.trim()}
      {...(atomicProps['data-atomic-shell']
        ? { 'data-atomic-shell': atomicProps['data-atomic-shell'] }
        : {})}
      {...(atomicProps['data-atomic-circuit']
        ? { 'data-atomic-circuit': atomicProps['data-atomic-circuit'] }
        : {})}
      {...(atomicProps['data-atomic-finish']
        ? { 'data-atomic-finish': atomicProps['data-atomic-finish'] }
        : {})}
      style={style}
      aria-label={labelText}
      {...rest}
    >
      <div className="wc-window__screws" aria-hidden="true">
        <span className="wc-window__screw wc-window__screw--tl" />
        <span className="wc-window__screw wc-window__screw--tr" />
        <span className="wc-window__screw wc-window__screw--bl" />
        <span className="wc-window__screw wc-window__screw--br" />
      </div>
      {variant === 'tabbed' ? (
        <div
          className={`wc-tabbar ${draggableHandle ? 'wc-titlebar--draggable' : ''}`}
          onMouseDown={onTitleMouseDown}
        >
          <div className="wc-tabbar__tab">
            <span className="wc-tabbar__tab-shape" aria-hidden="true" />
            <span className="wc-tabbar__tab-label">{title}</span>
          </div>
          <div className="wc-tabbar__right">
            <div className="wc-tabbar__line" />
            {controls}
          </div>
        </div>
      ) : (
        <div
          className={`wc-titlebar ${draggableHandle ? 'wc-titlebar--draggable' : ''}`}
          onMouseDown={onTitleMouseDown}
        >
          <div className="wc-titlebar__left">
            <button
              type="button"
              className="wc-titlebar__btn"
              aria-label={`${title} system menu`}
              onClick={onMenuClick}
            >
              <span className="wc-titlebar__btn-cap">
                <MenuDiamondIcon />
              </span>
            </button>
          </div>
          <div className="wc-titlebar__center">
            <div className="wc-titlebar__rails" />
            <span className="wc-titlebar__title">{title}</span>
            <div className="wc-titlebar__rails" />
          </div>
          {controls}
        </div>
      )}

      {!shaded && (
        <div className={`wc-window__body ${bodyClassName}`.trim()}>
          {children}
          {resizable && (
            <div
              className="wc-window__resize-grip"
              role="separator"
              aria-orientation="horizontal"
              aria-label={`Resize ${title}`}
              onPointerDown={handleResizeStart}
            />
          )}
        </div>
      )}
    </section>
  );
};
