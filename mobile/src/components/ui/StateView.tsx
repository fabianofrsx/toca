import React from 'react';
import {
  WifiOff,
  AlertTriangle,
  SearchX,
  CalendarX2,
  Tag,
  Briefcase,
  Heart,
  FileQuestion,
} from 'lucide-react';
import { Button } from './Button';

export type StateViewKind =
  | 'offline'
  | 'error'
  | 'no-results'
  | 'no-events'
  | 'no-offers'
  | 'no-opportunities'
  | 'no-favorites'
  | 'unavailable';

interface StateDefaults {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
}

const defaultsByKind: Record<StateViewKind, StateDefaults> = {
  offline: {
    icon: <WifiOff size={28} color="var(--toca-warning)" />,
    title: 'Sem conexão com a internet',
    description: 'Verifique sua rede Wi-Fi ou dados móveis e tente novamente.',
    actionLabel: 'Tentar novamente',
  },
  error: {
    icon: <AlertTriangle size={28} color="var(--toca-error)" />,
    title: 'Não foi possível carregar agora',
    description: 'Ocorreu uma instabilidade temporária. Tente atualizar em instantes.',
    actionLabel: 'Atualizar',
  },
  'no-results': {
    icon: <SearchX size={28} color="var(--toca-accent)" />,
    title: 'Nenhum resultado encontrado',
    description: 'Tente buscar por outro termo ou limpar os filtros aplicados.',
    actionLabel: 'Limpar filtros',
  },
  'no-events': {
    icon: <CalendarX2 size={28} color="var(--toca-accent)" />,
    title: 'Nenhum evento disponível',
    description: 'Assim que novas programações forem publicadas, elas aparecerão aqui.',
  },
  'no-offers': {
    icon: <Tag size={28} color="var(--toca-accent)" />,
    title: 'Nenhuma oferta disponível no momento',
    description: 'Novas promoções do comércio local serão exibidas aqui em breve.',
  },
  'no-opportunities': {
    icon: <Briefcase size={28} color="var(--toca-accent)" />,
    title: 'Nenhuma oportunidade publicada',
    description: 'Fique de olho — novas vagas e cursos gratuitos são atualizados regularmente.',
  },
  'no-favorites': {
    icon: <Heart size={28} color="var(--toca-accent)" />,
    title: 'Você ainda não salvou favoritos',
    description: 'Toque no coração em comércios, eventos, ofertas ou pontos turísticos para guardar aqui.',
    actionLabel: 'Explorar a cidade',
  },
  unavailable: {
    icon: <FileQuestion size={28} color="var(--toca-text-secondary)" />,
    title: 'Conteúdo indisponível',
    description: 'Este item pode ter sido encerrado ou removido pela administração.',
    actionLabel: 'Voltar ao início',
  },
};

export interface StateViewProps {
  kind: StateViewKind;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const StateView: React.FC<StateViewProps> = ({
  kind,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const preset = defaultsByKind[kind];
  const resolvedLabel = actionLabel ?? preset.actionLabel;

  return (
    <div
      role={kind === 'error' || kind === 'offline' ? 'alert' : 'status'}
      className="toca-animate-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '40px 24px',
        backgroundColor: 'var(--toca-surface)',
        borderRadius: 'var(--toca-radius-xl)',
        boxShadow: 'var(--toca-shadow-xs)',
        gap: '12px',
      }}
    >
      <div
        style={{
          width: '62px',
          height: '62px',
          borderRadius: '20px',
          backgroundColor: 'var(--toca-surface-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {preset.icon}
      </div>
      <h3
        style={{
          margin: 0,
          fontSize: 'var(--toca-text-lg)',
          fontWeight: 700,
          color: 'var(--toca-text-primary)',
        }}
      >
        {title ?? preset.title}
      </h3>
      <p
        style={{
          margin: 0,
          maxWidth: '300px',
          fontSize: 'var(--toca-text-sm)',
          color: 'var(--toca-text-secondary)',
          lineHeight: 1.55,
        }}
      >
        {description ?? preset.description}
      </p>
      {onAction && resolvedLabel && (
        <div style={{ marginTop: '6px' }}>
          <Button variant="secondary" size="sm" onClick={onAction}>
            {resolvedLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
