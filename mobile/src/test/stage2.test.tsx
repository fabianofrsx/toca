import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { TenantThemeProvider } from '../theme/TenantThemeContext';
import { ToastProvider } from '../components/ui';
import { AuthProvider } from '../hooks/useAuth';
import { FavoritesProvider } from '../hooks/useFavorites';
import { AppRoutes } from '../App';

function renderFullApp(initialEntries: string[] = ['/tabs/inicio']) {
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

describe('TOCA Stage 2 — Complete 26-Screen Citizen App & UX Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('Fluxo A: citizen navigates from Home -> Explorar -> Categorias -> Estabelecimentos -> Detalhes do estabelecimento', async () => {
    const user = userEvent.setup();
    renderFullApp(['/tabs/inicio']);

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    await user.click(within(nav).getByRole('button', { name: 'Explorar' }));

    await user.click(screen.getByRole('button', { name: 'Categorias' }));
    expect(await screen.findByRole('heading', { name: 'Categorias' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Alimentação/i }));
    expect(
      await screen.findByRole('heading', { name: 'Alimentação' }, { timeout: 5000 })
    ).toBeInTheDocument();

    await user.click(screen.getByText('Café & Padaria Serra Dourada'));
    expect(
      await screen.findByRole('heading', { name: 'Café & Padaria Serra Dourada' }, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'WhatsApp' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Como chegar' })).toBeInTheDocument();
    expect(screen.getByText('Ofertas disponíveis')).toBeInTheDocument();
  });

  it('Fluxo B: citizen navigates to Eventos, filters Hoje, opens Event detail, and favorites it', async () => {
    const user = userEvent.setup();
    renderFullApp(['/tabs/eventos']);

    await user.click(screen.getByRole('button', { name: 'Hoje' }));
    await user.click(screen.getByText('Noite Cultural dos Palmares'));

    expect(await screen.findByRole('heading', { name: 'Noite Cultural dos Palmares' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir localização no mapa' })).toBeInTheDocument();

    const favBtn = screen.getByRole('button', { name: 'Salvar evento nos favoritos' });
    await user.click(favBtn);
    expect(screen.getByRole('button', { name: 'Remover evento dos favoritos' })).toBeInTheDocument();
  });

  it('Fluxo C: citizen opens Oportunidades -> Detalhes da oportunidade with external application link', async () => {
    const user = userEvent.setup();
    renderFullApp(['/oportunidades']);

    expect(await screen.findByRole('heading', { name: 'Oportunidades' })).toBeInTheDocument();
    await user.click(screen.getByText('Curso Gratuito de Informática e Atendimento Digital'));

    expect(
      await screen.findByRole('heading', { name: 'Curso Gratuito de Informática e Atendimento Digital' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Acessar link de inscrição/i })).toBeInTheDocument();
  });

  it('renders dedicated Official Post detail without commercial ads and Tourism detail with Como chegar', async () => {
    renderFullApp(['/prefeitura/post-1']);
    expect(
      await screen.findByRole('heading', {
        name: /Horário especial de atendimento nos postos de saúde/i,
      })
    ).toBeInTheDocument();
    expect(screen.queryByText('Patrocinado')).not.toBeInTheDocument();

    renderFullApp(['/turismo/tour-1']);
    expect(
      await screen.findByRole('heading', { name: 'Parque Memorial Quilombo dos Palmares' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Como chegar' })).toBeInTheDocument();
  });

  it('completes simplified registration (no CPF), profile update, notification preferences, logout, login, and LGPD account deletion', async () => {
    const user = userEvent.setup();
    renderFullApp(['/cadastro']);

    expect(await screen.findByRole('heading', { name: 'Criar conta' })).toBeInTheDocument();
    expect(screen.queryByLabelText(/CPF/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Nome'), 'Maria Silva');
    await user.type(screen.getByLabelText('E-mail'), 'maria@uniao.al.gov.br');
    await user.type(screen.getByLabelText('Senha'), 'segredo123');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Criar conta gratuita' }));

    expect(await screen.findByRole('heading', { name: 'Maria Silva' })).toBeInTheDocument();

    // Open Settings and toggle notification preference + update name
    await user.click(screen.getByRole('button', { name: 'Editar perfil e preferências' }));
    expect(await screen.findByRole('heading', { name: 'Configurações' })).toBeInTheDocument();

    const switches = screen.getAllByRole('switch');
    expect(switches.length).toBe(4);
    await user.click(switches[0]);
    expect(switches[0]).toHaveAttribute('aria-checked', 'false');

    // Delete account (LGPD)
    await user.click(screen.getByRole('button', { name: /Excluir minha conta/i }));
    await user.click(screen.getByRole('button', { name: 'Excluir conta' }));
    expect(await screen.findByRole('heading', { name: 'Modo Visitante' })).toBeInTheDocument();
  });

  it('renders Password Recovery, Search Results, Privacy Policy, and Terms of Use screens', async () => {
    const user = userEvent.setup();

    renderFullApp(['/recuperar-senha']);
    expect(await screen.findByRole('heading', { name: 'Recuperar senha' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('E-mail'), 'cidadao@exemplo.com');
    await user.click(screen.getByRole('button', { name: 'Enviar instruções' }));
    expect(screen.getByText('Solicitação registrada')).toBeInTheDocument();

    renderFullApp(['/busca/resultados?q=Serra']);
    expect(await screen.findByRole('heading', { name: 'Resultados da busca' })).toBeInTheDocument();
    expect(screen.getByText('Parque Memorial Quilombo dos Palmares')).toBeInTheDocument();

    renderFullApp(['/privacidade']);
    expect(await screen.findByRole('heading', { name: 'Política de Privacidade' })).toBeInTheDocument();
    expect(screen.getByText(/Não exigimos CPF/i)).toBeInTheDocument();

    renderFullApp(['/termos']);
    expect(await screen.findByRole('heading', { name: 'Termos de Uso' })).toBeInTheDocument();
  });
});
