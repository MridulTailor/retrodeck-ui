import React, { useRef, useState } from 'react';
import { ChromeButton } from './ChromeButton';

/* ---------- OneTimePasswordField ---------- */
export interface OneTimePasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  masked?: boolean;
  'aria-label'?: string;
  className?: string;
}

export const OneTimePasswordField: React.FC<OneTimePasswordFieldProps> = ({
  value,
  onChange,
  length = 6,
  disabled = false,
  masked = false,
  'aria-label': ariaLabel = 'One-time password',
  className = '',
}) => {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length }, (_, idx) => value[idx] ?? '');

  const setAt = (index: number, char: string) => {
    const arr = [...chars];
    arr[index] = char;
    onChange(arr.join('').replace(/\s/g, ''));
  };

  const handleChange = (idx: number, raw: string) => {
    const clean = raw.replace(/[^a-zA-Z0-9]/g, '');
    if (!clean) {
      setAt(idx, '');
      return;
    }
    if (clean.length > 1) {
      const next = (value.slice(0, idx) + clean).slice(0, length);
      onChange(next);
      const focusIdx = Math.min(length - 1, idx + clean.length);
      inputsRef.current[focusIdx]?.focus();
      return;
    }
    setAt(idx, clean[0]);
    if (idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!chars[idx] && idx > 0) {
        e.preventDefault();
        setAt(idx - 1, '');
        inputsRef.current[idx - 1]?.focus();
      } else {
        setAt(idx, '');
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault();
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    inputsRef.current[Math.min(length - 1, pasted.length - 1)]?.focus();
  };

  return (
    <div role="group" aria-label={ariaLabel} className={`wc-otp ${className}`.trim()}>
      {chars.map((ch, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type={masked ? 'password' : 'text'}
          inputMode="numeric"
          maxLength={1}
          disabled={disabled}
          value={ch}
          aria-label={`${ariaLabel} character ${idx + 1}`}
          className="wc-otp__slot"
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
};

/* ---------- PasswordToggleField ---------- */
export interface PasswordToggleFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  invalid?: boolean;
  defaultVisible?: boolean;
}

export const PasswordToggleField: React.FC<PasswordToggleFieldProps> = ({
  invalid = false,
  defaultVisible = false,
  disabled = false,
  className = '',
  ...rest
}) => {
  const [visible, setVisible] = useState(defaultVisible);

  return (
    <div
      className={`wc-input-wrap ${className}`.trim()}
      style={invalid ? { borderTopColor: '#9e1911', borderLeftColor: '#9e1911' } : undefined}
    >
      <input
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className="wc-input-field"
        {...rest}
      />
      <ChromeButton
        variant="square"
        pressed={visible}
        disabled={disabled}
        className="wc-input__toggle-btn"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((prev) => !prev)}
      >
        {visible ? (
          <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M1.5 7s2.2-3.5 5.5-3.5S12.5 7 12.5 7s-2.2 3.5-5.5 3.5S1.5 7 1.5 7z" />
            <circle cx="7" cy="7" r="1.4" fill="currentColor" />
          </svg>
        ) : (
          <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M1.5 7s2.2-3.5 5.5-3.5S12.5 7 12.5 7s-2.2 3.5-5.5 3.5S1.5 7 1.5 7z" />
            <line x1="2" y1="12" x2="12" y2="2" />
          </svg>
        )}
      </ChromeButton>
    </div>
  );
};
