import React from 'react';
import { PillToggle } from './PillToggle';
import {
  getAtomicSurfaceProps,
  type AtomicAccentColor,
  type AtomicPlasticFinish,
  type AtomicShellColor,
} from './Theme';
import type { AtomicCircuit } from './atomicCircuits';

/* ---------- Button (Standard Library Alias + Variants/Sizes) ---------- */
export type ButtonVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'destructive'
  | 'ghost'
  | 'pill'
  | 'round'
  | 'round-sm'
  | 'square';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

/** Props for the primary `Button` primitive (`ChromeButton` alias also accepts hardware variants). */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant (`'default' | 'secondary' | 'outline' | 'destructive' | 'ghost' | 'pill' | 'round' | 'round-sm' | 'square'`). */
  variant?: ButtonVariant;
  /** Size preset (`'sm' | 'md' | 'lg' | 'icon'`, default `'md'`). */
  size?: ButtonSize;
  /** Renders active/latched state (glow rim in Atomic Plastic, illuminated text in Studio Hi-Fi). */
  pressed?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'default',
      size = 'md',
      pressed = false,
      className = '',
      type = 'button',
      children,
      ...rest
    },
    ref
  ) => {
    const baseVariant =
      variant === 'round' || variant === 'round-sm' || variant === 'square'
        ? variant
        : 'pill';

    const semanticClass =
      variant === 'default' ||
      variant === 'secondary' ||
      variant === 'outline' ||
      variant === 'destructive' ||
      variant === 'ghost'
        ? `wc-btn--${variant}`
        : '';

    const sizeClass =
      baseVariant === 'pill' && size !== 'md' ? `wc-btn--size-${size}` : '';

    return (
      <button
        ref={ref}
        type={type}
        className={`wc-btn wc-btn--${baseVariant} ${semanticClass} ${sizeClass} ${
          pressed ? 'wc-btn--pressed' : ''
        } ${className}`.trim()}
        aria-pressed={pressed || undefined}
        {...rest}
      >
        <span className="wc-btn__cap">{children}</span>
      </button>
    );
  }
);

Button.displayName = 'Button';

/* ---------- Card Compound Components ---------- */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'lcd' | 'recess';
  interactive?: boolean;
  /** Override translucent shell tint for this Card when in `atomic-plastic`. */
  shellColor?: AtomicShellColor;
  /** Override illumination/LED accent color for this Card. */
  accentColor?: AtomicAccentColor;
  /** Override LCD/readout display color for this Card. */
  displayColor?: AtomicAccentColor;
  /** Choose internal circuit board art behind translucent plastic (`'handheld-pcb' | 'audio-dsp' | 'motherboard' | 'none' | custom image URL`). */
  circuit?: AtomicCircuit;
  /** Override circuit visibility multiplier (`0`..`1`) for this Card. */
  circuitOpacity?: number;
  /** Override resin plastic opacity (`0`..`1`) for this Card. */
  plasticOpacity?: number;
  /** Override molded plastic finish (`'crystal' | 'frosted' | 'solid-abs'`) for this Card. */
  plasticFinish?: AtomicPlasticFinish;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      interactive = false,
      shellColor,
      accentColor,
      displayColor,
      circuit,
      circuitOpacity,
      plasticOpacity,
      plasticFinish,
      style,
      className = '',
      children,
      ...rest
    },
    ref
  ) => {
    const shellClass =
      variant === 'lcd'
        ? 'wc-lcd wc-card wc-card--lcd'
        : variant === 'recess'
          ? 'wc-recess wc-card wc-card--recess'
          : 'wc-window wc-card';

    const atomicProps = getAtomicSurfaceProps({
      shellColor,
      accentColor,
      displayColor,
      circuit,
      circuitOpacity,
      plasticOpacity,
      plasticFinish,
    });

    return (
      <div
        ref={ref}
        className={`${shellClass} ${interactive ? 'wc-card--interactive' : ''} ${className}`.trim()}
        {...(atomicProps['data-atomic-shell']
          ? { 'data-atomic-shell': atomicProps['data-atomic-shell'] }
          : {})}
        {...(atomicProps['data-atomic-circuit']
          ? { 'data-atomic-circuit': atomicProps['data-atomic-circuit'] }
          : {})}
        {...(atomicProps['data-atomic-finish']
          ? { 'data-atomic-finish': atomicProps['data-atomic-finish'] }
          : {})}
        style={{ ...atomicProps.style, ...style }}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = '', children, ...rest }, ref) => (
    <div ref={ref} className={`wc-card__header ${className}`.trim()} {...rest}>
      {children}
    </div>
  )
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className = '', children, ...rest }, ref) => (
    <h3 ref={ref} className={`wc-card__title ${className}`.trim()} {...rest}>
      {children}
    </h3>
  )
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className = '', children, ...rest }, ref) => (
  <p ref={ref} className={`wc-card__description ${className}`.trim()} {...rest}>
    {children}
  </p>
));
CardDescription.displayName = 'CardDescription';

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = '', children, ...rest }, ref) => (
    <div ref={ref} className={`wc-card__content ${className}`.trim()} {...rest}>
      {children}
    </div>
  )
);
CardContent.displayName = 'CardContent';

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = '', children, ...rest }, ref) => (
    <div ref={ref} className={`wc-card__footer ${className}`.trim()} {...rest}>
      {children}
    </div>
  )
);
CardFooter.displayName = 'CardFooter';

