import React, { useMemo } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Heart,
  Mail,
  MapPin,
  Share2,
} from 'lucide-react';
import { Badge, Button, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { openExternalUrl, shareContentItem } from '../utils/actions';

export const OpportunityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const { opportunities } = useCatalog();
  const opportunity = useMemo(() => opportunities.find((o) => o.id === id), [opportunities, id]);

  if (!opportunity) {
    return (
      <div className="toca-app-shell toca-container" style={{ paddingTop: '32px' }}>
        <StateView kind="unavailable" onAction={() => history.replace('/oportunidades')} />
      </div>
    );
  }

  const fav = isFavorite('opportunity', opportunity.id);

  const handleShare = async () => {
    const status = await shareContentItem({
      title: opportunity.title,
      text: `${opportunity.organization} · Prazo: ${opportunity.deadlineLabel}`,
      url: opportunity.applicationUrl,
    });
    if (status === 'copied') showToast('Oportunidade copiada para compartilhar', 'success');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="Detalhes da oportunidade"
        showBack
        rightElement={
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartilhar oportunidade"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                border: '1px solid var(--toca-divider)',
                backgroundColor: 'var(--toca-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Share2 size={17} />
            </button>
            <button
              type="button"
              onClick={() => {
                const added = toggleFavorite('opportunity', opportunity.id);
                showToast(added ? 'Oportunidade salva nos favoritos' : 'Removida dos favoritos', added ? 'success' : 'info');
              }}
              aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
              aria-pressed={fav}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                border: '1px solid var(--toca-divider)',
                backgroundColor: 'var(--toca-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Heart
                size={17}
                color={fav ? 'var(--toca-error)' : 'var(--toca-text-primary)'}
                fill={fav ? 'var(--toca-error)' : 'none'}
              />
            </button>
          </div>
        }
      />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <section
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <Badge variant="accent">{opportunity.category}</Badge>
            <Badge variant="default">{opportunity.publishedAtLabel}</Badge>
            {opportunity.isDemo && <Badge variant="demo">Demo</Badge>}
          </div>

          <h2 style={{ margin: 0, fontSize: 'var(--toca-text-xl)', fontWeight: 700, lineHeight: 1.25 }}>
            {opportunity.title}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={16} color="var(--toca-accent)" />
              <strong style={{ color: 'var(--toca-text-primary)' }}>{opportunity.organization}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} color="var(--toca-accent)" />
              <span>{opportunity.location}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CalendarClock size={16} color="var(--toca-accent)" />
              <span>
                Prazo de inscrição: <strong style={{ color: 'var(--toca-text-primary)' }}>{opportunity.deadlineLabel}</strong>
              </span>
            </div>
            {opportunity.contact && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={16} color="var(--toca-accent)" />
                <span>Contato: {opportunity.contact}</span>
              </div>
            )}
          </div>
        </section>

        <section
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Descrição
            </h3>
            <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-secondary)', lineHeight: 1.6 }}>
              {opportunity.description}
            </p>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Requisitos
            </h3>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {opportunity.requirements.map((req) => (
                <li
                  key={req}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    fontSize: 'var(--toca-text-sm)',
                    color: 'var(--toca-text-primary)',
                  }}
                >
                  <CheckCircle2 size={16} color="var(--toca-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {opportunity.benefits && opportunity.benefits.length > 0 && (
            <div>
              <h3 style={{ margin: '0 0 8px', fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
                Benefícios informados
              </h3>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {opportunity.benefits.map((b) => (
                  <Badge key={b} variant="success">
                    {b}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* External application link only (Spec 4.3: no internal application in MVP) */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          rightIcon={<ExternalLink size={17} />}
          onClick={() => openExternalUrl(opportunity.applicationUrl)}
        >
          Acessar link de inscrição / candidatura
        </Button>
      </div>
    </div>
  );
};
