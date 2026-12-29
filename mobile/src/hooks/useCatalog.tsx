import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BannerItem,
  Business,
  BusinessCategory,
  EventCategory,
  EventItem,
  NotificationItem,
  Offer,
  OfficialPost,
  OfficialPostCategory,
  Opportunity,
  OpportunityCategory,
  TourismCategory,
  TourismPlace,
} from '../types/domain';
import {
  DEMO_BANNERS,
  DEMO_BUSINESSES,
  DEMO_EVENTS,
  DEMO_NOTIFICATIONS,
  DEMO_OFFERS,
  DEMO_OFFICIAL_POSTS,
  DEMO_OPPORTUNITIES,
  DEMO_TOURISM_PLACES,
} from '../data/uniaoDosPalmaresDemo';
import { mobileApiRequest } from '../services/api';
import { Loader } from '../components/ui';

const API_TIMEOUT_MS = 8000;
// jsdom (testes) não faz chamadas de rede e usa direto os dados demonstrativos
const SKIP_API = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('jsdom');

interface ApiHomeResponse {
  banners: Array<{
    id: string;
    title: string;
    subtitle?: string;
    cta_label?: string;
    resolved_image_url?: string;
    image_url?: string;
    destination_type?: BannerItem['destinationType'];
    destination_path?: string;
    is_sponsored?: boolean;
    is_demo?: boolean;
  }>;
  events: Array<{
    id: string;
    title: string;
    description: string;
    resolved_cover_image?: string;
    cover_image_url?: string;
    gallery?: string[];
    category?: string;
    start_date: string;
    location: string;
    address?: string;
    organizer?: string;
    registration_url?: string;
    latitude?: number | null;
    longitude?: number | null;
    is_free?: boolean;
    is_sponsored?: boolean;
    is_demo?: boolean;
  }>;
  offers: Array<{
    id: string;
    business: string;
    business_name?: string;
    title: string;
    description: string;
    highlight_badge?: string;
    resolved_image_url?: string;
    image_url?: string;
    valid_until: string;
    is_sponsored?: boolean;
    is_demo?: boolean;
  }>;
  opportunities: Array<{
    id: string;
    title: string;
    description: string;
    organization: string;
    category?: string;
    requirements?: string[];
    benefits?: string[];
    deadline?: string | null;
    location?: string;
    application_url: string;
    contact?: string;
    is_demo?: boolean;
  }>;
  official_posts: Array<{
    id: string;
    title: string;
    summary?: string;
    content: string;
    category?: string;
    department?: string;
    resolved_cover_image?: string;
    cover_image_url?: string;
    attachments?: { label: string; url: string }[];
    published_at?: string | null;
    is_demo?: boolean;
  }>;
  tourism: Array<{
    id: string;
    name: string;
    category?: string;
    short_description?: string;
    description: string;
    resolved_cover_image?: string;
    cover_image_url?: string;
    gallery?: string[];
    address: string;
    opening_hours?: string;
    access_info?: string;
    contact?: string;
    latitude?: number | null;
    longitude?: number | null;
    is_demo?: boolean;
  }>;
}

interface ApiPaginated<T> {
  count?: number;
  results?: T[];
}

