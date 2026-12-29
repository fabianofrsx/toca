import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { ArrowRight, BellRing, Compass, Sparkles } from 'lucide-react';
import { Button } from '../components/ui';
import { useTenantTheme } from '../theme/TenantThemeContext';

export const ONBOARDING_STORAGE_KEY = 'toca:onboarding_completed:v1';

interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  icon: React.ReactNode;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'city',
    title: 'Sua cidade em um só lugar.',
    description:
      'Acesse informações úteis, locais importantes e tudo o que facilita o dia a dia em União dos Palmares.',
    imageUrl: '/demo/city-civic-square.jpg',
    imageAlt: 'Praça central iluminada com palmeiras e arquitetura acolhedora',
    icon: <Compass size={22} color="var(--toca-accent)" />,
  },
  {
    id: 'discover',
    title: 'Descubra eventos, comércios e oportunidades.',
    description:
      'Encontre programações culturais, estabelecimentos locais, ofertas especiais, vagas de emprego e cursos.',
    imageUrl: '/demo/cultural-festival.jpg',
    imageAlt: 'Evento cultural noturno com música e famílias reunidas',
    icon: <Sparkles size={22} color="var(--toca-accent)" />,
  },
  {
    id: 'alerts',
    title: 'Receba informações importantes da sua cidade.',
    description:
      'Acompanhe comunicados oficiais e avisos relevantes sem precisar criar conta para começar.',
    imageUrl: '/demo/serra-da-barriga.jpg',
    imageAlt: 'Vista panorâmica da Serra da Barriga ao entardecer',
    icon: <BellRing size={22} color="var(--toca-accent)" />,
  },
];

export const OnboardingPage: React.FC = () => {
  const history = useHistory();
  const { municipality } = useTenantTheme();
  const [step, setStep] = useState(0);

  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  const finish = () => {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    history.replace('/tabs/inicio');
  };

  return (
    <main
      className="toca-app-shell"
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--toca-bg)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 20px calc(28px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <img
            src="/brand/brasao-uniao-dos-palmares.png"
            alt="Prefeitura de União dos Palmares"
            style={{ width: '40px', height: '44px', objectFit: 'contain', background: '#FFFFFF', border: '1px solid var(--toca-divider)', borderRadius: '12px', padding: '3px', flexShrink: 0 }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{ fontSize: '19px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, color: 'var(--toca-text-primary)' }}>TOCA</span>
            <span className="toca-clamp-1" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--toca-text-secondary)' }}>
              {municipality.name} — {municipality.state}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={finish}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--toca-text-secondary)',
            fontSize: 'var(--toca-text-sm)',
            fontWeight: 600,
            padding: '8px 4px',
            cursor: 'pointer',
          }}
        >
          Pular
        </button>
      </div>

      <div
        key={current.id}
        className="toca-animate-in"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          margin: '20px 0',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '296px',
            borderRadius: '28px',
            overflow: 'hidden',
            boxShadow: 'var(--toca-shadow-md)',
            position: 'relative',
          }}
        >
          <img
            src={current.imageUrl}
            alt={current.imageAlt}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <span
            style={{
              position: 'absolute',
              bottom: '14px',
              left: '14px',
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--toca-shadow-sm)',
            }}
          >
            {current.icon}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h1
            style={{
              margin: 0,
              fontSize: '34px',
              fontWeight: 800,
              letterSpacing: '-0.045em',
              color: 'var(--toca-text-primary)',
              lineHeight: 1.08,
            }}
          >
            {current.title}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--toca-text-md)',
              color: 'var(--toca-text-secondary)',
              lineHeight: 1.55,
            }}
          >
            {current.description}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }} aria-label="Progresso da introdução">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Ir para tela ${idx + 1}`}
              style={{
                width: idx === step ? '28px' : '8px',
                height: '8px',
                borderRadius: 'var(--toca-radius-pill)',
                border: 'none',
                padding: 0,
                backgroundColor: idx === step ? 'var(--toca-accent)' : 'var(--toca-divider)',
                transition: 'width var(--toca-duration-base) var(--toca-ease), background-color var(--toca-duration-base)',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          rightIcon={<ArrowRight size={18} />}
          onClick={() => (isLast ? finish() : setStep((prev) => prev + 1))}
        >
          {isLast ? 'Começar' : 'Continuar'}
        </Button>
      </div>
    </main>
  );
};
