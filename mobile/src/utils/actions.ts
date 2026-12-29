import { trackAnalyticsEvent } from '../services/api';

export function openMapsLocation(latitude: number, longitude: number, label: string, entityId = ''): void {
  trackAnalyticsEvent('click_maps', 'location', entityId || label);
  const encoded = encodeURIComponent(label);
  const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}(${encoded})`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function openWhatsApp(phoneDigits: string, defaultMessage?: string, entityId = ''): void {
  trackAnalyticsEvent('click_whatsapp', 'business', entityId);
  const clean = phoneDigits.replace(/\D/g, '');
  const query = defaultMessage ? `?text=${encodeURIComponent(defaultMessage)}` : '';
  window.open(`https://wa.me/${clean}${query}`, '_blank', 'noopener,noreferrer');
}

export function openPhoneDialer(phone: string): void {
  const clean = phone.replace(/\D/g, '');
  window.open(`tel:${clean}`);
}

export function openExternalUrl(url: string, entityId = ''): void {
  trackAnalyticsEvent('click_external', 'external_link', entityId || url);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function shareContentItem(payload: {
  title: string;
  text: string;
  url?: string;
}): Promise<'shared' | 'copied' | 'cancelled'> {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share(payload);
      return 'shared';
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      const shareText = payload.url
        ? `${payload.title} — ${payload.text} (${payload.url})`
        : `${payload.title} — ${payload.text}`;
      await navigator.clipboard.writeText(shareText);
      return 'copied';
    }
    return 'cancelled';
  } catch {
    return 'cancelled';
  }
}
