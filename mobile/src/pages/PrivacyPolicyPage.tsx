import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Badge } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useTenantTheme } from '../theme/TenantThemeContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { municipality } = useTenantTheme();

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '44px' }}>
      <PageHeader title="Política de Privacidade" subtitle="Conformidade LGPD · TOCA" showBack />

      <article className="toca-container">
        <div
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '20px 18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            fontSize: 'var(--toca-text-sm)',
            color: 'var(--toca-text-secondary)',
            lineHeight: 1.65,
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Badge variant="success" icon={<ShieldCheck size={12} />}>
              LGPD — Lei nº 13.709/2018
            </Badge>
            <Badge variant="default">Versão MVP 1.0</Badge>
          </div>

          <section>
            <h2 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', color: 'var(--toca-text-primary)' }}>
              1. Minimização de dados e acesso livre
            </h2>
            <p style={{ margin: 0 }}>
              O aplicativo municipal de <strong>{municipality.name}</strong> (plataforma TOCA, desenvolvida pela FRSX Sistemas) permite explorar eventos, comércios, ofertas, oportunidades, comunicados e pontos turísticos sem obrigação de cadastro.
            </p>
            <p style={{ margin: '8px 0 0' }}>
              Quando o cidadão opta por criar uma conta, solicitamos apenas <strong>nome, e-mail e senha</strong> (telefone opcional). <strong>Não exigimos CPF</strong> e <strong>não coletamos localização contínua em segundo plano</strong>.
            </p>
          </section>

          <section>
            <h2 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', color: 'var(--toca-text-primary)' }}>
              2. Separação entre conteúdo oficial e publicidade
            </h2>
            <p style={{ margin: 0 }}>
              Comunicados institucionais da prefeitura são claramente identificados e nunca exibem publicidade comercial. Itens patrocinados são sinalizados de forma transparente. Não utilizamos dados pessoais sensíveis para segmentação de anúncios.
            </p>
          </section>

          <section>
            <h2 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', color: 'var(--toca-text-primary)' }}>
              3. Controlador, Operador e direitos do titular
            </h2>
            <p style={{ margin: 0 }}>
              Os papéis de Controlador e Operador seguem a contratação vigente entre o município e a FRSX Sistemas. O titular pode editar seus dados, gerenciar preferências de notificação ou solicitar a <strong>exclusão da conta</strong> diretamente em <em>Configurações</em>.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