export interface CatalogContextValue {
  banners: BannerItem[];
  businesses: Business[];
  offers: Offer[];
  events: EventItem[];
  opportunities: Opportunity[];
  officialPosts: OfficialPost[];
  tourismPlaces: TourismPlace[];
  notifications: NotificationItem[];
  dataSource: 'api' | 'demo_fallback';
  loading: boolean;
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function formatDatePt(iso?: string | null): string {
  if (!iso) return 'Em breve';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatTimePt(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
}

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [banners, setBanners] = useState<BannerItem[]>(DEMO_BANNERS);
  const [businesses, setBusinesses] = useState<Business[]>(DEMO_BUSINESSES);
  const [offers, setOffers] = useState<Offer[]>(DEMO_OFFERS);
  const [events, setEvents] = useState<EventItem[]>(DEMO_EVENTS);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(DEMO_OPPORTUNITIES);
  const [officialPosts, setOfficialPosts] = useState<OfficialPost[]>(DEMO_OFFICIAL_POSTS);
  const [tourismPlaces, setTourismPlaces] = useState<TourismPlace[]>(DEMO_TOURISM_PLACES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [dataSource, setDataSource] = useState<'api' | 'demo_fallback'>('demo_fallback');
  const [loading, setLoading] = useState(false);
  // Só mostra o conteúdo depois da primeira resposta, para não piscar dados demonstrativos
  const [ready, setReady] = useState(SKIP_API);

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return;
    // Skip real network calls inside jsdom test environment
    if (SKIP_API) return;

    setLoading(true);
    try {
      const request = Promise.all([
        mobileApiRequest<ApiHomeResponse>('/api/v1/public/home/'),
        mobileApiRequest<ApiPaginated<{
          id: string;
          name: string;
          category: string;
          description: string;
          resolved_cover_image?: string;
          cover_image_url?: string;
          address: string;
          neighborhood?: string;
          opening_hours?: string;
          phone?: string;
          whatsapp?: string;
          instagram?: string;
          website?: string;
          latitude?: number | null;
          longitude?: number | null;
          is_sponsored?: boolean;
          is_demo?: boolean;
        }>>('/api/v1/public/businesses/'),
        mobileApiRequest<ApiPaginated<{
          id: string;
          title: string;
          body: string;
          category?: NotificationItem['category'];
          destination_path?: string;
          sent_at?: string | null;
          is_demo?: boolean;
        }>>('/api/v1/public/notifications/'),
      ]);
      const [home, bizRes, notifRes] = await Promise.race([
        request,
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), API_TIMEOUT_MS)),
      ]);

      if (home.banners) {
        setBanners(
          home.banners.map((b) => ({
            id: b.id,
            municipalityId: 'api-tenant',
            title: b.title,
            subtitle: b.subtitle,
            ctaLabel: b.cta_label || 'Ver mais',
            imageUrl: b.resolved_image_url || b.image_url || '/demo/cultural-festival.jpg',
            imageAlt: b.title,
            destinationType: b.destination_type || 'internal',
            destinationPath: b.destination_path || '/tabs/inicio',
            isSponsored: Boolean(b.is_sponsored),
            isDemo: Boolean(b.is_demo),
          }))
        );
      }

      if (home.events) {
        setEvents(
          home.events.map((e) => ({
            id: e.id,
            municipalityId: 'api-tenant',
            title: e.title,
            description: e.description,
            coverImage: e.resolved_cover_image || e.cover_image_url || '/demo/cultural-festival.jpg',
            gallery: e.gallery?.length ? e.gallery : [e.resolved_cover_image || e.cover_image_url || '/demo/cultural-festival.jpg'],
            category: (e.category || 'Cultura') as EventCategory,
            dateLabel: formatDatePt(e.start_date),
            timeLabel: formatTimePt(e.start_date) || '18h00',
            startDateIso: e.start_date,
            isToday: true,
            isThisWeek: true,
            isFree: Boolean(e.is_free),
            location: e.location,
            address: e.address || e.location,
            organizer: e.organizer || 'Organização local',
            registrationUrl: e.registration_url || undefined,
            latitude: e.latitude ?? -9.1628,
            longitude: e.longitude ?? -36.0322,
            isSponsored: Boolean(e.is_sponsored),
            status: 'published',
            isDemo: Boolean(e.is_demo),
          }))
        );
      }

      if (home.offers) {
        setOffers(
          home.offers.map((o) => ({
            id: o.id,
            municipalityId: 'api-tenant',
            businessId: o.business,
            businessName: o.business_name || 'Comércio local',
            title: o.title,
            description: o.description,
            highlightBadge: o.highlight_badge || undefined,
            imageUrl: o.resolved_image_url || o.image_url || '/demo/artisan-cafe.jpg',
            validUntil: formatDatePt(o.valid_until),
            isSponsored: Boolean(o.is_sponsored),
            status: 'published',
            isDemo: Boolean(o.is_demo),
          }))
        );
      }

      if (home.opportunities) {
        setOpportunities(
          home.opportunities.map((o) => ({
            id: o.id,
            municipalityId: 'api-tenant',
            title: o.title,
            organization: o.organization,
            category: (o.category || 'Empregos') as OpportunityCategory,
            description: o.description,
            requirements: o.requirements?.length ? o.requirements : ['Consulte o edital no link de inscrição'],
            benefits: o.benefits || [],
            publishedAtLabel: 'Publicado recentemente',
            deadlineLabel: formatDatePt(o.deadline),
            location: o.location || 'União dos Palmares — AL',
            applicationUrl: o.application_url,
            contact: o.contact || undefined,
            status: 'published',
            isDemo: Boolean(o.is_demo),
          }))
        );
      }

