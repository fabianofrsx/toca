import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
} from 'lucide-react';
import { useTenantTheme } from '../theme/TenantThemeContext';
import { useFavorites } from '../hooks/useFavorites';
import { useAuth } from '../hooks/useAuth';
import { useCatalog } from '../hooks/useCatalog';
import {
  Avatar,
  Badge,
  SearchBar,
  SectionHeader,
  useToast,
} from '../components/ui';
import {
  BannerCarousel,
  ContentCard,
  EventCard,
  OfferCard,
  OpportunityCard,
  TourismCard,
} from '../components/cards';
import { DetailSheet, SelectedEntity } from '../components/modals/DetailSheet';
import { HomeSectionKey, ModuleKey } from '../types/domain';

interface QuickShortcut {
  id: string;
  label: string;
  moduleKey: ModuleKey;
  path: string;
}

const QUICK_SHORTCUTS: QuickShortcut[] = [
  {
    id: 'comercio',
    label: 'Comércio',
    moduleKey: 'explore',
    path: '/tabs/explorar',
  },
  {
    id: 'eventos',
    label: 'Eventos',
    moduleKey: 'events',
    path: '/tabs/eventos',
  },
  {
    id: 'empregos',
    label: 'Empregos',
    moduleKey: 'opportunities',
    path: '/oportunidades?categoria=Empregos',
  },
  {
    id: 'cursos',
    label: 'Cursos',
    moduleKey: 'opportunities',
    path: '/oportunidades?categoria=Cursos',
  },
  {
    id: 'prefeitura',
    label: 'Prefeitura',
    moduleKey: 'official_posts',
    path: '/prefeitura',
  },
  {
    id: 'turismo',
    label: 'Turismo',
    moduleKey: 'tourism',
    path: '/turismo',
  },
];

