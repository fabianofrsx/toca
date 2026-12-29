import React from 'react';

export type BadgeTone = 'default' | 'accent' | 'success' | 'warning' | 'error' | 'civic';

const badgeTones: Record<BadgeTone, React.CSSProperties> = {
  default: { background: 'var(--toca-surface-subtle)', color: 'var(--toca-text-secondary)' },
  accent: { background: 'var(--toca-accent-soft)', color: 'var(--toca-accent)' },
  success: { background: 'var(--toca-success-soft)', color: 'var(--toca-success)' },
  warning: { background: 'var(--toca-warning-soft)', color: '#B45309' },
  error: { background: 'var(--toca-error-soft)', color: 'var(--toca-error)' },
  civic: { background: '#DBEAFE', color: 'var(--toca-civic-text)' },
};

export const Badge: React.FC<{ children: React.ReactNode; tone?: BadgeTone }> = ({
  children,
  tone = 'default',
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '3px 10px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: 600,
      whiteSpace: 'nowrap',
      ...badgeTones[tone],
    }}
  >
    {children}
  </span>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { label: string; tone: BadgeTone }> = {
    published: { label: 'Publicado', tone: 'success' },
    active: { label: 'Ativo', tone: 'success' },
    pending: { label: 'Aguardando aprovação', tone: 'warning' },
    draft: { label: 'Rascunho', tone: 'default' },
    scheduled: { label: 'Agendado', tone: 'accent' },
    rejected: { label: 'Rejeitado', tone: 'error' },
    archived: { label: 'Arquivado', tone: 'default' },
    paused: { label: 'Pausado', tone: 'warning' },
    ended: { label: 'Encerrado', tone: 'default' },
    inactive: { label: 'Inativo', tone: 'default' },
  };
  const info = map[status] || { label: status, tone: 'default' as BadgeTone };
  return <Badge tone={info.tone}>{info.label}</Badge>;
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger';
  size?: 'sm' | 'md';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  style,
  children,
  type = 'button',
  ...rest
}) => {
  const variants: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--toca-accent)', color: '#fff', border: 'none' },
    secondary: {
      background: 'var(--toca-accent-soft)',
      color: 'var(--toca-accent)',
      border: '1px solid var(--toca-accent-border)',
    },
    tertiary: {
      background: 'var(--toca-surface)',
      color: 'var(--toca-text-primary)',
      border: '1px solid var(--toca-divider)',
    },
    danger: { background: 'var(--toca-error)', color: '#fff', border: 'none' },
  };

  return (
    <button
      type={type}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '7px',
        height: size === 'sm' ? '34px' : '42px',
        padding: size === 'sm' ? '0 12px' : '0 16px',
        borderRadius: '11px',
        fontSize: size === 'sm' ? '13px' : '14px',
        fontWeight: 600,
        cursor: rest.disabled ? 'not-allowed' : 'pointer',
        opacity: rest.disabled ? 0.55 : 1,
        whiteSpace: 'nowrap',
        ...variants[variant],
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, subtitle, action, children, style }) => (
  <section
    style={{
      background: 'var(--toca-surface)',
      borderRadius: '18px',
      border: '1px solid var(--toca-divider)',
      boxShadow: 'var(--toca-shadow-xs)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      ...style,
    }}
  >
    {(title || action) && (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          {title && <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>{title}</h2>}
          {subtitle && <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--toca-text-secondary)' }}>{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  helper?: string;
  icon?: React.ReactNode;
  accent?: string;
}> = ({ label, value, helper, icon, accent = 'var(--toca-accent)' }) => (
  <div
    style={{
      background: 'var(--toca-surface)',
      borderRadius: '16px',
      border: '1px solid var(--toca-divider)',
      boxShadow: 'var(--toca-shadow-xs)',
      padding: '18px',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: '12px',
    }}
  >
    <div>
      <span style={{ fontSize: '13px', color: 'var(--toca-text-secondary)', fontWeight: 500 }}>{label}</span>
      <div style={{ fontSize: '26px', fontWeight: 700, letterSpacing: '-0.03em', marginTop: '6px' }}>{value}</div>
      {helper && <span style={{ fontSize: '12px', color: 'var(--toca-text-muted)', marginTop: '4px', display: 'block' }}>{helper}</span>}
    </div>
    {icon && (
      <span
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          background: 'var(--toca-surface-subtle)',
          color: accent,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </span>
    )}
  </div>
);

export const PageTitle: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
    <div>
      <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, letterSpacing: '-0.025em' }}>{title}</h1>
      {subtitle && <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'var(--toca-text-secondary)' }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>{actions}</div>}
  </div>
);

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
    <span>{label}</span>
    {children}
  </label>
);

export const inputStyle: React.CSSProperties = {
  width: '100%',
  minHeight: '42px',
  padding: '9px 12px',
  borderRadius: '10px',
  border: '1px solid var(--toca-divider)',
  background: 'var(--toca-surface)',
  color: 'var(--toca-text-primary)',
  fontSize: '14px',
};

export const MiniBarChart: React.FC<{
  data: { label: string; value: number }[];
  color?: string;
}> = ({ data, color = 'var(--toca-accent)' }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '148px', paddingTop: '12px' }}>
      {data.map((point) => (
        <div
          key={point.label}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            height: '100%',
            justifyContent: 'flex-end',
          }}
        >
          <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--toca-text-secondary)' }}>
            {point.value}
          </span>
          <div
            style={{
              width: '100%',
              maxWidth: '42px',
              height: `${Math.max(8, Math.round((point.value / max) * 96))}px`,
              borderRadius: '8px 8px 4px 4px',
              background: color,
              opacity: 0.9,
            }}
          />
          <span style={{ fontSize: '11.5px', color: 'var(--toca-text-muted)' }}>{point.label}</span>
        </div>
      ))}
    </div>
  );
};

export const FeedbackBanner: React.FC<{
  message: string;
  tone?: 'success' | 'error' | 'info';
}> = ({ message, tone = 'success' }) => {
  if (!message) return null;
  const styles: Record<string, React.CSSProperties> = {
    success: { background: 'var(--toca-success-soft)', color: '#065F46', border: '1px solid #A7F3D0' },
    error: { background: 'var(--toca-error-soft)', color: '#991B1B', border: '1px solid #FECACA' },
    info: { background: 'var(--toca-accent-soft)', color: '#1E40AF', border: '1px solid var(--toca-accent-border)' },
  };
  return (
    <div
      role="status"
      style={{
        padding: '11px 14px',
        borderRadius: '12px',
        fontSize: '13.5px',
        fontWeight: 600,
        ...styles[tone],
      }}
    >
      {message}
    </div>
  );
};
