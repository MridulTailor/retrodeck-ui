import React, { createContext, useContext, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from './Icons';

interface AccordionCtxValue {
  openItems: string[];
  toggleItem: (val: string) => void;
}

const AccordionContext = createContext<AccordionCtxValue | null>(null);

export interface AccordionProps {
  type?: 'single' | 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  children: React.ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({
  type = 'single',
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  className = '',
  children,
}) => {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const openItems = controlledValue !== undefined ? controlledValue : internal;

  const toggleItem = (val: string) => {
    const isOpen = openItems.includes(val);
    let next: string[];
    if (type === 'single') {
      next = isOpen ? [] : [val];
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
      <div className={`wc-accordion ${className}`.trim()}>{children}</div>
    </AccordionContext.Provider>
  );
};

export interface AccordionItemProps {
  value: string;
  title: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  value,
  title,
  className = '',
  children,
}) => {
  const ctx = useContext(AccordionContext);
  const isOpen = Boolean(ctx?.openItems.includes(value));

  return (
    <div className={`wc-accordion__item ${className}`.trim()}>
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
    </div>
  );
};

/* ---------- Collapsible ---------- */
export interface CollapsibleProps {
  title: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  title,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className = '',
  children,
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={`wc-collapsible ${className}`.trim()}>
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
