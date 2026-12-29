import React from 'react';
import { Route, Redirect, Switch, useHistory, useLocation } from 'react-router-dom';
import { Calendar, Compass, Heart, Home, User, type LucideIcon } from 'lucide-react';
import { HomePage } from '../pages/HomePage';
import { ExplorePage } from '../pages/ExplorePage';
import { EventsPage } from '../pages/EventsPage';
import { FavoritesPage } from '../pages/FavoritesPage';
import { ProfilePage } from '../pages/ProfilePage';

interface TabConfig {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
}

const TABS: TabConfig[] = [
  { id: 'inicio', label: 'Início', path: '/tabs/inicio', icon: Home },
  { id: 'explorar', label: 'Explorar', path: '/tabs/explorar', icon: Compass },
  { id: 'eventos', label: 'Eventos', path: '/tabs/eventos', icon: Calendar },
  { id: 'favoritos', label: 'Favoritos', path: '/tabs/favoritos', icon: Heart },
  { id: 'perfil', label: 'Perfil', path: '/tabs/perfil', icon: User },
];

export const MainTabsLayout: React.FC = () => {
  const history = useHistory();
  const location = useLocation();

  return (
    <div className="toca-app-shell">
      <Switch>
        <Route path="/tabs/inicio" component={HomePage} exact />
        <Route path="/tabs/explorar" component={ExplorePage} exact />
        <Route path="/tabs/eventos" component={EventsPage} exact />
        <Route path="/tabs/favoritos" component={FavoritesPage} exact />
        <Route path="/tabs/perfil" component={ProfilePage} exact />
        <Route exact path="/tabs">
          <Redirect to="/tabs/inicio" />
        </Route>
      </Switch>

      <nav
        aria-label="Navegação principal"
        style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 'var(--toca-max-width)',
          height: 'calc(var(--toca-tabbar-height) + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderTop: '1px solid var(--toca-divider)',
          boxShadow: '0 -4px 18px rgba(23, 33, 43, 0.04)',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          alignItems: 'center',
          zIndex: 50,
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = location.pathname.startsWith(tab.path);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => history.push(tab.path)}
              aria-current={active ? 'page' : undefined}
              className="toca-pressable"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                height: '100%',
                border: 'none',
                background: 'transparent',
                color: active ? 'var(--toca-accent)' : 'var(--toca-text-secondary)',
                fontSize: '11px',
                fontWeight: active ? 700 : 500,
                letterSpacing: '-0.01em',
                cursor: 'pointer',
                position: 'relative',
                padding: '6px 2px',
              }}
            >
              {active && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: 0,
                    width: '28px',
                    height: '3px',
                    borderBottomLeftRadius: '4px',
                    borderBottomRightRadius: '4px',
                    backgroundColor: 'var(--toca-accent)',
                  }}
                />
              )}
              <Icon size={21} strokeWidth={active ? 2.3 : 1.9} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
