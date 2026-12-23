import { API_BASE, getAdminPasskey } from './orderPipeline';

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
  queries: SeoMetricRow[];
  pages: SeoMetricRow[];
  countries: SeoMetricRow[];
  sitemaps: SeoSitemap[];
}

export async function adminFetchSeo(days = 90): Promise<SeoOverview> {
  const res = await fetch(`${API_BASE}/api/admin/seo?days=${encodeURIComponent(String(days))}`, {
    headers: { 'x-admin-key': getAdminPasskey() },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `SEO API ${res.status}`);
  return data as SeoOverview;
}

export async function adminSubmitSitemap(feedpath: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/seo/submit-sitemap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminPasskey() },
    body: JSON.stringify({ feedpath }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Sitemap submit failed (${res.status})`);
}