export const HomePage: React.FC = () => {
  const history = useHistory();
  const { municipality, isModuleEnabled, homeSections } = useTenantTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { user, isAuthenticated } = useAuth();
  const {
    banners,
    events,
    offers,
    opportunities,
    officialPosts,
    tourismPlaces,
    notifications,
  } = useCatalog();
  const { showToast } = useToast();
  const [selected, setSelected] = useState<SelectedEntity>(null);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const visibleShortcuts = useMemo(
    () => QUICK_SHORTCUTS.filter((item) => isModuleEnabled(item.moduleKey)),
    [isModuleEnabled]
  );

  const renderSection = (sectionKey: HomeSectionKey) => {
    switch (sectionKey) {
      case 'banners':
        if (banners.length === 0) return null;
        return (
          <div key="banners" className="toca-animate-in">
            <BannerCarousel
              banners={banners}
              onSelectBanner={(banner) => history.push(banner.destinationPath)}
            />
          </div>
        );

      case 'events':
        if (!isModuleEnabled('events') || events.length === 0) return null;
        return (
          <section key="events" aria-label="Acontece na cidade" className="toca-animate-in">
            <SectionHeader
              title="Acontece na cidade"
              subtitle="Eventos próximos e destaques"
              onAction={() => history.push('/tabs/eventos')}
            />
            <div className="toca-hscroll">
              {events.map((evt) => (
                <EventCard
                  key={evt.id}
                  event={evt}
                  compact
                  isFavorite={isFavorite('event', evt.id)}
                  onToggleFavorite={(item) => {
                    const added = toggleFavorite('event', item.id);
                    showToast(added ? 'Evento salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
                  }}
                  onOpen={(item) => history.push(`/eventos/${item.id}`)}
                />
              ))}
            </div>
          </section>
        );

      case 'offers':
        if (!isModuleEnabled('offers') || offers.length === 0) return null;
        return (
          <section key="offers" aria-label="Ofertas perto de você" className="toca-animate-in">
            <SectionHeader
              title="Ofertas perto de você"
              subtitle="Promoções do comércio local"
              onAction={() => history.push('/tabs/explorar')}
            />
            <div className="toca-hscroll">
              {offers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  isFavorite={isFavorite('offer', offer.id)}
                  onToggleFavorite={(item) => {
                    const added = toggleFavorite('offer', item.id);
                    showToast(added ? 'Oferta salva nos favoritos' : 'Removida dos favoritos', added ? 'success' : 'info');
                  }}
                  onOpen={(item) => setSelected({ type: 'offer', data: item })}
                />
              ))}
            </div>
          </section>
        );

      case 'opportunities':
        if (!isModuleEnabled('opportunities') || opportunities.length === 0) return null;
        return (
          <section key="opportunities" aria-label="Oportunidades" className="toca-animate-in">
            <SectionHeader
              title="Oportunidades"
              subtitle="Vagas de emprego, cursos e capacitações"
              onAction={() => history.push('/oportunidades')}
            />
            <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {opportunities.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  isFavorite={isFavorite('opportunity', opp.id)}
                  onToggleFavorite={(item) => {
                    const added = toggleFavorite('opportunity', item.id);
                    showToast(added ? 'Oportunidade salva nos favoritos' : 'Removida dos favoritos', added ? 'success' : 'info');
                  }}
                  onOpen={(item) => history.push(`/oportunidades/${item.id}`)}
                />
              ))}
            </div>
          </section>
        );

      case 'official_posts':
        if (!isModuleEnabled('official_posts') || officialPosts.length === 0) return null;
        return (
          <section
            key="official_posts"
            aria-label="Informações da prefeitura"
            className="toca-animate-in"
            style={{
              margin: '0 var(--toca-space-4)',
              padding: '18px 14px',
              borderRadius: 'var(--toca-radius-xl)',
              backgroundColor: 'var(--toca-civic-bg)',
              border: '1px solid var(--toca-civic-border)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '11px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--toca-civic-border)',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src="/brand/brasao-uniao-dos-palmares.png"
                    alt="Brasão Prefeitura União dos Palmares"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </span>
                <div>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 'var(--toca-text-md)',
                      fontWeight: 700,
                      color: 'var(--toca-civic-text)',
                      letterSpacing: '-0.015em',
                    }}
                  >
                    Informações da prefeitura
                  </h2>
                  <p style={{ margin: '1px 0 0', fontSize: '11.5px', color: 'var(--toca-text-secondary)' }}>
                    Canal oficial · Sem anúncios
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => history.push('/prefeitura')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--toca-civic-text)',
                  fontSize: 'var(--toca-text-xs)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '6px 2px',
                }}
              >
                <span>Ver tudo</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {officialPosts.map((post) => (
                <ContentCard
                  key={post.id}
                  post={post}
                  onOpen={(item) => history.push(`/prefeitura/${item.id}`)}
                />
              ))}
            </div>
          </section>
        );

      case 'tourism':
        if (!isModuleEnabled('tourism') || tourismPlaces.length === 0) return null;
        return (
          <section key="tourism" aria-label="Descubra a cidade" className="toca-animate-in">
            <SectionHeader
              title="Descubra a cidade"
              subtitle="Pontos turísticos e lugares marcantes"
              onAction={() => history.push('/turismo')}
            />
            <div className="toca-hscroll">
              {tourismPlaces.map((place) => (
                <TourismCard
                  key={place.id}
                  place={place}
                  isFavorite={isFavorite('tourism', place.id)}
                  onToggleFavorite={(item) => {
                    const added = toggleFavorite('tourism', item.id);
                    showToast(added ? 'Ponto turístico salvo' : 'Removido dos favoritos', added ? 'success' : 'info');
                  }}
                  onOpen={(item) => history.push(`/turismo/${item.id}`)}
                />
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <main className="toca-page-scroll">
      {/* Primeira dobra: foto da Serra da Barriga, identidade, pergunta, busca e atalhos */}
      <header>
        <div style={{ position: 'relative', height: '190px' }}>
          <img
            src="/demo/serra-da-barriga.jpg"
            alt="Serra da Barriga"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(20, 10, 5, 0.45)' }} />
          <div
            style={{
              position: 'absolute',
              top: '18px',
              left: 'var(--toca-space-4)',
              right: 'var(--toca-space-4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
              <img
                src="/brand/brasao-uniao-dos-palmares.png"
                alt="Prefeitura de União dos Palmares"
                style={{ width: '36px', height: '40px', objectFit: 'contain', background: '#FFFFFF', borderRadius: '10px', padding: '3px' }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', color: '#FFFFFF', minWidth: 0 }}>
                <span style={{ fontSize: '19px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>TOCA</span>
                <span className="toca-clamp-1" style={{ fontSize: '12px', fontWeight: 600 }}>
                  {municipality.name} — {municipality.state}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => history.push('/notificacoes')}
                aria-label={`Notificações (${unreadNotifications} não lidas)`}
                className="toca-pressable"
                style={{
                  position: 'relative',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: '#FFFFFF',
                  color: 'var(--toca-text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Bell size={18} strokeWidth={2.1} />
                {unreadNotifications > 0 && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '9px',
                      right: '10px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--toca-error)',
                    }}
                  />
                )}
              </button>
              <span style={{ display: 'inline-flex', borderRadius: '50%', background: '#FFFFFF' }}>
                <Avatar
                  name={isAuthenticated && user ? user.name : 'Visitante'}
                  size="sm"
                  badgeDot={isAuthenticated}
                  onClick={() => history.push('/tabs/perfil')}
                />
              </span>
            </div>
          </div>
        </div>

        <div style={{ padding: '22px var(--toca-space-4) 0', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--toca-accent-hover)' }}>
                Tocando pra frente
              </span>
              {municipality.isDemo && (
                <Badge variant="demo" style={{ fontSize: '10px', padding: '1px 7px' }}>
                  Demo
                </Badge>
              )}
            </div>
            <h1 style={{ margin: 0, fontSize: '36px', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.05 }}>
              O que você quer fazer <span style={{ color: 'var(--toca-accent)' }}>hoje?</span>
            </h1>
          </div>

          <SearchBar
            readOnlyTrigger
            placeholder="Buscar lojas, eventos, vagas"
            onPressTrigger={() => history.push('/busca')}
          />

          <nav aria-label="Atalhos rápidos" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {visibleShortcuts.map((shortcut, index) => (
              <button
                key={shortcut.id}
                type="button"
                onClick={() => history.push(shortcut.path)}
                className="toca-pressable"
                style={{
                  height: '44px',
                  padding: '0 18px',
                  borderRadius: 'var(--toca-radius-pill)',
                  border: 'none',
                  backgroundColor: index === 0 ? 'var(--toca-text-primary)' : 'var(--toca-surface-subtle)',
                  color: index === 0 ? '#FFFFFF' : 'var(--toca-text-primary)',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {shortcut.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Dynamic Ordered Content Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', marginTop: '22px' }}>
        {homeSections.map((sectionKey) => renderSection(sectionKey))}
      </div>

      <DetailSheet selected={selected} onClose={() => setSelected(null)} />
    </main>
  );
};
