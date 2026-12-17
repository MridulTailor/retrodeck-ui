import React, { createContext, useContext, useId, useState } from 'react';

interface TabsCtxValue {
  value: string;
  onValueChange: (val: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsCtxValue | null>(null);

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  className = '',
  children,
  ...rest
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const baseId = useId();
  const activeValue = controlledValue !== undefined ? controlledValue : internalValue;

  const handleChange = (next: string) => {
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ value: activeValue, onValueChange: handleChange, baseId }}>
      <div className={`wc-tabs ${className}`.trim()} {...rest}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsList: React.FC<TabsListProps> = ({
  'aria-label': ariaLabel,
  className = '',
  children,
  ...rest
}) => (
  <div role="tablist" aria-label={ariaLabel} className={`wc-tabs__list ${className}`.trim()} {...rest}>
    {children}
  </div>
);

export interface TabsTriggerProps {
  value: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  value,
  disabled = false,
  className = '',
  children,
}) => {
  const ctx = useContext(TabsContext);
  const active = ctx?.value === value;
  const tabId = `${ctx?.baseId}-tab-${value}`;
  const panelId = `${ctx?.baseId}-panel-${value}`;

  return (
    <button
      id={tabId}
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={panelId}
      disabled={disabled}
      className={`wc-tabs__trigger ${active ? 'wc-tabs__trigger--active' : ''} ${className}`.trim()}
      onClick={() => !disabled && ctx?.onValueChange(value)}
    >
      <span className="wc-tabs__shape" aria-hidden="true" />
      <span className="wc-tabs__label">{children}</span>
    </button>
  );
};

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export const TabsContent: React.FC<TabsContentProps> = ({
  value,
  className = '',
  children,
  ...rest
}) => {
  const ctx = useContext(TabsContext);
  if (ctx?.value !== value) return null;

  const tabId = `${ctx.baseId}-tab-${value}`;
  const panelId = `${ctx.baseId}-panel-${value}`;

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      className={`wc-tabs__content ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
};
