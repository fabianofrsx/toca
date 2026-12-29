import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { Badge, Chip, ChipGroup, StateView } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { ContentCard } from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { OfficialPostCategory } from '../types/domain';

const POST_CATEGORIES: ('Todos' | OfficialPostCategory)[] = [
  'Todos',
  'Comunicados',
  'Avisos',
  'Campanhas',
  'Serviços',
  'Obras',
  'Saúde',
  'Educação',
  'Assistência',
  'Cultura',
  'Administração',
];

export const OfficialPostsPage: React.FC = () => {
  const history = useHistory();
  const { officialPosts } = useCatalog();
  const [category, setCategory] = useState<'Todos' | OfficialPostCategory>('Todos');

  const filtered = useMemo(
    () =>
      officialPosts.filter(
        (post) => category === 'Todos' || post.category === category
      ),
    [officialPosts, category]
  );

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader
        title="Prefeitura"
        subtitle="Comunicados e avisos institucionais"
        showBack
        rightElement={
          <Badge variant="civic" icon={<Landmark size={12} />}>
            Oficial
          </Badge>
        }
      />

      <div className="toca-container" style={{ marginBottom: '12px' }}>
        <div
          style={{
            padding: '14px',
            borderRadius: 'var(--toca-radius-lg)',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--toca-civic-border)',
            boxShadow: 'var(--toca-shadow-xs)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <img
            src="/brand/prefeitura-uniao-dos-palmares.png"
            alt="Prefeitura União dos Palmares — Tocando pra Frente"
            style={{ height: '46px', width: 'auto', alignSelf: 'flex-start', objectFit: 'contain' }}
          />
          <p
            style={{
              margin: 0,
              fontSize: 'var(--toca-text-xs)',
              color: 'var(--toca-civic-text)',
              lineHeight: 1.45,
            }}
          >
            Espaço institucional livre de anúncios comerciais. Os registros marcados como <strong>Exemplo</strong> são demonstrativos do MVP.
          </p>
        </div>
      </div>

      <ChipGroup ariaLabel="Categorias de comunicados">
        {POST_CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            active={category === cat}
            onClick={() => setCategory(cat)}
          />
        ))}
      </ChipGroup>

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' }}>
        {filtered.length === 0 ? (
          <StateView
            kind="no-results"
            onAction={() => setCategory('Todos')}
          />
        ) : (
          filtered.map((post) => (
            <ContentCard
              key={post.id}
              post={post}
              onOpen={(item) => history.push(`/prefeitura/${item.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
};
