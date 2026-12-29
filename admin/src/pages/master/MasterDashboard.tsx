import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Building2,
  Calendar,
  Megaphone,
  Store,
  Users,
} from 'lucide-react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { apiRequest } from '../../services/api';
import { Card, MiniBarChart, PageTitle, StatCard } from '../../components/ui/AdminUI';

interface MasterStats {
  municipalities_total: number;
  municipalities_active: number;
  users_total: number;
  events_published: number;
  businesses_total: number;
  offers_active: number;
  opportunities_published: number;
  official_posts_published: number;
  active_campaigns: number;
  analytics_views: number;
  whatsapp_clicks: number;
  external_clicks: number;
}

const DEMO_STATS: MasterStats = {
  municipalities_total: 1,
  municipalities_active: 1,
  users_total: 142,
  events_published: 3,
  businesses_total: 5,
  offers_active: 2,
  opportunities_published: 3,
  official_posts_published: 2,
  active_campaigns: 1,
  analytics_views: 1284,
  whatsapp_clicks: 94,
  external_clicks: 61,
};

export const MasterDashboard: React.FC = () => {
  const { session } = useAdminAuth();
  const [stats, setStats] = useState<MasterStats>(DEMO_STATS);
  const [period, setPeriod] = useState('30d');

  useEffect(() => {
    if (session?.mode !== 'api' || !session.accessToken) return;
    apiRequest<MasterStats>('/api/v1/master/dashboard/', { token: session.accessToken })
      .then(setStats)
      .catch(() => {
        // Keep fallback summary visible if request fails
      });
  }, [session]);

  const growthData =
    period === '7d'
      ? [
          { label: 'Seg', value: 140 },
          { label: 'Ter', value: 185 },
          { label: 'Qua', value: 210 },
          { label: 'Qui', value: 195 },
          { label: 'Sex', value: 260 },
          { label: 'Sáb', value: 310 },
          { label: 'Dom', value: 245 },
        ]
      : [
          { label: 'Sem 1', value: 320 },
          { label: 'Sem 2', value: 490 },
          { label: 'Sem 3', value: 680 },
          { label: 'Sem 4', value: 910 },
        ];

  return (
    <>
      <PageTitle
        title="Dashboard FRSX Master"
        subtitle="Visão centralizada de municípios, aplicativos ativos e crescimento da plataforma"
        actions={
          <select
            aria-label="Filtrar período"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            style={{
              height: '40px',
              padding: '0 12px',
              borderRadius: '10px',
              border: '1px solid var(--toca-divider)',
              background: 'var(--toca-surface)',
              fontSize: '13.5px',
              fontWeight: 600,
            }}
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
          </select>
        }
      />

      <div className="admin-grid-4">
        <StatCard
          label="Municípios ativos"
          value={`${stats.municipalities_active}/${stats.municipalities_total}`}
          helper="White-label em operação"
          icon={<Building2 size={20} />}
        />
        <StatCard
          label="Usuários cadastrados"
          value={stats.users_total}
          helper="Cidadãos e operadores"
          icon={<Users size={20} />}
          accent="#16A36A"
        />
        <StatCard
          label="Estabelecimentos"
          value={stats.businesses_total}
          helper={`${stats.offers_active} ofertas ativas`}
          icon={<Store size={20} />}
          accent="#D97706"
        />
        <StatCard
          label="Eventos publicados"
          value={stats.events_published}
          helper={`${stats.opportunities_published} oportunidades`}
          icon={<Calendar size={20} />}
          accent="#DB2777"
        />
      </div>

      <div className="admin-grid-2">
        <Card title="Acessos e visualizações" subtitle="Evolução de uso nos aplicativos municipais">
          <MiniBarChart data={growthData} />
        </Card>

        <Card title="Engajamento e campanhas" subtitle="Cliques em ações e publicidade controlada">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <StatCard label="Visualizações" value={stats.analytics_views} icon={<BarChart3 size={18} />} />
            <StatCard label="Campanhas ativas" value={stats.active_campaigns} icon={<Megaphone size={18} />} accent="#D97706" />
            <StatCard label="Cliques WhatsApp" value={stats.whatsapp_clicks} accent="#16A36A" />
            <StatCard label="Links externos" value={stats.external_clicks} accent="#4338CA" />
          </div>
        </Card>
      </div>
    </>
  );
};
