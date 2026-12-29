export type ModuleKey =
  | 'explore'
  | 'events'
  | 'offers'
  | 'opportunities'
  | 'official_posts'
  | 'tourism'
  | 'notifications'
  | 'advertising';

export type HomeSectionKey =
  | 'banners'
  | 'events'
  | 'offers'
  | 'opportunities'
  | 'official_posts'
  | 'tourism';

export interface Municipality {
  id: string;
  name: string;
  slug: string;
  state: string;
  logoText: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  active: boolean;
  isDemo: boolean;
}

export interface AppConfiguration {
  municipalityId: string;
  appName: string;
  tagline: string;
  splashBgColor: string;
  enabledModules: ModuleKey[];
  homeSections: HomeSectionKey[];
  allowAds: boolean;
}

export interface BannerItem {
  id: string;
  municipalityId: string;
  title: string;
  subtitle?: string;
  ctaLabel: string;
  imageUrl: string;
  imageAlt: string;
  destinationType: 'event' | 'campaign' | 'business' | 'offer' | 'post' | 'internal';
  destinationPath: string;
  isSponsored: boolean;
  isDemo: boolean;
}

export type BusinessCategory =
  | 'Alimentação'
  | 'Mercados'
  | 'Farmácias'
  | 'Moda'
  | 'Beleza'
  | 'Saúde'
  | 'Serviços'
  | 'Educação'
  | 'Turismo'
  | 'Lazer'
  | 'Outros';

export interface Business {
  id: string;
  municipalityId: string;
  name: string;
  category: BusinessCategory;
  description: string;
  logoUrl?: string;
  coverImage: string;
  gallery: string[];
  address: string;
  neighborhood: string;
  openingHours: string;
  isOpenNow: boolean;
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  website?: string;
  latitude: number;
  longitude: number;
  isSponsored: boolean;
  status: 'published' | 'draft' | 'archived';
  isDemo: boolean;
}

export interface Offer {
  id: string;
  municipalityId: string;
  businessId: string;
  businessName: string;
  title: string;
  description: string;
  highlightBadge?: string;
  imageUrl: string;
  validUntil: string;
  isSponsored: boolean;
  status: 'published' | 'pending' | 'archived';
  isDemo: boolean;
}

export type EventCategory =
  | 'Música'
  | 'Cultura'
  | 'Esportes'
  | 'Religiosos'
  | 'Infantil'
  | 'Outros';

export interface EventItem {
  id: string;
  municipalityId: string;
  title: string;
  description: string;
  coverImage: string;
  gallery: string[];
  category: EventCategory;
  dateLabel: string;
  timeLabel: string;
  startDateIso: string;
  endDateIso?: string;
  isToday?: boolean;
  isThisWeek?: boolean;
  isFree: boolean;
  location: string;
  address: string;
  organizer: string;
  registrationUrl?: string;
  latitude: number;
  longitude: number;
  isSponsored: boolean;
  status: 'published' | 'draft' | 'archived';
  isDemo: boolean;
}

export type OpportunityCategory =
  | 'Empregos'
  | 'Estágios'
  | 'Cursos gratuitos'
  | 'Capacitação profissional'
  | 'Concursos'
  | 'Programas e seleções';

export interface Opportunity {
  id: string;
  municipalityId: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  description: string;
  requirements: string[];
  benefits?: string[];
  publishedAtLabel: string;
  deadlineLabel: string;
  location: string;
  applicationUrl: string;
  contact?: string;
  status: 'published' | 'draft' | 'archived';
  isDemo: boolean;
}

export type OfficialPostCategory =
  | 'Comunicados'
  | 'Avisos'
  | 'Campanhas'
  | 'Serviços'
  | 'Obras'
  | 'Saúde'
  | 'Educação'
  | 'Assistência'
  | 'Cultura'
  | 'Administração';

export interface OfficialPost {
  id: string;
  municipalityId: string;
  title: string;
  summary: string;
  content: string[];
  category: OfficialPostCategory;
  department: string;
  publishedAtLabel: string;
  coverImage?: string;
  attachments?: { label: string; url: string }[];
  status: 'published' | 'scheduled' | 'archived';
  isDemo: boolean;
}

export type TourismCategory =
  | 'Pontos históricos'
  | 'Cultura'
  | 'Natureza'
  | 'Gastronomia'
  | 'Hospedagem'
  | 'Lazer';

export interface TourismPlace {
  id: string;
  municipalityId: string;
  name: string;
  category: TourismCategory;
  shortDescription: string;
  description: string;
  coverImage: string;
  gallery: string[];
  address: string;
  openingHours?: string;
  accessInfo: string;
  contact?: string;
  latitude: number;
  longitude: number;
  isDemo: boolean;
}

export type FavoriteEntityType =
  | 'business'
  | 'event'
  | 'offer'
  | 'opportunity'
  | 'tourism';

export interface FavoriteItem {
  id: string;
  entityType: FavoriteEntityType;
  entityId: string;
  savedAt: string;
}

export interface NotificationItem {
  id: string;
  municipalityId: string;
  title: string;
  body: string;
  category: 'official' | 'event' | 'opportunity' | 'update';
  createdAtLabel: string;
  read: boolean;
  destinationPath?: string;
  isDemo: boolean;
}
