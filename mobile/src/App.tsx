import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Redirect, Route, Switch } from 'react-router-dom';
import { setupIonicReact } from '@ionic/react';
import { TenantThemeProvider } from './theme/TenantThemeContext';
import { Loader, ToastProvider } from './components/ui';
import { OfflineBanner } from './components/ui/OfflineBanner';
import { FavoritesProvider } from './hooks/useFavorites';
import { AuthProvider } from './hooks/useAuth';
import { CatalogProvider } from './hooks/useCatalog';
import { SplashPage } from './pages/SplashPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { MainTabsLayout } from './layouts/MainTabsLayout';

const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const SearchResultsPage = lazy(() =>
  import('./pages/SearchResultsPage').then((m) => ({ default: m.SearchResultsPage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const BusinessListPage = lazy(() =>
  import('./pages/BusinessListPage').then((m) => ({ default: m.BusinessListPage }))
);
const BusinessDetailPage = lazy(() =>
  import('./pages/BusinessDetailPage').then((m) => ({ default: m.BusinessDetailPage }))
);
const EventDetailPage = lazy(() =>
  import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage }))
);
const OpportunitiesPage = lazy(() =>
  import('./pages/OpportunitiesPage').then((m) => ({ default: m.OpportunitiesPage }))
);
const OpportunityDetailPage = lazy(() =>
  import('./pages/OpportunityDetailPage').then((m) => ({ default: m.OpportunityDetailPage }))
);
const OfficialPostsPage = lazy(() =>
  import('./pages/OfficialPostsPage').then((m) => ({ default: m.OfficialPostsPage }))
);
const OfficialPostDetailPage = lazy(() =>
  import('./pages/OfficialPostDetailPage').then((m) => ({ default: m.OfficialPostDetailPage }))
);
const TourismPage = lazy(() => import('./pages/TourismPage').then((m) => ({ default: m.TourismPage })));
const TourismDetailPage = lazy(() =>
  import('./pages/TourismDetailPage').then((m) => ({ default: m.TourismDetailPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfUsePage = lazy(() =>
  import('./pages/TermsOfUsePage').then((m) => ({ default: m.TermsOfUsePage }))
);

setupIonicReact({
  mode: 'md',
});

export const AppRoutes: React.FC = () => (
  <>
    <OfflineBanner />
    <Suspense
      fallback={
        <div className="toca-app-shell" style={{ paddingTop: '64px' }}>
          <Loader label="Carregando tela..." />
        </div>
      }
    >
      <Switch>
        <Route path="/splash" component={SplashPage} exact />
        <Route path="/onboarding" component={OnboardingPage} exact />
        <Route path="/tabs" component={MainTabsLayout} />

        {/* Search */}
        <Route path="/busca" component={SearchPage} exact />
        <Route path="/busca/resultados" component={SearchResultsPage} exact />

        {/* Explore, Categories & Businesses */}
        <Route path="/categorias" component={CategoriesPage} exact />
        <Route path="/estabelecimentos" component={BusinessListPage} exact />
        <Route path="/estabelecimentos/:id" component={BusinessDetailPage} exact />

        {/* Events */}
        <Route path="/eventos/:id" component={EventDetailPage} exact />

        {/* Opportunities */}
        <Route path="/oportunidades" component={OpportunitiesPage} exact />
        <Route path="/oportunidades/:id" component={OpportunityDetailPage} exact />

        {/* Official Municipal Posts */}
        <Route path="/prefeitura" component={OfficialPostsPage} exact />
        <Route path="/prefeitura/:id" component={OfficialPostDetailPage} exact />

        {/* Tourism */}
        <Route path="/turismo" component={TourismPage} exact />
        <Route path="/turismo/:id" component={TourismDetailPage} exact />

        {/* Notifications */}
        <Route path="/notificacoes" component={NotificationsPage} exact />

        {/* Account, Settings & Legal */}
        <Route path="/cadastro" component={RegisterPage} exact />
        <Route path="/login" component={LoginPage} exact />
        <Route path="/recuperar-senha" component={ForgotPasswordPage} exact />
        <Route path="/configuracoes" component={SettingsPage} exact />
        <Route path="/privacidade" component={PrivacyPolicyPage} exact />
        <Route path="/termos" component={TermsOfUsePage} exact />

        <Route exact path="/">
          <Redirect to="/splash" />
        </Route>
        <Route>
          <Redirect to="/tabs/inicio" />
        </Route>
      </Switch>
    </Suspense>
  </>
);

export const App: React.FC = () => (
  <TenantThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <CatalogProvider>
          <FavoritesProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </FavoritesProvider>
        </CatalogProvider>
      </AuthProvider>
    </ToastProvider>
  </TenantThemeProvider>
);

export default App;
