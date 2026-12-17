import React, { useEffect, useState } from 'react';
import { ChromeButton } from './ChromeButton';
import { Window } from './Window';

/** Modal `Window` overlay supporting controlled `open` or uncontrolled `trigger` + `defaultOpen`. */
export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title?: string;
  description?: React.ReactNode;
  width?: number | string;
  role?: 'dialog' | 'alertdialog';
  closeOnBackdropClick?: boolean;
  footer?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title = 'DIALOG',
  description,
  width = 300,
  role = 'dialog',
  closeOnBackdropClick = true,
  footer,
  className = '',
  style,
  children,
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  return (
    <>
      {trigger && (
        <span className="wc-dialog-trigger" onClick={() => setOpen(true)}>
          {trigger}
        </span>
      )}
      {open && (
        <div
          className="wc-dialog-overlay"
          role="presentation"
          onMouseDown={(e) => {
            if (closeOnBackdropClick && e.target === e.currentTarget) {
              setOpen(false);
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
              onClose={() => setOpen(false)}
              className={className}
              style={style}
            >
              {description && <p className="wc-dialog__desc">{description}</p>}
              {children}
              {footer && <div className="wc-dialog__footer">{footer}</div>}
            </Window>
          </div>
        </div>
      )}
    </>
  );
};

export const Modal = Dialog;

export const DialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={`wc-dialog__header ${className}`.trim()} {...rest}>
    {children}
  </div>
);

export const DialogTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <h4 className={`wc-dialog__title ${className}`.trim()} {...rest}>
    {children}
  </h4>
);

export const DialogDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <p className={`wc-dialog__desc ${className}`.trim()} {...rest}>
    {children}
  </p>
);

export const DialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={`wc-dialog__footer ${className}`.trim()} {...rest}>
    {children}
  </div>
);

/** Blocking confirmation `Dialog` requiring explicit Cancel or Confirm action. */
export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title?: string;
  description: React.ReactNode;
  cancelLabel?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  width?: number | string;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title = 'CONFIRM ACTION',
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  onConfirm,
  width = 290,
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title={title}
      description={description}
      width={width}
      role="alertdialog"
      closeOnBackdropClick={false}
      footer={
        <>
          <ChromeButton variant="pill" onClick={() => setOpen(false)}>
            {cancelLabel}
          </ChromeButton>
          <ChromeButton
            variant="pill"
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            {confirmLabel}
          </ChromeButton>
        </>
      }
    />
  );
};