      if (home.official_posts) {
        setOfficialPosts(
          home.official_posts.map((p) => ({
            id: p.id,
            municipalityId: 'api-tenant',
            title: p.title,
            summary: p.summary || p.content.slice(0, 140),
            content: p.content.split(/\n+/).filter(Boolean),
            category: (p.category || 'Comunicados') as OfficialPostCategory,
            department: p.department || 'Prefeitura Municipal',
            publishedAtLabel: formatDatePt(p.published_at),
            coverImage: p.resolved_cover_image || p.cover_image_url || undefined,
            attachments: p.attachments || [],
            status: 'published',
            isDemo: Boolean(p.is_demo),
          }))
        );
      }

      if (home.tourism) {
        setTourismPlaces(
          home.tourism.map((t) => ({
            id: t.id,
            municipalityId: 'api-tenant',
            name: t.name,
            category: (t.category || 'Pontos históricos') as TourismCategory,
            shortDescription: t.short_description || t.address,
            description: t.description,
            coverImage: t.resolved_cover_image || t.cover_image_url || '/demo/serra-da-barriga.jpg',
            gallery: t.gallery?.length ? t.gallery : [t.resolved_cover_image || t.cover_image_url || '/demo/serra-da-barriga.jpg'],
            address: t.address,
            openingHours: t.opening_hours || undefined,
            accessInfo: t.access_info || 'Acesso local',
            contact: t.contact || undefined,
            latitude: t.latitude ?? -9.1931,
            longitude: t.longitude ?? -36.0531,
            isDemo: Boolean(t.is_demo),
          }))
        );
      }

      if (bizRes.results) {
        setBusinesses(
          bizRes.results.map((b) => ({
            id: b.id,
            municipalityId: 'api-tenant',
            name: b.name,
            category: (b.category || 'Outros') as BusinessCategory,
            description: b.description,
            coverImage: b.resolved_cover_image || b.cover_image_url || '/demo/artisan-cafe.jpg',
            gallery: [b.resolved_cover_image || b.cover_image_url || '/demo/artisan-cafe.jpg'],
            address: b.address,
            neighborhood: b.neighborhood || 'Centro',
            openingHours: b.opening_hours || '08h às 18h',
            isOpenNow: true,
            phone: b.phone || undefined,
            whatsapp: b.whatsapp || undefined,
            instagram: b.instagram || undefined,
            website: b.website || undefined,
            latitude: b.latitude ?? -9.1631,
            longitude: b.longitude ?? -36.0329,
            isSponsored: Boolean(b.is_sponsored),
            status: 'published',
            isDemo: Boolean(b.is_demo),
          }))
        );
      }

      if (notifRes.results) {
        setNotifications(
          notifRes.results.map((n) => ({
            id: n.id,
            municipalityId: 'api-tenant',
            title: n.title,
            body: n.body,
            category: n.category || 'official',
            createdAtLabel: formatDatePt(n.sent_at),
            read: false,
            destinationPath: n.destination_path || '/tabs/inicio',
            isDemo: Boolean(n.is_demo),
          }))
        );
      }

      setDataSource('api');
    } catch {
      setDataSource('demo_fallback');
    } finally {
      setLoading(false);
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      banners,
      businesses,
      offers,
      events,
      opportunities,
      officialPosts,
      tourismPlaces,
      notifications,
      dataSource,
      loading,
      refresh,
    }),
    [
      banners,
      businesses,
      offers,
      events,
      opportunities,
      officialPosts,
      tourismPlaces,
      notifications,
      dataSource,
      loading,
      refresh,
    ]
  );

  return (
    <CatalogContext.Provider value={value}>
      {ready ? children : <Loader label="Carregando..." />}
    </CatalogContext.Provider>
  );
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    return {
      banners: DEMO_BANNERS,
      businesses: DEMO_BUSINESSES,
      offers: DEMO_OFFERS,
      events: DEMO_EVENTS,
      opportunities: DEMO_OPPORTUNITIES,
      officialPosts: DEMO_OFFICIAL_POSTS,
      tourismPlaces: DEMO_TOURISM_PLACES,
      notifications: DEMO_NOTIFICATIONS,
      dataSource: 'demo_fallback',
      loading: false,
      refresh: async () => {},
    };
  }
  return ctx;
}
