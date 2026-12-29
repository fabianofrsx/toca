import React from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  Heart,
  Landmark,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
} from 'lucide-react';
import {
  Business,
  EventItem,
  Offer,
  OfficialPost,
  Opportunity,
  TourismPlace,
} from '../../types/domain';
import { Badge, BottomSheet, Button, useToast } from '../ui';
import { useFavorites } from '../../hooks/useFavorites';

export type SelectedEntity =
  | { type: 'business'; data: Business }
  | { type: 'event'; data: EventItem }
  | { type: 'offer'; data: Offer }
  | { type: 'opportunity'; data: Opportunity }
  | { type: 'post'; data: OfficialPost }
  | { type: 'tourism'; data: TourismPlace }
  | null;

export interface DetailSheetProps {
  selected: SelectedEntity;
  onClose: () => void;
}

export const DetailSheet: React.FC<DetailSheetProps> = ({ selected, onClose }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  if (!selected) return null;

  const openMaps = (lat: number, lng: number, label: string) => {
    const query = encodeURIComponent(`${label}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}(${query})`, '_blank', 'noopener,noreferrer');
    showToast('Abrindo localização no mapa', 'info');
  };

  const shareContent = async (title: string, text: string) => {
    try {
      if (navigator.share) {
        await navigator.share({ title, text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${title} — ${text}`);
        showToast('Informações copiadas para compartilhar', 'success');
      } else {
        showToast('Compartilhamento pronto', 'info');
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const handleToggleFav = (
    entityType: 'business' | 'event' | 'offer' | 'opportunity' | 'tourism',
    id: string
  ) => {
    const added = toggleFavorite(entityType, id);
    showToast(added ? 'Salvo nos seus favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
  };

  if (selected.type === 'event') {
    const item = selected.data;
    const fav = isFavorite('event', item.id);
    return (
      <BottomSheet open onClose={onClose} title={item.title} subtitle={item.organizer}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <img
            src={item.coverImage}
            alt={item.title}
            style={{ width: '100%', height: '186px', objectFit: 'cover', borderRadius: 'var(--toca-radius-lg)' }}
          />
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <Badge variant="accent">{item.category}</Badge>
            {item.isFree && <Badge variant="success">Entrada gratuita</Badge>}
            {item.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
            {item.isDemo && <Badge variant="demo">Conteúdo demonstrativo</Badge>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={16} color="var(--toca-accent)" />
              <span><strong style={{ color: 'var(--toca-text-primary)' }}>{item.dateLabel}</strong> · {item.timeLabel}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} color="var(--toca-accent)" />
              <span>{item.location} — {item.address}</span>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.6 }}>
            {item.description}
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              style={{ flex: 1 }}
              leftIcon={<Navigation size={16} />}
              onClick={() => openMaps(item.latitude, item.longitude, item.location)}
            >
              Como chegar
            </Button>
            <Button
              variant="secondary"
              leftIcon={<Heart size={16} fill={fav ? 'currentColor' : 'none'} />}
              onClick={() => handleToggleFav('event', item.id)}
            >
              {fav ? 'Salvo' : 'Favoritar'}
            </Button>
            <Button
              variant="tertiary"
              aria-label="Compartilhar evento"
              leftIcon={<Share2 size={16} />}
              onClick={() => shareContent(item.title, `${item.dateLabel} às ${item.timeLabel} — ${item.location}`)}
            >
              Compartilhar
            </Button>
          </div>
          {item.registrationUrl && (
            <Button
              variant="secondary"
              fullWidth
              rightIcon={<ExternalLink size={16} />}
              onClick={() => window.open(item.registrationUrl, '_blank', 'noopener,noreferrer')}
            >
              Acessar link de inscrição
            </Button>
          )}
        </div>
      </BottomSheet>
    );
  }

  if (selected.type === 'business') {
    const item = selected.data;
    const fav = isFavorite('business', item.id);
    return (
      <BottomSheet open onClose={onClose} title={item.name} subtitle={`${item.category} · ${item.neighborhood}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <img
            src={item.coverImage}
            alt={item.name}
            style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: 'var(--toca-radius-lg)' }}
          />
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <Badge variant={item.isOpenNow ? 'success' : 'default'}>
              {item.isOpenNow ? 'Aberto agora' : 'Fechado'}
            </Badge>
            {item.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
            {item.isDemo && <Badge variant="demo">Conteúdo demonstrativo</Badge>}
          </div>
          <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.6 }}>
            {item.description}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} color="var(--toca-accent)" />
              <span>{item.address}, {item.neighborhood}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} color="var(--toca-accent)" />
              <span>Funcionamento: {item.openingHours}</span>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {item.whatsapp && (
              <Button
                variant="primary"
                leftIcon={<MessageCircle size={16} />}
                onClick={() => window.open(`https://wa.me/${item.whatsapp}`, '_blank', 'noopener,noreferrer')}
              >
                WhatsApp
              </Button>
            )}
            <Button
              variant="secondary"
              leftIcon={<Navigation size={16} />}
              onClick={() => openMaps(item.latitude, item.longitude, item.name)}
            >
              Como chegar
            </Button>
            {item.phone && (
              <Button
                variant="tertiary"
                leftIcon={<Phone size={16} />}
                onClick={() => window.open(`tel:${item.phone?.replace(/\D/g, '')}`)}
              >
                Ligar
              </Button>
            )}
            <Button
              variant="tertiary"
              leftIcon={<Heart size={16} fill={fav ? 'currentColor' : 'none'} />}
              onClick={() => handleToggleFav('business', item.id)}
            >
              {fav ? 'Favoritado' : 'Favoritar'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    );
  }

  if (selected.type === 'offer') {
    const item = selected.data;
    const fav = isFavorite('offer', item.id);
    return (
      <BottomSheet open onClose={onClose} title={item.title} subtitle={item.businessName}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <img
            src={item.imageUrl}
            alt={item.title}
            style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: 'var(--toca-radius-lg)' }}
          />
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {item.highlightBadge && <Badge variant="success">{item.highlightBadge}</Badge>}
            {item.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
            {item.isDemo && <Badge variant="demo">Oferta demonstrativa</Badge>}
          </div>
          <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.6 }}>
            {item.description}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
            Validade: <strong style={{ color: 'var(--toca-text-primary)' }}>{item.validUntil}</strong>
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button
              variant="primary"
              style={{ flex: 1 }}
              leftIcon={<Heart size={16} fill={fav ? 'currentColor' : 'none'} />}
              onClick={() => handleToggleFav('offer', item.id)}
            >
              {fav ? 'Oferta salva' : 'Salvar oferta'}
            </Button>
            <Button
              variant="tertiary"
              leftIcon={<Share2 size={16} />}
              onClick={() => shareContent(item.title, `${item.businessName} — válida até ${item.validUntil}`)}
            >
              Enviar
            </Button>
          </div>
        </div>
      </BottomSheet>
    );
  }

  if (selected.type === 'opportunity') {
    const item = selected.data;
    const fav = isFavorite('opportunity', item.id);
    return (
      <BottomSheet open onClose={onClose} title={item.title} subtitle={item.organization}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <Badge variant="accent">{item.category}</Badge>
            <Badge variant="default">Prazo: {item.deadlineLabel}</Badge>
            {item.isDemo && <Badge variant="demo">Oportunidade demonstrativa</Badge>}
          </div>
          <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.6 }}>
            {item.description}
          </p>
          <div>
            <h4 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-sm)', fontWeight: 700 }}>Requisitos</h4>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {item.requirements.map((req) => (
                <li key={req}>{req}</li>
              ))}
            </ul>
          </div>
          {item.benefits && item.benefits.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-sm)', fontWeight: 700 }}>Benefícios</h4>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {item.benefits.map((b) => (
                  <Badge key={b} variant="success">{b}</Badge>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button
              variant="primary"
              style={{ flex: 1 }}
              rightIcon={<ExternalLink size={16} />}
              onClick={() => window.open(item.applicationUrl, '_blank', 'noopener,noreferrer')}
            >
              Candidatar-se / Inscrever
            </Button>
            <Button
              variant="tertiary"
              aria-label="Favoritar oportunidade"
              leftIcon={<Heart size={16} fill={fav ? 'currentColor' : 'none'} />}
              onClick={() => handleToggleFav('opportunity', item.id)}
            >
              {fav ? 'Salvo' : 'Salvar'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    );
  }

  if (selected.type === 'post') {
    const item = selected.data;
    return (
      <BottomSheet open onClose={onClose} title={item.title} subtitle={`${item.department} · ${item.publishedAtLabel}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <Badge variant="civic" icon={<Landmark size={11} />}>Informação institucional</Badge>
            <Badge variant="default">{item.category}</Badge>
            {item.isDemo && <Badge variant="demo">Exemplo demonstrativo</Badge>}
          </div>
          {item.coverImage && (
            <img
              src={item.coverImage}
              alt={item.title}
              style={{ width: '100%', height: '170px', objectFit: 'cover', borderRadius: 'var(--toca-radius-lg)' }}
            />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {item.content.map((paragraph, idx) => (
              <p
                key={idx}
                style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.65 }}
              >
                {paragraph}
              </p>
            ))}
          </div>
          {item.attachments && item.attachments.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {item.attachments.map((att) => (
                <Button
                  key={att.label}
                  variant="secondary"
                  fullWidth
                  rightIcon={<ExternalLink size={15} />}
                  onClick={() => window.open(att.url, '_blank', 'noopener,noreferrer')}
                >
                  {att.label}
                </Button>
              ))}
            </div>
          )}
          <Button
            variant="tertiary"
            fullWidth
            leftIcon={<Share2 size={16} />}
            onClick={() => shareContent(item.title, item.summary)}
          >
            Compartilhar comunicado
          </Button>
        </div>
      </BottomSheet>
    );
  }

  // Tourism place
  const place = selected.data;
  const fav = isFavorite('tourism', place.id);
  return (
    <BottomSheet open onClose={onClose} title={place.name} subtitle={place.category}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <img
          src={place.coverImage}
          alt={place.name}
          style={{ width: '100%', height: '196px', objectFit: 'cover', borderRadius: 'var(--toca-radius-lg)' }}
        />
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <Badge variant="accent">{place.category}</Badge>
          {place.isDemo && <Badge variant="demo">Conteúdo demonstrativo</Badge>}
        </div>
        <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.6 }}>
          {place.description}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={16} color="var(--toca-accent)" />
            <span>{place.address}</span>
          </div>
          {place.openingHours && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} color="var(--toca-accent)" />
              <span>{place.openingHours}</span>
            </div>
          )}
          <p style={{ margin: 0, fontSize: 'var(--toca-text-xs)', color: 'var(--toca-text-secondary)' }}>
            <strong>Acesso:</strong> {place.accessInfo}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button
            variant="primary"
            style={{ flex: 1 }}
            leftIcon={<Navigation size={16} />}
            onClick={() => openMaps(place.latitude, place.longitude, place.name)}
          >
            Como chegar
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Heart size={16} fill={fav ? 'currentColor' : 'none'} />}
            onClick={() => handleToggleFav('tourism', place.id)}
          >
            {fav ? 'Salvo' : 'Favoritar'}
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
};
