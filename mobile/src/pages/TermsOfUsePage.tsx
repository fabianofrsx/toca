import React from 'react';
import { FileText } from 'lucide-react';
import { Badge } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useTenantTheme } from '../theme/TenantThemeContext';

export const TermsOfUsePage: React.FC = () => {
  const { municipality } = useTenantTheme();

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '44px' }}>
      <PageHeader title="Termos de Uso" subtitle="Condições de uso da plataforma" showBack />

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
            <Badge variant="accent" icon={<FileText size={12} />}>
              TOCA · FRSX Sistemas
            </Badge>
            <Badge variant="default">MVP 1.0</Badge>
          </div>

          <section>
            <h2 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', color: 'var(--toca-text-primary)' }}>
              1. Finalidade do aplicativo
            </h2>
            <p style={{ margin: 0 }}>
              O aplicativo reúne informações úteis, agenda de eventos, guia de comércios locais, ofertas, oportunidades de emprego e capacitação, pontos turísticos e comunicados institucionais de <strong>{municipality.name}</strong>.
            </p>
          </section>

          <section>
            <h2 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', color: 'var(--toca-text-primary)' }}>
              2. Conteúdo oficial, comercial e links externos
            </h2>
            <p style={{ margin: 0 }}>
              Publicações oficiais são gerenciadas por administradores municipais autorizados. Ofertas e estabelecimentos são de responsabilidade dos respectivos anunciantes e passam por moderação conforme a política do município. Links externos de inscrição, WhatsApp ou mapas abrem serviços de terceiros.
            </p>
          </section>

          <section>
            <h2 style={{ margin: '0 0 6px', fontSize: 'var(--toca-text-md)', color: 'var(--toca-text-primary)' }}>
              3. Registros demonstrativos
            </h2>
            <p style={{ margin: 0 }}>
              Enquanto o município estiver em ambiente de demonstração, os conteúdos exibidos com a identificação <strong>Demo</strong> possuem caráter exclusivamente ilustrativo e não representam atos ou comunicados oficiais.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