/* ---------- Badge ---------- */
/** Compact theme-aware status pill badge. */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Visual style (`'default' | 'secondary' | 'accent' | 'lcd' | 'outline'`). */
  variant?: 'default' | 'secondary' | 'accent' | 'lcd' | 'outline';
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'default', className = '', children, ...rest }, ref) => (
    <span ref={ref} className={`wc-badge wc-badge--${variant} ${className}`.trim()} {...rest}>
      {children}
    </span>
  )
);
Badge.displayName = 'Badge';

/* ---------- Alert ---------- */
/** Recessed callout banner supporting semantic info/destructive styling. */
export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: 'default' | 'info' | 'destructive';
  title?: React.ReactNode;
  icon?: React.ReactNode;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = 'default', title, icon, className = '', children, ...rest }, ref) => (
    <div
      ref={ref}
      role="alert"
      className={`wc-recess wc-alert wc-alert--${variant} ${className}`.trim()}
      {...rest}
    >
      {icon && <span className="wc-alert__icon" aria-hidden="true">{icon}</span>}
      <div className="wc-alert__body">
        {title && <div className="wc-alert__title">{title}</div>}
        {children}
      </div>
    </div>
  )
);
Alert.displayName = 'Alert';

export const AlertTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <h5 className={`wc-alert__title ${className}`.trim()} {...rest}>
    {children}
  </h5>
);

export const AlertDescription: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={`wc-alert__desc ${className}`.trim()} {...rest}>
    {children}
  </div>
);

/* ---------- Toggle (Standalone Pressed/Active Button) ---------- */
export interface ToggleProps {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  active?: boolean;
  onChange?: (active: boolean) => void;
  round?: boolean;
  led?: boolean;
  disabled?: boolean;
  title?: string;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const Toggle: React.FC<ToggleProps> = ({
  pressed,
  defaultPressed = false,
  onPressedChange,
  active,
  onChange,
  round,
  led,
  disabled,
  title,
  'aria-label': ariaLabel,
  className,
  style,
  children,
}) => {
  const controlled = pressed !== undefined ? pressed : active;
  return (
    <PillToggle
      active={controlled}
      defaultActive={defaultPressed}
      onChange={(next) => {
        onPressedChange?.(next);
        onChange?.(next);
      }}
      round={round}
      led={led}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      className={className}
      style={style}
    >
      {children}
    </PillToggle>
  );
};

/* ---------- Stack, Grid, Heading & Text ---------- */
export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'column';
  gap?: number | string;
  align?: React.CSSProperties['alignItems'];
  justify?: React.CSSProperties['justifyContent'];
  wrap?: boolean;
}

export const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  (
    {
      direction = 'column',
      gap = 8,
      align,
      justify,
      wrap = false,
      style,
      className = '',
      children,
      ...rest
    },
    ref
  ) => (
    <div
      ref={ref}
      className={`wc-stack-layout ${className}`.trim()}
      style={{
        display: 'flex',
        flexDirection: direction,
        gap,
        ...(align ? { alignItems: align } : {}),
        ...(justify ? { justifyContent: justify } : {}),
        ...(wrap ? { flexWrap: 'wrap' } : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  )
);
Stack.displayName = 'Stack';

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: number | string;
  gap?: number | string;
  align?: React.CSSProperties['alignItems'];
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ columns = 2, gap = 10, align, style, className = '', children, ...rest }, ref) => (
    <div
      ref={ref}
      className={`wc-grid-layout ${className}`.trim()}
      style={{
        display: 'grid',
        gridTemplateColumns:
          typeof columns === 'number'
            ? `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`
            : columns,
        gap,
        ...(align ? { alignItems: align } : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  )
);
Grid.displayName = 'Grid';

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  variant?: 'default' | 'oled' | 'pixel' | 'inverted';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const Heading: React.FC<HeadingProps> = ({
  as: Tag = 'h3',
  variant = 'default',
  size,
  className = '',
  children,
  ...rest
}) => (
  <Tag
    className={`wc-heading wc-heading--${variant} ${size ? `wc-heading--${size}` : ''} ${className}`.trim()}
    {...rest}
  >
    {children}
  </Tag>
);

export interface TextProps extends React.HTMLAttributes<HTMLSpanElement> {
  as?: 'span' | 'p' | 'div';
  variant?: 'default' | 'muted' | 'oled' | 'pixel' | 'inverted';
  size?: 'xs' | 'sm' | 'md';
}

export const Text: React.FC<TextProps> = ({
  as: Tag = 'span',
  variant = 'default',
  size = 'sm',
  className = '',
  children,
  ...rest
}) => (
  <Tag className={`wc-text wc-text--${variant} wc-text--${size} ${className}`.trim()} {...rest}>
    {children}
  </Tag>
);
