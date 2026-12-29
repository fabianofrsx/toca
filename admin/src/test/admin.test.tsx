import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AdminAuthProvider } from '../hooks/useAdminAuth';
import { AdminRoutes } from '../App';

function renderAdmin(initialEntries: string[] = ['/login']) {
  return render(
    <AdminAuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AdminRoutes />
      </MemoryRouter>
    </AdminAuthProvider>
  );
}

describe('TOCA Stage 4 — Admin Portals (FRSX Master, Prefeitura, Comerciante)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('FRSX Master portal: logs in demo preview, creates municipality, configures white-label identity and modules', async () => {
    const user = userEvent.setup();
    renderAdmin(['/login']);

    await user.click(screen.getByRole('button', { name: /Abrir Prévia Demonstrativa/i }));
    expect(screen.getByRole('heading', { name: 'Dashboard FRSX Master' })).toBeInTheDocument();

    // Navigate to Municípios -> Criar município
    await user.click(screen.getByRole('link', { name: 'Municípios' }));
    expect(screen.getByRole('heading', { name: 'Municípios' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Novo município/i }));

    await user.type(screen.getByLabelText('Nome do município'), 'Penedo');
    await user.type(screen.getByLabelText(/Slug/i), 'penedo-al');
    await user.click(screen.getByRole('button', { name: 'Salvar município' }));
    expect(screen.getByText(/Município criado com sucesso/i)).toBeInTheDocument();

    // Navigate to Identidade visual & Planos & Auditoria
    await user.click(screen.getByRole('link', { name: 'Identidade visual' }));
    expect(screen.getByRole('heading', { name: 'Identidade visual white-label' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Planos' }));
    expect(screen.getByRole('heading', { name: 'Planos comerciais' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Auditoria' }));
    expect(screen.getByRole('heading', { name: 'Auditoria' })).toBeInTheDocument();
  });

  it('Prefeitura portal: executes Fluxo D (creates & previews communiqué) and Fluxo E moderation (approves pending offer)', async () => {
    const user = userEvent.setup();
    renderAdmin(['/login']);

    await user.click(screen.getByRole('tab', { name: 'Prefeitura' }));
    await user.click(screen.getByRole('button', { name: /Abrir Prévia Demonstrativa/i }));
    expect(screen.getByRole('heading', { name: 'Dashboard Municipal' })).toBeInTheDocument();

    // Fluxo D
    await user.click(screen.getByRole('link', { name: 'Comunicados' }));
    await user.click(screen.getByRole('button', { name: /Novo comunicado/i }));
    await user.type(screen.getByLabelText('Título'), 'Campanha de Vacinação Demo');
    await user.type(screen.getByLabelText('Conteúdo completo'), 'Postos abertos das 8h às 16h.');
    expect(screen.getByRole('heading', { name: 'Campanha de Vacinação Demo' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Publicar comunicado' }));
    expect(screen.getByText(/Comunicado publicado/i)).toBeInTheDocument();

    // Moderation (Fluxo E approval)
    await user.click(screen.getByRole('link', { name: 'Moderação' }));
    const approveButtons = screen.getAllByRole('button', { name: /Aprovar/i });
    expect(approveButtons.length).toBeGreaterThan(0);
    await user.click(approveButtons[0]);
  });

  it('Comerciante portal: views KPI dashboard and submits a new offer for moderation (Fluxo E)', async () => {
    const user = userEvent.setup();
    renderAdmin(['/login']);

    await user.click(screen.getByRole('tab', { name: 'Comerciante' }));
    await user.click(screen.getByRole('button', { name: /Abrir Prévia Demonstrativa/i }));
    expect(screen.getByRole('heading', { name: 'Dashboard do Comerciante' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Nova oferta/i }));
    await user.type(screen.getByLabelText('Título da oferta'), 'Combo Tapioca e Suco');
    await user.type(screen.getByLabelText('Descrição'), 'Promoção especial da manhã.');
    await user.click(screen.getByRole('button', { name: 'Enviar para aprovação' }));
    expect(screen.getByText(/Oferta enviada para aprovação/i)).toBeInTheDocument();
  });
});
