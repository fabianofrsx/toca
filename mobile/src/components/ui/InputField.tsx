import React, { useId } from 'react';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  helperText,
  error,
  leftIcon,
  rightElement,
  id,
  style,
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: 'var(--toca-text-sm)',
            fontWeight: 600,
            color: 'var(--toca-text-primary)',
          }}
        >
          {label}
        </label>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          minHeight: '48px',
          padding: '0 14px',
          backgroundColor: 'var(--toca-surface)',
          borderRadius: 'var(--toca-radius-sm)',
          border: `1.5px solid ${error ? 'var(--toca-error)' : 'var(--toca-divider)'}`,
          transition: 'border-color var(--toca-duration-fast) var(--toca-ease)',
        }}
      >
        {leftIcon && (
          <span style={{ display: 'flex', color: 'var(--toca-text-secondary)', flexShrink: 0 }}>
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          style={{
            flex: 1,
            width: '100%',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: 'var(--toca-text-primary)',
            fontSize: 'var(--toca-text-base)',
            padding: '10px 0',
            ...style,
          }}
          {...rest}
        />
        {rightElement && <span style={{ display: 'flex', flexShrink: 0 }}>{rightElement}</span>}
      </div>
      {error ? (
        <span
          id={errorId}
          role="alert"
          style={{
            fontSize: 'var(--toca-text-xs)',
            color: 'var(--toca-error)',
            fontWeight: 500,
          }}
        >
          {error}
        </span>
      ) : (
        helperText && (
          <span
            id={helperId}
            style={{
              fontSize: 'var(--toca-text-xs)',
              color: 'var(--toca-text-secondary)',
            }}
          >
            {helperText}
          </span>
        )
      )}
    </div>
  );
};
