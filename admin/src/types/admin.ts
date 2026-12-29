export type PortalType = 'master' | 'prefeitura' | 'comerciante';

export interface MembershipSummary {
  id: string;
  municipality_id: string;
  municipality_name: string;
  municipality_slug: string;
  role_code: string;
  role_name: string;
  department: string;
  allowed_modules: string[];
  active: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  is_frsx_master: boolean;
  memberships: MembershipSummary[];
}

export interface AppConfigRecord {
  app_name: string;
  tagline: string;
  splash_bg_color: string;
  enabled_modules: string[];
  home_sections: string[];
  allow_ads: boolean;
}

export interface MunicipalityRecord {
  id: string;
  name: string;
  slug: string;
  state: string;
  logo_text: string;
  primary_color: string;
  secondary_color: string;
  active: boolean;
  plan?: string | null;
  plan_name?: string | null;
  is_demo: boolean;
  app_config?: AppConfigRecord;
}

export interface CommercialPlanRecord {
  id: string;
  name: string;
  price: string | number;
  admin_user_limit: number;
  available_modules: string[];
  features: string[];
  status: 'active' | 'inactive';
  billing_period: 'monthly' | 'quarterly' | 'annual';
}

export interface PostRecord {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  department: string;
  status: 'draft' | 'scheduled' | 'published' | 'archived';
  published_at?: string | null;
  is_demo?: boolean;
}

export interface EventRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  start_date: string;
  location: string;
  address: string;
  organizer: string;
  is_free: boolean;
  is_sponsored: boolean;
  status: 'draft' | 'published' | 'archived';
}

export interface OpportunityRecord {
  id: string;
  title: string;
  description: string;
  organization: string;
  category: string;
  deadline?: string | null;
  location: string;
  application_url: string;
  status: 'draft' | 'published' | 'archived';
}

export interface TourismRecord {
  id: string;
  name: string;
  category: string;
  short_description: string;
  description: string;
  address: string;
  opening_hours: string;
  status: 'draft' | 'published' | 'archived';
}

export interface BannerRecord {
  id: string;
  title: string;
  subtitle: string;
  cta_label: string;
  destination_type: string;
  destination_path: string;
  is_sponsored: boolean;
  active: boolean;
  order: number;
}

export interface BusinessRecord {
  id: string;
  name: string;
  description: string;
  category: string;
  address: string;
  neighborhood: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  website: string;
  opening_hours: string;
  is_sponsored: boolean;
  status: 'pending' | 'published' | 'rejected' | 'archived';
}

export interface OfferRecord {
  id: string;
  business: string;
  business_name?: string;
  title: string;
  description: string;
  highlight_badge: string;
  valid_until: string;
  is_sponsored: boolean;
  status: 'pending' | 'published' | 'rejected' | 'archived';
}

export interface AdvertisementRecord {
  id: string;
  title: string;
  destination_url: string;
  placement: 'banner' | 'sponsored_business' | 'sponsored_offer' | 'admob';
  start_date: string;
  end_date: string;
  status: 'pending' | 'active' | 'paused' | 'ended';
}

export interface AuditLogRecord {
  id: string;
  municipality_name?: string | null;
  actor_email?: string | null;
  action: string;
  target_model: string;
  target_id: string;
  ip_address?: string | null;
  created_at: string;
}

export interface Paginated<T> {
  count: number;
  results: T[];
}
