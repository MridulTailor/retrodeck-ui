import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChromeButton } from './ChromeButton';
import { LcdDisplay } from './LcdDisplay';
import { useRetroDeckTheme, type RetroDeckThemeName } from './Theme';
import { Window } from './Window';

export interface ToastOptions {
  id?: string;
  title: string;
  description?: React.ReactNode;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
  theme?: RetroDeckThemeName;
}

interface ToastEntry extends Required<Pick<ToastOptions, 'id' | 'title'>> {
  description?: React.ReactNode;
  durationMs: number;
  actionLabel?: string;
  onAction?: () => void;
  theme?: RetroDeckThemeName;
}

interface ToastContextValue {
  toasts: ToastEntry[];
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ theme?: RetroDeckThemeName; children: React.ReactNode }> = ({
  theme: providerTheme,
  children,
}) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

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
    };
    setToasts((prev) => [...prev, entry]);
    return id;
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <ToastViewport toasts={toasts} providerTheme={providerTheme} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  const callerTheme = useRetroDeckTheme();
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  const toastWithTheme = useCallback(
    (options: ToastOptions) =>
      ctx.toast({ ...options, theme: options.theme ?? callerTheme }),
    [ctx, callerTheme]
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
        return (
          <div
            key={t.id}
            data-retrodeck-theme={entryTheme}
            className={`wc-theme wc-theme--${entryTheme}`}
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
