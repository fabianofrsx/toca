import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    minHeight: '38px',
    padding: '0 14px',
    fontSize: 'var(--toca-text-sm)',
    borderRadius: 'var(--toca-radius-sm)',
  },
  md: {
    minHeight: '46px',
    padding: '0 18px',
    fontSize: 'var(--toca-text-base)',
    borderRadius: 'var(--toca-radius-sm)',
  },
  lg: {
    minHeight: '52px',
    padding: '0 22px',
    fontSize: 'var(--toca-text-md)',
    borderRadius: 'var(--toca-radius-md)',
  },
};

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--toca-accent)',
    color: 'var(--toca-accent-contrast)',
    border: 'none',
    boxShadow: '0 4px 14px rgba(23, 33, 43, 0.14)',
  },
  secondary: {
    backgroundColor: 'var(--toca-accent-soft)',
    color: 'var(--toca-accent)',
    border: '1px solid var(--toca-accent-border)',
    boxShadow: 'none',
  },
  tertiary: {
    backgroundColor: 'transparent',
    color: 'var(--toca-text-primary)',
    border: '1px solid var(--toca-divider)',
    boxShadow: 'none',
  },
  danger: {
    backgroundColor: 'var(--toca-error)',
    color: '#FFFFFF',
    border: 'none',
    boxShadow: '0 4px 12px rgba(220, 68, 68, 0.2)',
  },
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  children,
  style,
  className = '',
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`toca-pressable ${className}`.trim()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.56 : 1,
        width: fullWidth ? '100%' : undefined,
        whiteSpace: 'nowrap',
        ...sizeStyles[size],
        ...variantStyles[variant],
        ...style,
      }}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          style={{
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            border: '2px solid currentColor',
            borderRightColor: 'transparent',
            animation: 'tocaSpin 650ms linear infinite',
          }}
        />
      ) : (
        leftIcon && <span style={{ display: 'inline-flex' }}>{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span style={{ display: 'inline-flex' }}>{rightIcon}</span>}
    </button>
  );
};
