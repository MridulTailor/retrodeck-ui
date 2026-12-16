import React, { useEffect } from 'react';
import { ChromeButton } from './ChromeButton';
import { Window } from './Window';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  width?: number | string;
  role?: 'dialog' | 'alertdialog';
  closeOnBackdropClick?: boolean;
  footer?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  width = 300,
  role = 'dialog',
  closeOnBackdropClick = true,
  footer,
  className = '',
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="wc-dialog-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
          onOpenChange(false);
        }
      }}
    >
      <div role={role} aria-modal="true" aria-label={title}>
        <Window
          title={title}
          variant="navy"
          width={width}
          showMinimize={false}
          showShade={false}
          onClose={() => onOpenChange(false)}
          className={className}
        >
          {description && <p className="wc-dialog__desc">{description}</p>}
          {children}
          {footer && <div className="wc-dialog__footer">{footer}</div>}
        </Window>
      </div>
    </div>
  );
};

export interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description: React.ReactNode;
  cancelLabel?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  width?: number | string;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({
  open,
  onOpenChange,
  title = 'CONFIRM ACTION',
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  onConfirm,
  width = 290,
}) => {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      width={width}
      role="alertdialog"
      closeOnBackdropClick={false}
      footer={
        <>
          <ChromeButton variant="pill" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </ChromeButton>
          <ChromeButton
            variant="pill"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </ChromeButton>
        </>
      }
    />
  );
};
