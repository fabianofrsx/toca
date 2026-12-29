import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, Plus } from 'lucide-react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { apiRequest } from '../../services/api';
import { EventRecord, PostRecord } from '../../types/admin';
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

export const PrefeituraPostsList: React.FC<{
  posts: PostRecord[];
  onPublish: (id: string) => void;
  onArchive: (id: string) => void;
}> = ({ posts, onPublish, onArchive }) => {
  const navigate = useNavigate();
  return (
    <>
      <PageTitle
        title="Comunicados oficiais"
        subtitle="Publique, agende ou arquive informações institucionais (sem anúncios comerciais)"
        actions={
          <Button onClick={() => navigate('/prefeitura/comunicados/novo')}>
            <Plus size={16} /> Novo comunicado
          </Button>
        }
      />
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Secretaria</th>
                <th>Categoria</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.title}</strong></td>
                  <td>{p.department}</td>
                  <td><Badge tone="civic">{p.category}</Badge></td>
                  <td><StatusBadge status={p.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {p.status !== 'published' && (
                        <Button size="sm" onClick={() => onPublish(p.id)}>Publicar</Button>
                      )}
                      {p.status !== 'archived' && (
                        <Button size="sm" variant="tertiary" onClick={() => onArchive(p.id)}>Arquivar</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

/**
 * Fluxo D: Prefeitura cria comunicado, visualiza prévia e publica no aplicativo.
 */
export const PrefeituraCreatePost: React.FC<{
  onCreated: (post: PostRecord) => void;
}> = ({ onCreated }) => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Saúde');
  const [department, setDepartment] = useState('Secretaria de Comunicação');
  const [status, setStatus] = useState<'published' | 'draft' | 'scheduled'>('published');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { title, summary, content, category, department, status };
    let created: PostRecord;

    if (session?.mode === 'api' && session.accessToken) {
      created = await apiRequest<PostRecord>('/api/v1/municipal/posts/', {
        method: 'POST',
        body: payload,
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    } else {
      created = {
        id: `post-${Date.now()}`,
        ...payload,
        published_at: status === 'published' ? new Date().toISOString() : null,
        is_demo: true,
      };
    }

    onCreated(created);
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
              <select value={status} onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'scheduled')} style={inputStyle}>
                <option value="published">Publicar imediatamente</option>
                <option value="draft">Salvar como rascunho</option>
                <option value="scheduled">Agendar publicação</option>
              </select>
            </Field>
            {feedback && <FeedbackBanner message={feedback} />}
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

export const PrefeituraEventsList: React.FC<{ events: EventRecord[] }> = ({ events }) => {
  const navigate = useNavigate();
  return (
    <>
      <PageTitle
        title="Eventos da cidade"
        subtitle="Programações culturais, esportivas e comunitárias"
        actions={
          <Button onClick={() => navigate('/prefeitura/eventos/novo')}>
            <Plus size={16} /> Novo evento
          </Button>
        }
      />
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Evento</th>
                <th>Categoria</th>
                <th>Local</th>
                <th>Data</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td><strong>{ev.title}</strong></td>
                  <td><Badge tone="accent">{ev.category}</Badge></td>
                  <td>{ev.location}</td>
                  <td>{ev.start_date.slice(0, 16).replace('T', ' ')}</td>
                  <td><StatusBadge status={ev.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const PrefeituraCreateEvent: React.FC<{ onCreated: (ev: EventRecord) => void }> = ({ onCreated }) => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cultura');
  const [startDate, setStartDate] = useState('2027-01-10T18:00');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [organizer, setOrganizer] = useState('Secretaria de Cultura');
  const [description, setDescription] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      category,
      start_date: startDate,
      location,
      address,
      organizer,
      description,
      is_free: isFree,
      is_sponsored: false,
      status: 'published' as const,
    };
    let created: EventRecord;
    if (session?.mode === 'api' && session.accessToken) {
      created = await apiRequest<EventRecord>('/api/v1/municipal/events/', {
        method: 'POST',
        body: payload,
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    } else {
      created = { id: `evt-${Date.now()}`, ...payload };
    }
    onCreated(created);
    setFeedback('Evento criado e publicado!');
  };

  return (
    <>
      <PageTitle title="Criar evento" subtitle="Divulgue uma programação oficial ou comunitária na agenda da cidade" />
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '600px' }}>
          <Field label="Título do evento">
            <input value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} />
          </Field>
          <div className="admin-grid-2">
            <Field label="Categoria">
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                {['Música', 'Cultura', 'Esportes', 'Religiosos', 'Infantil', 'Outros'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Data e horário">
              <input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} required style={inputStyle} />
            </Field>
          </div>
          <div className="admin-grid-2">
            <Field label="Local">
              <input value={location} onChange={(e) => setLocation(e.target.value)} required style={inputStyle} placeholder="Ex.: Praça Basiliano Sarmento" />
            </Field>
            <Field label="Organizador">
              <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} style={inputStyle} />
            </Field>
          </div>
          <Field label="Endereço">
            <input value={address} onChange={(e) => setAddress(e.target.value)} style={inputStyle} />
          </Field>
          <Field label="Descrição">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={4} style={{ ...inputStyle, minHeight: '96px' }} />
          </Field>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500 }}>
            <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
            Entrada gratuita
          </label>
          {feedback && <FeedbackBanner message={feedback} />}
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button type="submit">Publicar evento</Button>
            <Button variant="tertiary" onClick={() => navigate('/prefeitura/eventos')}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </>
  );
};
