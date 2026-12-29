export interface TabOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface TabsProps<T extends string = string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function Tabs<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel = 'Abas de navegação',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      style={{
        display: 'flex',
        gap: '6px',
        padding: '4px',
        backgroundColor: 'var(--toca-surface-subtle)',
        borderRadius: 'var(--toca-radius-md)',
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(opt.value)}
            className="toca-pressable"
            style={{
              flex: '1 0 auto',
              minHeight: '38px',
              padding: '0 14px',
              border: 'none',
              borderRadius: 'var(--toca-radius-sm)',
              backgroundColor: selected ? 'var(--toca-surface)' : 'transparent',
              color: selected ? 'var(--toca-text-primary)' : 'var(--toca-text-secondary)',
              fontSize: 'var(--toca-text-sm)',
              fontWeight: selected ? 600 : 500,
              boxShadow: selected ? 'var(--toca-shadow-xs)' : 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: 'var(--toca-radius-pill)',
                  backgroundColor: selected
                    ? 'var(--toca-accent-soft)'
                    : 'rgba(23, 33, 43, 0.08)',
                  color: selected ? 'var(--toca-accent)' : 'var(--toca-text-secondary)',
                }}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
