import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Item, useCollection } from '../hooks/useCollection';
import { Button, Card, FeedbackBanner, Field, PageTitle, inputStyle } from './ui/AdminUI';

export interface FieldConfig {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'date' | 'datetime' | 'checkbox' | 'image' | 'url' | 'number' | 'email';
  options?: (string | [string, string])[];
  required?: boolean;
  initial?: string | boolean;
  placeholder?: string;
}

type Values = Record<string, any>;

const toInput = (field: FieldConfig, value: any) => {
  if (field.type === 'checkbox') return Boolean(value);
  if (value === null || value === undefined) return '';
  if (field.type === 'datetime') {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  return String(value);
};

const initialValues = (fields: FieldConfig[], item?: Item | null): Values =>
  Object.fromEntries(
    fields.map((f) => [
      f.name,
      f.type === 'image'
        ? null
        : item
          ? toInput(f, item[f.name])
          : (f.initial ?? (f.type === 'checkbox' ? false : f.type === 'select' ? [f.options?.[0]].flat()[0] : '')),
    ])
  );

/** Monta o corpo da requisição; com foto nova vai como formulário multipart. */
export const buildBody = (fields: FieldConfig[], values: Values): Values | FormData => {
  const data: Values = {};
  fields.forEach((f) => {
    const value = values[f.name];
    if (f.type === 'image') {
      if (value) data[f.name] = value;
    } else if (f.type === 'date' || f.type === 'datetime') {
      data[f.name] = value === '' ? null : f.type === 'datetime' ? new Date(value).toISOString() : value;
    } else if (f.type === 'number') {
      data[f.name] = value === '' ? 0 : Number(value);
    } else {
      data[f.name] = value;
    }
  });
  if (!Object.values(data).some((v) => v instanceof File)) return data;
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== null) form.append(key, value instanceof File ? value : String(value));
  });
  return form;
};

export const ResourceForm: React.FC<{
  fields: FieldConfig[];
  item?: Item | null;
  submitLabel: string;
  onSubmit: (body: Values | FormData) => Promise<void>;
  onCancel?: () => void;
  successMessage?: string;
}> = ({ fields, item, submitLabel, onSubmit, onCancel, successMessage = 'Salvo com sucesso!' }) => {
  const [values, setValues] = useState<Values>(() => initialValues(fields, item));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [round, setRound] = useState(0);

  const set = (name: string, value: unknown) => setValues((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback('');
    setError('');
    try {
      await onSubmit(buildBody(fields, values));
      setFeedback(successMessage);
      if (!item) {
        setValues(initialValues(fields));
        setRound((r) => r + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar.');
    } finally {
      setBusy(false);
    }
  };

  const control = (f: FieldConfig) => {
    if (f.type === 'textarea')
      return <textarea value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} required={f.required} rows={4} style={{ ...inputStyle, minHeight: '96px' }} placeholder={f.placeholder} />;
    if (f.type === 'select')
      return (
        <select value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} style={inputStyle}>
          {f.options?.map((option) => {
            const [value, label] = Array.isArray(option) ? option : [option, option];
            return <option key={value} value={value}>{label}</option>;
          })}
        </select>
      );
    if (f.type === 'image')
      return <input key={round} type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => set(f.name, e.target.files?.[0] ?? null)} style={inputStyle} />;
    return (
      <input
        type={f.type === 'datetime' ? 'datetime-local' : (f.type ?? 'text')}
        value={values[f.name]}
        onChange={(e) => set(f.name, e.target.value)}
        required={f.required}
        style={inputStyle}
        placeholder={f.placeholder}
      />
    );
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', alignItems: 'start' }}>
      {fields.map((f) =>
        f.type === 'checkbox' ? (
          <label key={f.name} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500 }}>
            <input type="checkbox" checked={values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />
            {f.label}
          </label>
        ) : (
          <div key={f.name} style={f.type === 'textarea' ? { gridColumn: '1 / -1' } : undefined}>
            <Field label={f.label}>{control(f)}</Field>
          </div>
        )
      )}
      <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {feedback && <FeedbackBanner message={feedback} />}
        {error && <FeedbackBanner message={error} tone="error" />}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button type="submit" disabled={busy}>{busy ? 'Salvando…' : submitLabel}</Button>
          {onCancel && <Button variant="tertiary" onClick={onCancel}>Fechar</Button>}
        </div>
      </div>
    </form>
  );
};

export interface ResourcePageProps {
  title: string;
  subtitle: string;
  endpoint: string;
  demo?: Item[];
  fields: FieldConfig[];
  columns: { label: string; render: (item: Item) => React.ReactNode }[];
  newLabel?: string;
  createTo?: string;
  canDelete?: boolean;
  successMessage?: string;
  rowActions?: (item: Item, collection: ReturnType<typeof useCollection<Item>>) => React.ReactNode;
}

const NO_DEMO: Item[] = [];

export const ResourcePage: React.FC<ResourcePageProps> = ({
  title, subtitle, endpoint, demo = NO_DEMO, fields, columns, newLabel = 'Novo', createTo, canDelete = true, successMessage, rowActions,
}) => {
  const navigate = useNavigate();
  const collection = useCollection(endpoint, demo);
  const { items, loading, error, save, remove } = collection;
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Excluir "${item.title || item.name}"? Ele deixa de aparecer no aplicativo.`)) return;
    try {
      await remove(item.id);
      setDeleteError('');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Não foi possível excluir.');
    }
  };

  return (
    <>
      <PageTitle
        title={title}
        subtitle={subtitle}
        actions={
          <Button onClick={() => (createTo ? navigate(createTo) : setEditing('new'))}>
            <Plus size={16} /> {newLabel}
          </Button>
        }
      />
      {(error || deleteError) && <FeedbackBanner message={error || deleteError} tone="error" />}
      {editing && (
        <Card title={editing === 'new' ? newLabel : 'Editar'}>
          <ResourceForm
            key={editing === 'new' ? 'new' : editing.id}
            fields={fields}
            item={editing === 'new' ? null : editing}
            submitLabel="Salvar"
            successMessage={successMessage}
            onCancel={() => setEditing(null)}
            onSubmit={(body) => save(body, editing === 'new' ? undefined : editing.id)}
          />
        </Card>
      )}
      <Card>
        {loading ? (
          <p style={{ margin: 0 }}>Carregando…</p>
        ) : items.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--toca-text-secondary)' }}>Nada cadastrado ainda.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  {columns.map((c) => <th key={c.label}>{c.label}</th>)}
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    {columns.map((c) => <td key={c.label}>{c.render(item)}</td>)}
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {rowActions?.(item, collection)}
                        <Button size="sm" variant="secondary" onClick={() => setEditing(item)}>Editar</Button>
                        {canDelete && <Button size="sm" variant="tertiary" onClick={() => handleDelete(item)}>Excluir</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
};
