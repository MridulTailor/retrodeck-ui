import React, { createContext, useContext, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from './Icons';

interface AccordionCtxValue {
  openItems: string[];
  toggleItem: (val: string) => void;
}

interface AccordionItemCtxValue {
  value: string;
  isOpen: boolean;
}

const AccordionContext = createContext<AccordionCtxValue | null>(null);
const AccordionItemContext = createContext<AccordionItemCtxValue | null>(null);

function normalizeValue(v?: string | string[]): string[] {
  if (v === undefined) return [];
  return Array.isArray(v) ? v : v ? [v] : [];
}

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'single' | 'multiple';
  value?: string | string[];
  defaultValue?: string | string[];
  collapsible?: boolean;
  onValueChange?: (value: string[]) => void;
}

export const Accordion: React.FC<AccordionProps> = ({
  type = 'single',
  value: controlledValue,
  defaultValue,
  collapsible = true,
  onValueChange,
  className = '',
  children,
  ...rest
}) => {
  const [internal, setInternal] = useState<string[]>(() => normalizeValue(defaultValue));
  const openItems =
    controlledValue !== undefined ? normalizeValue(controlledValue) : internal;

  const toggleItem = (val: string) => {
    const isOpen = openItems.includes(val);
    let next: string[];
    if (type === 'single') {
      next = isOpen ? (collapsible ? [] : [val]) : [val];
    } else {
      next = isOpen ? openItems.filter((v) => v !== val) : [...openItems, val];
    }
    if (controlledValue === undefined) {
      setInternal(next);
    }
    onValueChange?.(next);
  };

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div className={`wc-accordion ${className}`.trim()} {...rest}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

export interface AccordionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  value: string;
  title?: React.ReactNode;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  value,
  title,
  className = '',
  children,
  ...rest
}) => {
  const ctx = useContext(AccordionContext);
  const isOpen = Boolean(ctx?.openItems.includes(value));

  return (
    <AccordionItemContext.Provider value={{ value, isOpen }}>
      <div className={`wc-accordion__item ${className}`.trim()} {...rest}>
        {title !== undefined ? (
          <>
            <button
              type="button"
              aria-expanded={isOpen}
              className={`wc-accordion__trigger ${isOpen ? 'wc-accordion__trigger--open' : ''}`}
              onClick={() => ctx?.toggleItem(value)}
            >
              <span>{title}</span>
              {isOpen ? <ChevronUpIcon size={7} /> : <ChevronDownIcon size={7} />}
            </button>
            {isOpen && <div className="wc-accordion__content">{children}</div>}
          </>
        ) : (
          children
        )}
      </div>
    </AccordionItemContext.Provider>
  );
};

export const AccordionTrigger: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  children,
  onClick,
  ...rest
}) => {
  const ctx = useContext(AccordionContext);
  const itemCtx = useContext(AccordionItemContext);
  const isOpen = Boolean(itemCtx?.isOpen);

  return (
    <button
      type="button"
      aria-expanded={isOpen}
      className={`wc-accordion__trigger ${isOpen ? 'wc-accordion__trigger--open' : ''} ${className}`.trim()}
      onClick={(e) => {
        if (itemCtx) ctx?.toggleItem(itemCtx.value);
        onClick?.(e);
      }}
      {...rest}
    >
      <span>{children}</span>
      {isOpen ? <ChevronUpIcon size={7} /> : <ChevronDownIcon size={7} />}
    </button>
  );
};

export const AccordionContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => {
  const itemCtx = useContext(AccordionItemContext);
  if (itemCtx && !itemCtx.isOpen) return null;
  return (
    <div className={`wc-accordion__content ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
};

/* ---------- Collapsible ---------- */
export interface CollapsibleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  title,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className = '',
  children,
  ...rest
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={`wc-collapsible ${className}`.trim()} {...rest}>
      <button
        type="button"
        aria-expanded={isOpen}
        className={`wc-accordion__trigger ${isOpen ? 'wc-accordion__trigger--open' : ''}`}
        onClick={toggle}
      >
        <span>{title}</span>
        {isOpen ? <ChevronUpIcon size={7} /> : <ChevronDownIcon size={7} />}
      </button>
      {isOpen && <div className="wc-accordion__content">{children}</div>}
    </div>
  );
};
