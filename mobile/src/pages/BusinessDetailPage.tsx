import React, { useMemo, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Globe,
  Heart,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
} from 'lucide-react';
import { Badge, Button, StateView, useToast } from '../components/ui';
import { OfferCard } from '../components/cards';
import { DetailSheet, SelectedEntity } from '../components/modals/DetailSheet';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import {
  openExternalUrl,
  openMapsLocation,
  openPhoneDialer,
  openWhatsApp,
  shareContentItem,
} from '../utils/actions';

export const BusinessDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const { businesses, offers } = useCatalog();
  const business = useMemo(() => businesses.find((b) => b.id === id), [businesses, id]);
  const businessOffers = useMemo(
    () => (business ? offers.filter((o) => o.businessId === business.id) : []),
    [business, offers]
  );

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedOffer, setSelectedOffer] = useState<SelectedEntity>(null);

  if (!business) {
    return (
      <div className="toca-app-shell toca-container" style={{ paddingTop: '32px' }}>
        <StateView kind="unavailable" onAction={() => history.replace('/tabs/inicio')} />
      </div>
    );
  }

  const gallery = business.gallery.length > 0 ? business.gallery : [business.coverImage];
  const currentPhoto = gallery[activePhotoIndex] ?? business.coverImage;
  const fav = isFavorite('business', business.id);
  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const handleShare = async () => {
    const status = await shareContentItem({
      title: business.name,
      text: `${business.category} em ${business.neighborhood} — ${business.address}`,
    });
    if (status === 'copied') {
      showToast('Detalhes copiados para compartilhar', 'success');
    }
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      {/* Hero Cover */}
      <div style={{ position: 'relative', height: '248px', backgroundColor: '#17212B' }}>
        <img
          src={currentPhoto}
          alt={business.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(16, 24, 34, 0.45) 0%, rgba(16, 24, 34, 0) 42%, rgba(16, 24, 34, 0.42) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '14px',
            left: '14px',
            right: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={() => (history.length > 1 ? history.goBack() : history.replace('/tabs/explorar'))}
            aria-label="Voltar"
            className="toca-pressable"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              color: 'var(--toca-text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--toca-shadow-sm)',
            }}
          >
            <ArrowLeft size={19} />
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartilhar estabelecimento"
              className="toca-pressable"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                color: 'var(--toca-text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--toca-shadow-sm)',
              }}
            >
              <Share2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                const added = toggleFavorite('business', business.id);
                showToast(added ? 'Salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              aria-label={fav ? 'Remover dos favoritos' : 'Favoritar estabelecimento'}
              aria-pressed={fav}
              className="toca-pressable"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--toca-shadow-sm)',
              }}
            >
              <Heart
                size={18}
                color={fav ? 'var(--toca-error)' : 'var(--toca-text-primary)'}
                fill={fav ? 'var(--toca-error)' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div
        className="toca-container"
        style={{ marginTop: '-24px', position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '18px' }}
      >
        <section
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              aria-hidden="true"
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '15px',
                backgroundColor: 'var(--toca-accent-soft)',
                color: 'var(--toca-accent)',
                border: '1.5px solid var(--toca-accent-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '16px',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
                <Badge variant="accent">{business.category}</Badge>
                <Badge variant={business.isOpenNow ? 'success' : 'default'}>
                  {business.isOpenNow ? 'Aberto agora' : 'Fechado'}
                </Badge>
                {business.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
                {business.isDemo && <Badge variant="demo">Demo</Badge>}
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'var(--toca-text-xl)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.22,
                  color: 'var(--toca-text-primary)',
                }}
              >
                {business.name}
              </h1>
            </div>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 'var(--toca-text-base)',
              color: 'var(--toca-text-secondary)',
              lineHeight: 1.6,
            }}
          >
            {business.description}
          </p>

          {/* Primary Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '4px' }}>
            {business.whatsapp && (
              <Button
                variant="primary"
                leftIcon={<MessageCircle size={17} />}
                onClick={() =>
                  openWhatsApp(business.whatsapp!, `Olá! Encontrei ${business.name} pelo aplicativo TOCA.`)
                }
              >
                WhatsApp
              </Button>
            )}
            <Button
              variant="secondary"
              leftIcon={<Navigation size={17} />}
              onClick={() => {
                openMapsLocation(business.latitude, business.longitude, business.name);
                showToast('Abrindo rota no mapa', 'info');
              }}
            >
              Como chegar
            </Button>
          </div>
        </section>

        {/* Info & Contact Details */}
        <section
          aria-label="Informações e contato"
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
          <h2 style={{ margin: 0, fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
            Endereço e horários
          </h2>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: 'var(--toca-text-sm)' }}>
            <MapPin size={18} color="var(--toca-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', color: 'var(--toca-text-primary)' }}>
                {business.address}
              </strong>
              <span style={{ color: 'var(--toca-text-secondary)' }}>
                {business.neighborhood} · União dos Palmares — AL
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: 'var(--toca-text-sm)' }}>
            <Clock size={18} color="var(--toca-accent)" style={{ flexShrink: 0 }} />
            <span style={{ color: 'var(--toca-text-primary)' }}>
              Funcionamento: <strong>{business.openingHours}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '6px', borderTop: '1px solid var(--toca-divider)' }}>
            {business.phone && (
              <Button
                variant="tertiary"
                size="sm"
                leftIcon={<Phone size={15} />}
                onClick={() => openPhoneDialer(business.phone!)}
              >
                Ligar ({business.phone})
              </Button>
            )}
            {business.instagram && (
              <Button
                variant="tertiary"
                size="sm"
                leftIcon={<Instagram size={15} />}
                onClick={() =>
                  openExternalUrl(`https://instagram.com/${business.instagram!.replace(/^@/, '')}`)
                }
              >
                {business.instagram}
              </Button>
            )}
            {business.website && (
              <Button
                variant="tertiary"
                size="sm"
                leftIcon={<Globe size={15} />}
                onClick={() => openExternalUrl(business.website!)}
              >
                Acessar site
              </Button>
            )}
          </div>
        </section>

        {/* Gallery */}
        {gallery.length > 1 && (
          <section aria-label="Galeria de fotos">
            <h2 style={{ margin: '0 0 10px', fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Galeria
            </h2>
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
              {gallery.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  style={{
                    padding: 0,
                    border: idx === activePhotoIndex ? '2.5px solid var(--toca-accent)' : '1px solid var(--toca-divider)',
                    borderRadius: 'var(--toca-radius-md)',
                    overflow: 'hidden',
                    width: '84px',
                    height: '64px',
                    flexShrink: 0,
                    cursor: 'pointer',
                  }}
                >
                  <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Available Offers */}
        {businessOffers.length > 0 && (
          <section aria-label="Ofertas disponíveis">
            <h2 style={{ margin: '0 0 10px', fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Ofertas disponíveis
            </h2>
            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
              {businessOffers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  isFavorite={isFavorite('offer', offer.id)}
                  onToggleFavorite={(item) => {
                    const added = toggleFavorite('offer', item.id);
                    showToast(added ? 'Oferta salva nos favoritos' : 'Removida dos favoritos', added ? 'success' : 'info');
                  }}
                  onOpen={(item) => setSelectedOffer({ type: 'offer', data: item })}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <DetailSheet selected={selectedOffer} onClose={() => setSelectedOffer(null)} />
    </div>
  );
};
