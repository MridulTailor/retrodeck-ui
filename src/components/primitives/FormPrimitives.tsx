import React, { createContext, useContext, useId, useState } from 'react';
import { ChromeButton, type ChromeButtonProps } from './ChromeButton';

/* ---------- Label ---------- */
export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  pixel?: boolean;
  required?: boolean;
  disabled?: boolean;
}

export const Label: React.FC<LabelProps> = ({
  pixel = false,
  required = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) => (
  <label
    className={`wc-label ${pixel ? 'wc-label--pixel' : ''} ${disabled ? 'wc-label--disabled' : ''} ${className}`.trim()}
    {...rest}
  >
    <span>{children}</span>
    {required && (
      <span className="wc-label__req" aria-hidden="true">
        *
      </span>
    )}
  </label>
);

/* ---------- Input (Cobalt LCD Well) ---------- */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ invalid = false, className = '', ...rest }, ref) => (
    <div
      className={`wc-input-wrap ${className}`.trim()}
      style={invalid ? { borderTopColor: '#9e1911', borderLeftColor: '#9e1911' } : undefined}
    >
      <input ref={ref} aria-invalid={invalid || undefined} className="wc-input-field" {...rest} />
    </div>
  )
);
Input.displayName = 'Input';

/* ---------- Form & Built-In Validation ---------- */
export interface FormValidationRules {
  required?: string | boolean;
  minLength?: { value: number; message: string };
  maxLength?: { value: number; message: string };
  pattern?: { value: RegExp; message: string };
  validate?: (value: string) => string | undefined;
}

interface FormContextValue {
  errors: Record<string, string | undefined>;
  registerField: (name: string, rules?: FormValidationRules) => void;
  validateField: (name: string, value: string) => string | undefined;
}

const FormContext = createContext<FormContextValue | null>(null);

export interface FormProps {
  onSubmit: (values: Record<string, string>) => void;
  onInvalidSubmit?: (errors: Record<string, string>) => void;
  className?: string;
  children: React.ReactNode;
}

export const Form: React.FC<FormProps> = ({
  onSubmit,
  onInvalidSubmit,
  className = '',
  children,
}) => {
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const rulesRef = React.useRef<Record<string, FormValidationRules | undefined>>({});

  const registerField = (name: string, rules?: FormValidationRules) => {
    rulesRef.current[name] = rules;
  };

  const evaluate = (name: string, value: string): string | undefined => {
    const rules = rulesRef.current[name];
    if (!rules) return undefined;
    if (rules.required && !value.trim()) {
      return typeof rules.required === 'string' ? rules.required : `${name} is required`;
    }
    if (rules.minLength && value.length < rules.minLength.value) {
      return rules.minLength.message;
    }
    if (rules.maxLength && value.length > rules.maxLength.value) {
      return rules.maxLength.message;
    }
    if (rules.pattern && !rules.pattern.value.test(value)) {
      return rules.pattern.message;
    }
    if (rules.validate) {
      return rules.validate(value);
    }
    return undefined;
  };

  const validateField = (name: string, value: string) => {
    const err = evaluate(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
    return err;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const values: Record<string, string> = {};
    const nextErrors: Record<string, string> = {};

    Object.keys(rulesRef.current).forEach((name) => {
      const val = String(formData.get(name) ?? '');
      values[name] = val;
      const err = evaluate(name, val);
      if (err) nextErrors[name] = err;
    });

    formData.forEach((val, key) => {
      if (!(key in values)) values[key] = String(val);
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      onInvalidSubmit?.(nextErrors);
      return;
    }
    onSubmit(values);
  };

  return (
    <FormContext.Provider value={{ errors, registerField, validateField }}>
      <form noValidate onSubmit={handleSubmit} className={`wc-form ${className}`.trim()}>
        {children}
      </form>
    </FormContext.Provider>
  );
};

export interface FormFieldProps {
  name: string;
  label: React.ReactNode;
  rules?: FormValidationRules;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  className?: string;
  children?: (fieldProps: {
    id: string;
    name: string;
    invalid: boolean;
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  }) => React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  rules,
  defaultValue,
  placeholder,
  type = 'text',
  className = '',
  children,
}) => {
  const ctx = useContext(FormContext);
  const id = useId();
  ctx?.registerField(name, rules);
  const error = ctx?.errors[name];

  const fieldProps = {
    id,
    name,
    invalid: Boolean(error),
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      ctx?.validateField(name, e.target.value);
    },
  };

  return (
    <div className={`wc-form__field ${className}`.trim()}>
      <Label htmlFor={id} pixel required={Boolean(rules?.required)}>
        {label}
      </Label>
      {children ? (
        children(fieldProps)
      ) : (
        <Input
          id={id}
          name={name}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          invalid={Boolean(error)}
          onBlur={fieldProps.onBlur}
        />
      )}
      {error && <FormMessage>{error}</FormMessage>}
    </div>
  );
};

export const FormMessage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div role="alert" className="wc-form__message">
    {children}
  </div>
);

export const FormSubmit: React.FC<Omit<ChromeButtonProps, 'type'>> = ({
  variant = 'pill',
  ...props
}) => <ChromeButton type="submit" variant={variant} {...props} />;
