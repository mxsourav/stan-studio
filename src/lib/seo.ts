import { API_BASE, getAdminAuthHeaders, notifyAdminUnauthorized } from './orderPipeline';

export interface SeoMetricRow {
  key: string;
  clicks: number;
  impressions: number;
  ctr?: number;
  position?: number;
}

export interface SeoSitemap {
  path: string;
  lastSubmitted?: string;
  lastDownloaded?: string;
  warnings: number;
  errors: number;
  isPending: boolean;
}

export interface SeoDailyPoint {
  date: string;
  clicks: number;
  impressions: number;
}

export interface SeoOverview {
  ok: boolean;
  configured: boolean;
  siteUrl: string;
  serviceAccountEmail: string | null;
  days: number;
  startDate?: string;
  endDate?: string;
  totals: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  } | null;
  daily?: SeoDailyPoint[];
  queries: SeoMetricRow[];
  pages: SeoMetricRow[];
  countries: SeoMetricRow[];
  sitemaps: SeoSitemap[];
}

export const GSC_ACCESS_TOKEN_KEY = 'stan-admin-gsc-access-token';

function gscHeaders(): Record<string, string> {
  const base = getAdminAuthHeaders();
  if (typeof window !== 'undefined') {
    const t = sessionStorage.getItem(GSC_ACCESS_TOKEN_KEY);
    if (t) return { ...base, 'x-gsc-access-token': t };
  }
  return base;
}

export async function adminFetchSeo(days = 90): Promise<SeoOverview> {
  const res = await fetch(`${API_BASE}/api/admin/seo?days=${encodeURIComponent(String(days))}`, {
    headers: gscHeaders(),
  });
  if (res.status === 401) {
    notifyAdminUnauthorized();
    throw new Error('Session expired — please sign in again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `SEO API ${res.status}`);
  return data as SeoOverview;
}

export async function adminSubmitSitemap(feedpath: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/seo/submit-sitemap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...gscHeaders() },
    body: JSON.stringify({ feedpath }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Sitemap submit failed (${res.status})`);
}
