import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChromeButton } from './ChromeButton';
import { LcdDisplay } from './LcdDisplay';
import {
  getAtomicSurfaceProps,
  useAtomicThemeConfig,
  useRetroDeckTheme,
  type AtomicAccentColor,
  type AtomicCircuit,
  type AtomicPlasticFinish,
  type AtomicShellColor,
  type RetroDeckThemeName,
} from './Theme';
import { Window } from './Window';

export interface ToastOptions {
  id?: string;
  title: string;
  description?: React.ReactNode;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
  theme?: RetroDeckThemeName;
  shellColor?: AtomicShellColor;
  accentColor?: AtomicAccentColor;
  displayColor?: AtomicAccentColor;
  circuit?: AtomicCircuit;
  circuitOpacity?: number;
  plasticOpacity?: number;
  plasticFinish?: AtomicPlasticFinish;
}

interface ToastEntry extends Required<Pick<ToastOptions, 'id' | 'title'>> {
  description?: React.ReactNode;
  durationMs: number;
  actionLabel?: string;
  onAction?: () => void;
  theme?: RetroDeckThemeName;
  shellColor?: AtomicShellColor;
  accentColor?: AtomicAccentColor;
  displayColor?: AtomicAccentColor;
  circuit?: AtomicCircuit;
  circuitOpacity?: number;
  plasticOpacity?: number;
  plasticFinish?: AtomicPlasticFinish;
}

interface ToastContextValue {
  toasts: ToastEntry[];
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  providerTheme?: RetroDeckThemeName;
  providerParentTheme: RetroDeckThemeName;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ theme?: RetroDeckThemeName; children: React.ReactNode }> = ({
  theme: providerTheme,
  children,
}) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const providerParentTheme = useRetroDeckTheme();

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((options: ToastOptions) => {
    const id = options.id ?? `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry: ToastEntry = {
      id,
      title: options.title,
      description: options.description,
      durationMs: options.durationMs ?? 3800,
      actionLabel: options.actionLabel,
      onAction: options.onAction,
      theme: options.theme,
      shellColor: options.shellColor,
      accentColor: options.accentColor,
      displayColor: options.displayColor,
      circuit: options.circuit,
      circuitOpacity: options.circuitOpacity,
      plasticOpacity: options.plasticOpacity,
      plasticFinish: options.plasticFinish,
    };
    setToasts((prev) => [...prev, entry]);
    return id;
  }, []);

  return (
    <ToastContext.Provider
      value={{ toasts, toast, dismiss, providerTheme, providerParentTheme }}
    >
      {children}
      <ToastViewport toasts={toasts} providerTheme={providerTheme} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  const callerTheme = useRetroDeckTheme();
  const callerAtomic = useAtomicThemeConfig();
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  const shouldSyncWithProvider =
    ctx.providerTheme === undefined && callerTheme === ctx.providerParentTheme;
  const toastWithTheme = useCallback(
    (options: ToastOptions) =>
      ctx.toast({
        ...options,
        theme: options.theme ?? (shouldSyncWithProvider ? undefined : callerTheme),
        shellColor: options.shellColor ?? (shouldSyncWithProvider ? undefined : callerAtomic.shellColor),
        accentColor: options.accentColor ?? (shouldSyncWithProvider ? undefined : callerAtomic.accentColor),
        displayColor: options.displayColor ?? (shouldSyncWithProvider ? undefined : callerAtomic.displayColor),
        circuit: options.circuit ?? (shouldSyncWithProvider ? undefined : callerAtomic.circuit),
        circuitOpacity:
          options.circuitOpacity ?? (shouldSyncWithProvider ? undefined : callerAtomic.circuitOpacity),
        plasticOpacity:
          options.plasticOpacity ?? (shouldSyncWithProvider ? undefined : callerAtomic.plasticOpacity),
        plasticFinish:
          options.plasticFinish ?? (shouldSyncWithProvider ? undefined : callerAtomic.plasticFinish),
      }),
    [ctx, callerTheme, callerAtomic, shouldSyncWithProvider]
  );
  return { ...ctx, toast: toastWithTheme };
}

export interface ToastProps {
  title: string;
  description?: React.ReactNode;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  title,
  description,
  durationMs = 3800,
  actionLabel,
  onAction,
  onDismiss,
}) => {
  useEffect(() => {
    if (durationMs <= 0) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [durationMs, onDismiss]);

  return (
    <div role="status" aria-live="polite" className="wc-toast-item">
      <Window
        title={title}
        variant="navy"
        width={270}
        showMinimize={false}
        showShade={false}
        onClose={onDismiss}
      >
        {description && (
          <LcdDisplay style={{ padding: '5px 7px' }}>
            <div style={{ fontSize: 10, color: 'var(--wc-lcd-text, #ffffff)', lineHeight: 1.35 }}>
              {description}
            </div>
          </LcdDisplay>
        )}
        {actionLabel && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ChromeButton
              variant="pill"
              onClick={() => {
                onAction?.();
                onDismiss();
              }}
            >
              {actionLabel}
            </ChromeButton>
          </div>
        )}
      </Window>
    </div>
  );
};

export const ToastViewport: React.FC<{
  toasts: ToastEntry[];
  providerTheme?: RetroDeckThemeName;
  onDismiss: (id: string) => void;
}> = ({ toasts, providerTheme, onDismiss }) => {
  const contextTheme = useRetroDeckTheme();
  const atomicConfig = useAtomicThemeConfig();
  const baseTheme = providerTheme ?? contextTheme;
  if (toasts.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-retrodeck-theme={baseTheme}
      className={`wc-theme wc-theme--${baseTheme} wc-toast-viewport`}
      aria-label="Notifications"
    >
      {toasts.map((t) => {
        const entryTheme = providerTheme ?? t.theme ?? baseTheme;
        const atomicProps =
          entryTheme === 'atomic-plastic'
            ? getAtomicSurfaceProps({
                shellColor: t.shellColor ?? atomicConfig.shellColor,
                accentColor: t.accentColor ?? atomicConfig.accentColor,
                displayColor: t.displayColor ?? atomicConfig.displayColor,
                circuit: t.circuit ?? atomicConfig.circuit,
                circuitOpacity: t.circuitOpacity ?? atomicConfig.circuitOpacity,
                plasticOpacity: t.plasticOpacity ?? atomicConfig.plasticOpacity,
                plasticFinish: t.plasticFinish ?? atomicConfig.plasticFinish,
              })
            : null;
        return (
          <div
            key={t.id}
            data-retrodeck-theme={entryTheme}
            {...(atomicProps?.['data-atomic-shell']
              ? { 'data-atomic-shell': atomicProps['data-atomic-shell'] }
              : {})}
            {...(atomicProps?.['data-atomic-circuit']
              ? { 'data-atomic-circuit': atomicProps['data-atomic-circuit'] }
              : {})}
            {...(atomicProps?.['data-atomic-finish']
              ? { 'data-atomic-finish': atomicProps['data-atomic-finish'] }
              : {})}
            className={`wc-theme wc-theme--${entryTheme}`}
            style={atomicProps ? atomicProps.style : undefined}
          >
            <Toast
              title={t.title}
              description={t.description}
              durationMs={t.durationMs}
              actionLabel={t.actionLabel}
              onAction={t.onAction}
              onDismiss={() => onDismiss(t.id)}
            />
          </div>
        );
      })}
    </div>,
    document.body
  );
};
