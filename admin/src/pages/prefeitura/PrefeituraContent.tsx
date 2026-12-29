import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { ResourcePage } from '../../components/ResourcePage';
import { Item, useCollection } from '../../hooks/useCollection';
import { DEMO_POSTS } from '../../services/demoState';
import { PostRecord } from '../../types/admin';
import {
  Badge,
  Button,
  Card,
  FeedbackBanner,
  Field,
  PageTitle,
  StatusBadge,
  inputStyle,
} from '../../components/ui/AdminUI';

const CATEGORIES = ['Comunicados', 'Avisos', 'Campanhas', 'Serviços', 'Obras', 'Saúde', 'Educação', 'Assistência', 'Cultura', 'Administração'];

export const PrefeituraPostsView: React.FC<{ demo: PostRecord[] }> = ({ demo }) => (
  <ResourcePage
    title="Comunicados oficiais"
    subtitle="Publique ou arquive informações institucionais (sem anúncios comerciais)"
    endpoint="/api/v1/municipal/posts/"
    demo={demo as unknown as Item[]}
    newLabel="Novo comunicado"
    createTo="/prefeitura/comunicados/novo"
    fields={[
      { name: 'title', label: 'Título', required: true },
      { name: 'category', label: 'Categoria', type: 'select', options: CATEGORIES },
      { name: 'department', label: 'Secretaria responsável', required: true },
      { name: 'summary', label: 'Resumo curto' },
      { name: 'cover_image', label: 'Foto de capa', type: 'image' },
      { name: 'content', label: 'Conteúdo completo', type: 'textarea', required: true },
    ]}
    columns={[
      { label: 'Título', render: (p) => <strong>{p.title}</strong> },
      { label: 'Secretaria', render: (p) => p.department },
      { label: 'Categoria', render: (p) => <Badge tone="civic">{p.category}</Badge> },
      { label: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    ]}
    rowActions={(p, col) => (
      <>
        {p.status !== 'published' && <Button size="sm" onClick={() => col.act(p.id, 'publish', { status: 'published' })}>Publicar</Button>}
        {p.status !== 'archived' && <Button size="sm" variant="tertiary" onClick={() => col.act(p.id, 'archive', { status: 'archived' })}>Arquivar</Button>}
      </>
    )}
  />
);

/**
 * Fluxo D: Prefeitura cria comunicado, visualiza prévia e publica no aplicativo.
 */
export const PrefeituraCreatePost: React.FC = () => {
  const navigate = useNavigate();
  const posts = useCollection('/api/v1/municipal/posts/', DEMO_POSTS as unknown as Item[]);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Saúde');
  const [department, setDepartment] = useState('Secretaria de Comunicação');
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await posts.save({ title, summary, content, category, department, status });
    } catch (err) {
      setFeedback('');
      setError(err instanceof Error ? err.message : 'Não foi possível publicar.');
      return;
    }
    setFeedback(
      status === 'published'
        ? 'Comunicado publicado e disponível no aplicativo do cidadão!'
        : 'Comunicado salvo com sucesso!'
    );
  };

  return (
    <>
      <PageTitle
        title="Novo comunicado oficial"
        subtitle="Preencha os dados, confira a prévia institucional e publique"
      />
      <div className="admin-grid-2">
        <Card title="Dados do comunicado">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Field label="Título">
              <input value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} placeholder="Ex.: Vacinação ampliada nos postos de saúde" />
            </Field>
            <div className="admin-grid-2">
              <Field label="Categoria">
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                  {['Comunicados', 'Avisos', 'Campanhas', 'Serviços', 'Obras', 'Saúde', 'Educação', 'Assistência', 'Cultura', 'Administração'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Secretaria responsável">
                <input value={department} onChange={(e) => setDepartment(e.target.value)} required style={inputStyle} />
              </Field>
            </div>
            <Field label="Resumo curto">
              <input value={summary} onChange={(e) => setSummary(e.target.value)} style={inputStyle} placeholder="Exibido no card da Home" />
            </Field>
            <Field label="Conteúdo completo">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={5}
                style={{ ...inputStyle, minHeight: '110px', resize: 'vertical' }}
                placeholder="Digite o comunicado institucional..."
              />
            </Field>
            <Field label="Ação de publicação">
              <select value={status} onChange={(e) => setStatus(e.target.value as 'published' | 'draft')} style={inputStyle}>
                <option value="published">Publicar imediatamente</option>
                <option value="draft">Salvar como rascunho</option>
              </select>
            </Field>
            {feedback && <FeedbackBanner message={feedback} />}
            {error && <FeedbackBanner message={error} tone="error" />}
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button type="submit">Publicar comunicado</Button>
              <Button variant="tertiary" onClick={() => navigate('/prefeitura/comunicados')}>Cancelar</Button>
            </div>
          </form>
        </Card>

        {/* Live Institutional Mobile Preview */}
        <Card title="Prévia no aplicativo" subtitle="Identificação visual oficial — livre de anúncios">
          <div
            style={{
              background: 'var(--toca-civic-bg)',
              border: '1px solid var(--toca-civic-border)',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <Badge tone="civic"><Landmark size={12} /> {department}</Badge>
              <Badge>{category}</Badge>
            </div>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700 }}>
              {title || 'Título do comunicado aparecerá aqui'}
            </h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--toca-text-secondary)', lineHeight: 1.55 }}>
              {summary || content || 'Escreva o conteúdo ao lado para visualizar a prévia exata que o cidadão verá na Home.'}
            </p>
          </div>
        </Card>
      </div>
    </>
  );
};
