import crypto from 'node:crypto';

const DEFAULT_SITE = process.env.GSC_SITE_URL || 'sc-domain:mxsourav.dev';

function base64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function loadServiceAccount() {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  try {
    // Accept either raw JSON string or base64-encoded JSON
    const text = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(text);
    if (!parsed.client_email || !parsed.private_key) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function gscConfigured() {
  return Boolean(loadServiceAccount());
}

export function gscServiceAccountEmail() {
  return loadServiceAccount()?.client_email || null;
}

async function getAccessToken(sa, scope = 'https://www.googleapis.com/auth/webmasters') {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64url(
    JSON.stringify({
      iss: sa.client_email,
      scope,
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const sig = signer
    .sign(sa.private_key, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${sig}`,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`GSC token error (${res.status}): ${data.error_description || data.error || 'unknown'}`);
  return data.access_token;
}

function dateOffset(daysAgo) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

async function gscFetch(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`GSC API ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

export async function fetchSeoOverview(days = 90, overrideAccessToken = null) {
  let token = overrideAccessToken ? String(overrideAccessToken).trim() : null;
  let sa = null;
  if (!token) {
    sa = loadServiceAccount();
    if (!sa) {
      return {
        configured: false,
        siteUrl: DEFAULT_SITE,
        serviceAccountEmail: null,
        days,
        totals: null,
        queries: [],
        pages: [],
        countries: [],
        sitemaps: [],
      };
    }
    token = await getAccessToken(sa);
  }
  const safeDays = Math.min(Math.max(Number(days) || 90, 7), 365);
  const startDate = dateOffset(safeDays);
  const endDate = dateOffset(1);
  const queryUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(DEFAULT_SITE)}/searchAnalytics/query`;

  const [totalsRes, dailyRes, queriesRes, pagesRes, countriesRes, sitemapsRes] = await Promise.all([
    gscFetch(queryUrl, token, {
      method: 'POST',
      body: JSON.stringify({ startDate, endDate }),
    }),
    gscFetch(queryUrl, token, {
      method: 'POST',
      body: JSON.stringify({ startDate, endDate, dimensions: ['date'], rowLimit: 400 }),
    }),
    gscFetch(queryUrl, token, {
      method: 'POST',
      body: JSON.stringify({ startDate, endDate, dimensions: ['query'], rowLimit: 15 }),
    }),
    gscFetch(queryUrl, token, {
      method: 'POST',
      body: JSON.stringify({ startDate, endDate, dimensions: ['page'], rowLimit: 15 }),
    }),
    gscFetch(queryUrl, token, {
      method: 'POST',
      body: JSON.stringify({ startDate, endDate, dimensions: ['country'], rowLimit: 10 }),
    }),
    gscFetch(
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(DEFAULT_SITE)}/sitemaps`,
      token,
    ),
  ]);

  const t = totalsRes.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

  return {
    configured: true,
    authMode: overrideAccessToken ? 'google-oauth' : 'service-account',
    siteUrl: DEFAULT_SITE,
    serviceAccountEmail: sa?.client_email || null,
    days: safeDays,
    startDate,
    endDate,
    totals: {
      clicks: t.clicks || 0,
      impressions: t.impressions || 0,
      ctr: t.ctr || 0,
      position: t.position || 0,
    },
    daily: (dailyRes.rows || [])
      .map((r) => ({
        date: r.keys?.[0] || '',
        clicks: r.clicks || 0,
        impressions: r.impressions || 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    queries: (queriesRes.rows || []).map((r) => ({
      key: r.keys?.[0] || '',
      clicks: r.clicks || 0,
      impressions: r.impressions || 0,
      ctr: r.ctr || 0,
      position: r.position || 0,
    })),
    pages: (pagesRes.rows || []).map((r) => ({
      key: r.keys?.[0] || '',
      clicks: r.clicks || 0,
      impressions: r.impressions || 0,
      ctr: r.ctr || 0,
      position: r.position || 0,
    })),
    countries: (countriesRes.rows || []).map((r) => ({
      key: r.keys?.[0] || '',
      clicks: r.clicks || 0,
      impressions: r.impressions || 0,
    })),
    sitemaps: (sitemapsRes.sitemap || []).map((s) => ({
      path: s.path,
      lastSubmitted: s.lastSubmitted,
      lastDownloaded: s.lastDownloaded,
      warnings: Number(s.warnings || 0),
      errors: Number(s.errors || 0),
      isPending: Boolean(s.isPending),
    })),
  };
}

export async function submitSitemap(feedpath, overrideAccessToken = null) {
  let token = overrideAccessToken ? String(overrideAccessToken).trim() : null;
  if (!token) {
    const sa = loadServiceAccount();
    if (!sa) throw new Error('Connect Google Search Console first or configure GSC_SERVICE_ACCOUNT_JSON.');
    token = await getAccessToken(sa);
  }
  if (!feedpath || !feedpath.startsWith('https://')) {
    throw new Error('Sitemap URL must start with https://');
  }
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(DEFAULT_SITE)}/sitemaps/${encodeURIComponent(feedpath)}`;
  await gscFetch(url, token, { method: 'PUT' });
  return { siteUrl: DEFAULT_SITE, feedpath };
}
