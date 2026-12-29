import {
  AdvertisementRecord,
  AdminUser,
  AuditLogRecord,
  BannerRecord,
  BusinessRecord,
  CommercialPlanRecord,
  EventRecord,
  MunicipalityRecord,
  OfferRecord,
  OpportunityRecord,
  PortalType,
  PostRecord,
  TourismRecord,
} from '../types/admin';

/**
 * Dados de prévia local (is_demo = true) utilizados SOMENTE quando o usuário seleciona
 * "Entrar em Prévia Demonstrativa" sem backend local em execução.
 */

export const DEMO_USERS: Record<PortalType, AdminUser> = {
  master: {
    id: 'demo-master',
    email: 'master@frsx.com.br',
    name: 'Equipe FRSX Master (Prévia)',
    is_frsx_master: true,
    memberships: [],
  },
  prefeitura: {
    id: 'demo-pref',
    email: 'prefeitura@uniao.demo.local',
    name: 'Coordenação Municipal — União dos Palmares',
    is_frsx_master: false,
    memberships: [
      {
        id: 'mem-pref',
        municipality_id: 'mun-uniao',
        municipality_name: 'União dos Palmares',
        municipality_slug: 'uniao-dos-palmares',
        role_code: 'municipal_admin',
        role_name: 'Administrador Municipal',
        department: 'Comunicação Institucional',
        allowed_modules: [],
        active: true,
      },
    ],
  },
  comerciante: {
    id: 'demo-merch',
    email: 'comerciante@uniao.demo.local',
    name: 'Café & Padaria Serra Dourada',
    is_frsx_master: false,
    memberships: [
      {
        id: 'mem-merch',
        municipality_id: 'mun-uniao',
        municipality_name: 'União dos Palmares',
        municipality_slug: 'uniao-dos-palmares',
        role_code: 'advertiser',
        role_name: 'Comerciante / Anunciante',
        department: '',
        allowed_modules: [],
        active: true,
      },
    ],
  },
};

export const DEMO_MUNICIPALITIES: MunicipalityRecord[] = [
  {
    id: 'mun-uniao',
    name: 'União dos Palmares',
    slug: 'uniao-dos-palmares',
    state: 'AL',
    logo_text: 'UP',
    primary_color: '#2563EB',
    secondary_color: '#16A36A',
    active: true,
    plan_name: 'Cidades Conectadas Pro',
    is_demo: true,
    app_config: {
      app_name: 'TOCA União dos Palmares',
      tagline: 'Sua cidade em um só lugar',
      splash_bg_color: '#2563EB',
      enabled_modules: [
        'explore',
        'events',
        'offers',
        'opportunities',
        'official_posts',
        'tourism',
        'notifications',
        'advertising',
      ],
      home_sections: [
        'banners',
        'events',
        'offers',
        'opportunities',
        'official_posts',
        'tourism',
      ],
      allow_ads: true,
    },
  },
];

export const DEMO_PLANS: CommercialPlanRecord[] = [
  {
    id: 'plan-pro',
    name: 'Cidades Conectadas Pro',
    price: 2490,
    admin_user_limit: 25,
    available_modules: ['explore', 'events', 'offers', 'opportunities', 'official_posts', 'tourism', 'notifications', 'advertising'],
    features: ['App white-label Android', 'Painel Prefeitura multi-secretarias', 'Painel do Comerciante', 'Push FCM'],
    status: 'active',
    billing_period: 'monthly',
  },
  {
    id: 'plan-essencial',
    name: 'Essencial Municipal',
    price: 1290,
    admin_user_limit: 8,
    available_modules: ['explore', 'events', 'official_posts', 'tourism'],
    features: ['App white-label Android', 'Painel Prefeitura'],
    status: 'active',
    billing_period: 'monthly',
  },
];

export const DEMO_POSTS: PostRecord[] = [
  {
    id: 'post-1',
    title: 'Horário especial de atendimento nos postos de saúde nesta semana',
    summary: 'Confira os pontos de atendimento ampliado nos bairros. (Demo)',
    content: 'Comunicado demonstrativo do MVP TOCA sem publicidade comercial.',
    category: 'Saúde',
    department: 'Secretaria de Saúde',
    status: 'published',
    published_at: '2026-12-29T09:00:00Z',
    is_demo: true,
  },
  {
    id: 'post-2',
    title: 'Abertura de pré-matrícula da rede municipal para o ano letivo',
    summary: 'Calendário orientativo e documentos necessários. (Demo)',
    content: 'Registro demonstrativo da Secretaria de Educação.',
    category: 'Educação',
    department: 'Secretaria de Educação',
    status: 'draft',
    is_demo: true,
  },
];

