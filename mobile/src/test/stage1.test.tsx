import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { TenantThemeProvider } from '../theme/TenantThemeContext';
import { ToastProvider, StateView, Button, Modal } from '../components/ui';
import { FavoritesProvider } from '../hooks/useFavorites';
import { AuthProvider } from '../hooks/useAuth';
import { AppRoutes } from '../App';
import {
  DEFAULT_APP_CONFIG,
  DEFAULT_MUNICIPALITY,
  DEMO_BANNERS,
  DEMO_BUSINESSES,
  DEMO_EVENTS,
  DEMO_OFFERS,
  DEMO_OFFICIAL_POSTS,
  DEMO_OPPORTUNITIES,
  DEMO_TOURISM_PLACES,
} from '../data/uniaoDosPalmaresDemo';

function renderApp(initialEntries: string[] = ['/tabs/inicio']) {
  return render(
    <TenantThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <FavoritesProvider>
            <MemoryRouter initialEntries={initialEntries}>
              <AppRoutes />
            </MemoryRouter>
          </FavoritesProvider>
        </AuthProvider>
      </ToastProvider>
    </TenantThemeProvider>
  );
}

describe('TOCA Stage 1 — Visual Foundation & Citizen Experience', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the Home screen with municipal identity, greeting, search, shortcuts, and all sections', () => {
    renderApp(['/tabs/inicio']);

    expect(screen.getByText('TOCA')).toBeInTheDocument();
    expect(screen.getByText('Tocando pra frente')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /O que você quer fazer/ })).toBeInTheDocument();
    expect(screen.getByText(/União dos Palmares — AL/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar lojas, eventos, vagas' })).toBeInTheDocument();

    // Quick shortcuts
    const shortcutsNav = screen.getByRole('navigation', { name: 'Atalhos rápidos' });
    for (const label of ['Comércio', 'Eventos', 'Empregos', 'Cursos', 'Prefeitura', 'Turismo']) {
      expect(within(shortcutsNav).getByRole('button', { name: label })).toBeInTheDocument();
    }

    // Core Home sections
    expect(screen.getByText('Acontece na cidade')).toBeInTheDocument();
    expect(screen.getByText('Ofertas perto de você')).toBeInTheDocument();
    expect(screen.getByText('Oportunidades')).toBeInTheDocument();
    expect(screen.getByText('Informações da prefeitura')).toBeInTheDocument();
    expect(screen.getByText('Descubra a cidade')).toBeInTheDocument();
  });

  it('shows fixed bottom navigation with all 5 mandatory tabs and switches views cleanly', async () => {
    const user = userEvent.setup();
    renderApp(['/tabs/inicio']);

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    for (const tabLabel of ['Início', 'Explorar', 'Eventos', 'Favoritos', 'Perfil']) {
      expect(within(nav).getByRole('button', { name: tabLabel })).toBeInTheDocument();
    }

    await user.click(within(nav).getByRole('button', { name: 'Explorar' }));
    expect(screen.getByRole('heading', { name: 'Explorar' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('button', { name: 'Eventos' }));
    expect(screen.getByRole('heading', { name: 'Eventos' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('button', { name: 'Favoritos' }));
    expect(screen.getByText('Você ainda não salvou favoritos')).toBeInTheDocument();
  });

  it('completes the 3-screen Onboarding without requiring account registration', async () => {
    const user = userEvent.setup();
    renderApp(['/onboarding']);

    expect(screen.getByText('Sua cidade em um só lugar.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByText('Descubra eventos, comércios e oportunidades.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByText('Receba informações importantes da sua cidade.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Começar' }));

    expect(screen.getByText('TOCA')).toBeInTheDocument();
    expect(screen.getByText('Tocando pra frente')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /O que você quer fazer/ })).toBeInTheDocument();
  });

  it('saves and persists local favorites and displays them in the Favorites tab', async () => {
    const user = userEvent.setup();
    renderApp(['/tabs/inicio']);

    const saveBtn = screen.getByRole('button', {
      name: /Salvar Noite Cultural dos Palmares nos favoritos/i,
    });
    await user.click(saveBtn);

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    await user.click(within(nav).getByRole('button', { name: 'Favoritos' }));

    expect(screen.getByText('Noite Cultural dos Palmares')).toBeInTheDocument();
  });

  it('searches across modules and shows friendly empty state when nothing matches', async () => {
    const user = userEvent.setup();
    renderApp(['/busca']);

    const input = await screen.findByPlaceholderText('Do que você precisa hoje?');
    await user.type(input, 'Serra da Barriga');
    expect(screen.getByText('Parque Memorial Quilombo dos Palmares')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'termoinexistente123');
    expect(screen.getByText('Nenhum resultado encontrado')).toBeInTheDocument();
  });

  it('enforces white-label dynamic accent theme & module hiding when disabled', () => {
    render(
      <TenantThemeProvider
        initialMunicipality={{ ...DEFAULT_MUNICIPALITY, primaryColor: '#15803D' }}
        initialConfig={{
          ...DEFAULT_APP_CONFIG,
          enabledModules: ['explore', 'events'],
        }}
      >
        <ToastProvider>
          <AuthProvider>
            <FavoritesProvider>
              <MemoryRouter initialEntries={['/tabs/inicio']}>
                <AppRoutes />
              </MemoryRouter>
            </FavoritesProvider>
          </AuthProvider>
        </ToastProvider>
      </TenantThemeProvider>
    );

    expect(document.documentElement.style.getPropertyValue('--toca-accent')).toBe('#15803D');
    expect(screen.queryByText('Descubra a cidade')).not.toBeInTheDocument();
    expect(screen.getByText('Acontece na cidade')).toBeInTheDocument();
  });

  it('marks every demonstration record with isDemo=true and never mixes ads in official posts', () => {
    expect(DEFAULT_MUNICIPALITY.isDemo).toBe(true);
    expect(DEMO_BANNERS.every((x) => x.isDemo)).toBe(true);
    expect(DEMO_EVENTS.every((x) => x.isDemo)).toBe(true);
    expect(DEMO_BUSINESSES.every((x) => x.isDemo)).toBe(true);
    expect(DEMO_OFFERS.every((x) => x.isDemo)).toBe(true);
    expect(DEMO_OPPORTUNITIES.every((x) => x.isDemo)).toBe(true);
    expect(DEMO_OFFICIAL_POSTS.every((x) => x.isDemo)).toBe(true);
    expect(DEMO_TOURISM_PLACES.every((x) => x.isDemo)).toBe(true);

    // Ensure official posts section never contains sponsored banners/badges
    renderApp(['/tabs/inicio']);
    const officialSection = screen.getByRole('region', { name: 'Informações da prefeitura' });
    expect(within(officialSection).queryByText('Patrocinado')).not.toBeInTheDocument();
  });

  it('renders reusable Design System components (Button, Modal, StateView) cleanly', () => {
    render(
      <>
        <Button variant="primary">Confirmar</Button>
        <StateView kind="offline" />
        <Modal open onClose={() => {}} title="Teste modal">
          <p>Conteúdo</p>
        </Modal>
      </>
    );

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
    expect(screen.getByText('Sem conexão com a internet')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Teste modal' })).toBeInTheDocument();
  });
});
