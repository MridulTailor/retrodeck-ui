import React from 'react';

/* 5x7 crisp digital clock bitmap glyphs for LCD digits */
const DOT_MATRIX_GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00001', '00001', '00001', '00001', '00001', '00001', '00001'],
  '2': ['01110', '00001', '00001', '01110', '10000', '10000', '01110'],
  '3': ['01110', '00001', '00001', '01110', '00001', '00001', '01110'],
  '4': ['10001', '10001', '10001', '01110', '00001', '00001', '00001'],
  '5': ['01110', '10000', '10000', '01110', '00001', '00001', '01110'],
  '6': ['01110', '10000', '10000', '01110', '10001', '10001', '01110'],
  '7': ['01110', '00001', '00001', '00001', '00001', '00001', '00001'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01110', '00001', '00001', '01110'],
  ':': ['000', '010', '010', '000', '010', '010', '000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['000', '000', '000', '000', '000', '010', '010'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
};

/** Props for crisp 5x7 SVG dot-matrix clock/counter numerals. */
export interface PixelDigitsProps {
  /** Numeric/colon readout string (`0-9`, `:`, `-`, `.`, `%`, space). */
  value: string;
  /** Scale multiplier per pixel cell (default `2`). */
  pixelSize?: number;
  color?: string;
  className?: string;
  'aria-label'?: string;
}

export const PixelDigits: React.FC<PixelDigitsProps> = ({
  value,
  pixelSize = 2,
  color = 'var(--wc-lcd-digit-color, #ffffff)',
  className = '',
  'aria-label': ariaLabel,
}) => {
  const chars = value.split('');
  const gap = pixelSize;
  const rects: Array<{ x: number; y: number }> = [];
  let cursorX = 0;

  chars.forEach((ch) => {
    const glyph = DOT_MATRIX_GLYPHS[ch] ?? DOT_MATRIX_GLYPHS[' '];
    const cols = glyph[0]?.length ?? 3;
    glyph.forEach((row, rIdx) => {
      for (let cIdx = 0; cIdx < row.length; cIdx++) {
        if (row[cIdx] === '1') {
          rects.push({
            x: cursorX + cIdx * pixelSize,
            y: rIdx * pixelSize,
          });
        }
      }
    });
    cursorX += cols * pixelSize + gap * 1.4;
  });

  const totalWidth = Math.max(1, cursorX - gap * 1.4);
  const totalHeight = 7 * pixelSize;

  return (
    <svg
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      className={className}
      role="img"
      shapeRendering="crispEdges"
      aria-label={ariaLabel ?? value}
      style={{
        display: 'block',
        filter: 'drop-shadow(1px 1px 0 #030b1e)',
        flexShrink: 0,
      }}
    >
      {rects.map((pt, idx) => (
        <rect
          key={idx}
          x={pt.x}
          y={pt.y}
          width={Math.max(1, pixelSize - 0.25)}
          height={Math.max(1, pixelSize - 0.25)}
          fill={color}
        />
      ))}
    </svg>
  );
};

/** Convex dot-matrix LCD/VFD glass container with optional horizontal scanlines. */
export interface LcdDisplayProps extends React.HTMLAttributes<HTMLDivElement> {
  scanlines?: boolean;
}

export const LcdDisplay: React.FC<LcdDisplayProps> = ({
  scanlines = true,
  className = '',
  style,
  children,
  ...rest
}) => (
  <div
    className={`wc-lcd ${scanlines ? 'wc-lcd--scanlines' : ''} ${className}`.trim()}
    style={style}
    {...rest}
  >
    <div className="wc-lcd__content">{children}</div>
  </div>
);

/** Scrolling ticker marquee for track titles or live status lines inside `LcdDisplay`. */
export interface LcdMarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  text: string;
  animate?: boolean;
  durationSeconds?: number;
}

export const LcdMarquee: React.FC<LcdMarqueeProps> = ({
  text,
  animate = true,
  durationSeconds = 11,
  className = '',
  style,
  ...rest
}) => {
  const shouldScroll = animate && text.length > 22;

  return (
    <div
      className={`wc-marquee ${shouldScroll ? 'wc-marquee--scrolling' : ''} ${className}`.trim()}
      style={{ '--wc-marquee-duration': `${durationSeconds}s`, ...style } as React.CSSProperties}
      title={text}
      {...rest}
    >
      {shouldScroll ? (
        <div className="wc-marquee__track">
          <span>{text}   ***   </span>
          <span>{text}   ***   </span>
        </div>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
};
