import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchBarProps {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onPressTrigger?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  readOnlyTrigger?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value = '',
  onChange,
  onSubmit,
  onPressTrigger,
  placeholder = 'Do que você precisa hoje?',
  autoFocus = false,
  readOnlyTrigger = false,
}) => {
  if (readOnlyTrigger) {
    return (
      <button
        type="button"
        onClick={onPressTrigger}
        className="toca-pressable"
        aria-label={placeholder}
        style={{
          width: '100%',
          minHeight: '52px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '0 18px',
          backgroundColor: 'var(--toca-surface)',
          border: '1.5px solid var(--toca-text-primary)',
          borderRadius: 'var(--toca-radius-pill)',
          color: 'var(--toca-text-secondary)',
          fontSize: 'var(--toca-text-base)',
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        <Search size={19} color="var(--toca-text-primary)" strokeWidth={2.2} aria-hidden="true" />
        <span style={{ flex: 1, fontWeight: 400 }}>{placeholder}</span>
      </button>
    );
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
      style={{
        width: '100%',
        minHeight: '50px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0 16px',
        backgroundColor: 'var(--toca-surface)',
        border: '1.5px solid var(--toca-text-primary)',
        borderRadius: 'var(--toca-radius-pill)',
        boxShadow: 'var(--toca-shadow-xs)',
      }}
    >
      <Search size={18} color="var(--toca-text-primary)" strokeWidth={2.2} aria-hidden="true" />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        style={{
          flex: 1,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontSize: 'var(--toca-text-base)',
          color: 'var(--toca-text-primary)',
          padding: '10px 0',
        }}
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Limpar busca"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: 'var(--toca-surface-subtle)',
            color: 'var(--toca-text-secondary)',
            cursor: 'pointer',
          }}
        >
          <X size={15} />
        </button>
      )}
    </form>
  );
};
