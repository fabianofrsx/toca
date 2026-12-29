import React, { useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useTenantTheme } from '../theme/TenantThemeContext';
import { TocaLogo } from '../components/ui/TocaLogo';

const ONBOARDING_KEY = 'toca:onboarding_completed:v1';

export const SplashPage: React.FC = () => {
  const history = useHistory();
  const { municipality, config } = useTenantTheme();

  useEffect(() => {
    const completed = window.localStorage.getItem(ONBOARDING_KEY) === 'true';
    const timer = window.setTimeout(() => {
      history.replace(completed ? '/tabs/inicio' : '/onboarding');
    }, 950);
    return () => window.clearTimeout(timer);
  }, [history]);

  return (
    <main
      style={{
        minHeight: '100dvh',
        backgroundColor: config.splashBgColor,
        backgroundImage: 'linear-gradient(rgba(20, 6, 0, 0.68), rgba(20, 6, 0, 0.68)), url(/demo/serra-da-barriga.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
        textAlign: 'center',
      }}
    >
      <div
        className="toca-animate-in"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '18px',
        }}
      >
        <TocaLogo size="lg" inverted showWordmark={false} />
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: '36px',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            TOCA
          </h1>
          <p
            style={{
              margin: '10px 0 0',
              fontSize: '15px',
              fontWeight: 600,
              color: 'rgba(255, 255, 255, 0.94)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <MapPin size={15} aria-hidden="true" />
            <span>
              {municipality.name} — {municipality.state}
            </span>
          </p>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: '13px',
              color: 'rgba(255, 255, 255, 0.84)',
            }}
          >
            {config.tagline}
          </p>
        </div>

        <div
          style={{
            marginTop: '28px',
            backgroundColor: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '18px',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/brand/prefeitura-uniao-dos-palmares.png"
            alt="Prefeitura União dos Palmares — Tocando pra Frente"
            style={{ height: '48px', width: 'auto', display: 'block', objectFit: 'contain' }}
          />
        </div>
      </div>
    </main>
  );
};