export const DEMO_EVENTS: EventRecord[] = [
  {
    id: 'evt-1',
    title: 'Noite Cultural dos Palmares',
    description: 'Apresentações musicais e feira de artesanato. (Demo)',
    category: 'Cultura',
    start_date: '2026-12-29T18:30',
    location: 'Praça Basiliano Sarmento',
    address: 'Centro, União dos Palmares - AL',
    organizer: 'Secretaria de Cultura (Demo)',
    is_free: true,
    is_sponsored: false,
    status: 'published',
  },
];

export const DEMO_OPPORTUNITIES: OpportunityRecord[] = [
  {
    id: 'opp-1',
    title: 'Curso Gratuito de Informática e Atendimento Digital',
    description: 'Capacitação prática de 40h para jovens e adultos. (Demo)',
    organization: 'Programa Qualifica Município (Demo)',
    category: 'Cursos gratuitos',
    deadline: '2027-01-10',
    location: 'Centro — União dos Palmares',
    application_url: 'https://exemplo.frsx.com.br/curso-digital-demo',
    status: 'published',
  },
];

export const DEMO_TOURISM: TourismRecord[] = [
  {
    id: 'tour-1',
    name: 'Parque Memorial Quilombo dos Palmares',
    category: 'Pontos históricos',
    short_description: 'Serra da Barriga · Patrimônio Histórico',
    description: 'Localizado no alto da Serra da Barriga. (Demo)',
    address: 'Serra da Barriga, União dos Palmares - AL',
    opening_hours: 'Terça a Domingo · 08h às 17h',
    status: 'published',
  },
];

export const DEMO_BANNERS: BannerRecord[] = [
  {
    id: 'ban-1',
    title: 'Festival Cultural na Praça Basiliano Sarmento',
    subtitle: 'Música, artesanato e gastronomia palmarina',
    cta_label: 'Ver programação',
    destination_type: 'event',
    destination_path: '/tabs/eventos',
    is_sponsored: false,
    active: true,
    order: 1,
  },
];

export const DEMO_BUSINESSES: BusinessRecord[] = [
  {
    id: 'biz-1',
    name: 'Café & Padaria Serra Dourada',
    description: 'Padaria artesanal e cafeteria regional. (Demo)',
    category: 'Alimentação',
    address: 'Rua Correia de Oliveira, 210',
    neighborhood: 'Centro',
    phone: '(82) 3281-0000',
    whatsapp: '5582999990001',
    instagram: '@cafeserradourada.demo',
    website: 'https://exemplo.frsx.com.br/cafe-demo',
    opening_hours: '06h às 20h',
    is_sponsored: true,
    status: 'published',
  },
  {
    id: 'biz-2',
    name: 'Mercadinho Bom Fruto',
    description: 'Hortifruti fresco da agricultura familiar. (Demo)',
    category: 'Mercados',
    address: 'Av. João Lyra Filho, 845',
    neighborhood: 'Roberto Correia de Araújo',
    phone: '(82) 3281-0002',
    whatsapp: '5582999990002',
    instagram: '@bomfruto.demo',
    website: '',
    opening_hours: '07h às 21h',
    is_sponsored: false,
    status: 'pending',
  },
];

export const DEMO_OFFERS: OfferRecord[] = [
  {
    id: 'off-1',
    business: 'biz-1',
    business_name: 'Café & Padaria Serra Dourada',
    title: 'Combo Café da Manhã Palmarino',
    description: 'Cappuccino artesanal + 2 pães de queijo.',
    highlight_badge: '20% OFF',
    valid_until: '2027-01-05',
    is_sponsored: true,
    status: 'published',
  },
  {
    id: 'off-2',
    business: 'biz-1',
    business_name: 'Café & Padaria Serra Dourada',
    title: 'Bolo de Coco Caseiro com Desconto',
    description: 'Fatia especial da tarde. (Aguardando aprovação)',
    highlight_badge: '15% OFF',
    valid_until: '2027-01-12',
    is_sponsored: false,
    status: 'pending',
  },
];

export const DEMO_ADS: AdvertisementRecord[] = [
  {
    id: 'ad-1',
    title: 'Destaque Café & Padaria Serra Dourada (Demo)',
    destination_url: '/tabs/explorar',
    placement: 'sponsored_business',
    start_date: '2026-12-28',
    end_date: '2027-01-28',
    status: 'active',
  },
];

export const DEMO_AUDIT_LOGS: AuditLogRecord[] = [
  {
    id: 'aud-1',
    municipality_name: 'União dos Palmares',
    actor_email: 'prefeitura@uniao.demo.local',
    action: 'municipal.post.publish',
    target_model: 'Post',
    target_id: 'post-1',
    ip_address: '127.0.0.1',
    created_at: '2026-12-29T09:15:00Z',
  },
  {
    id: 'aud-2',
    municipality_name: 'União dos Palmares',
    actor_email: 'master@frsx.com.br',
    action: 'master.municipality.update_config',
    target_model: 'AppConfiguration',
    target_id: 'mun-uniao',
    ip_address: '127.0.0.1',
    created_at: '2026-12-29T08:40:00Z',
  },
];
