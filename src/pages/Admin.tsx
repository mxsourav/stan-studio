import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Wordmark from '../components/Wordmark';
import {
  adminApiConfigured,
  adminFetchOrders,
  adminUpdateStatus,
  adminVerifyGoogleToken,
  adminVerifyPasskey,
  GOOGLE_TOKEN_KEY,
  GOOGLE_USER_KEY,
  type AdminGoogleUser,
  type AdminOrder,
} from '../lib/orderPipeline';
import {
  adminFetchHubRequests,
  adminStlFileUrl,
  type HubRequestRow,
} from '../lib/hubPipeline';
import { IS_ADMIN_HOST } from '../lib/host';
import {
  adminFetchEmailBody,
  adminFetchEmails,
  adminMarkEmailRead,
  adminSendEmail,
  adminSyncEmails,
  type MailListItem,
  type MailMessage,
} from '../lib/mail';
import {
  adminFetchSeo,
  adminSubmitSitemap,
  GSC_ACCESS_TOKEN_KEY,
  type SeoOverview,
} from '../lib/seo';
import { mountShadowTool, type ToolBridge } from '../utils/shadowToolLoader';

/**
 * STΔN studio. — Print Floor (admin).
 * Passkey gate → orders from the dedicated backend (x-admin-key) → per-order
 * design SVG downloads and a production ZIP rebuilt by the stock engine from
 * the stored deterministic recipe.
 */

const SESSION_KEY = 'stan-admin-unlocked';
const PASSKEY_KEY = 'stan-admin-passkey';

const STATUS_OPTIONS = ['pending', 'confirmed', 'printing', 'shipped', 'cancelled'] as const;
type Status = (typeof STATUS_OPTIONS)[number];

/** The house frosted-glass surface: float, deep shadow, refractive top edge. */
const GLASS =
  'rounded-[24px] border border-white/[0.16] border-t-white/[0.35] bg-[#0d0d10]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_0_20px_rgba(255,255,255,0.03)]';

declare global {
  interface Window {
    __stanLoadSvg?: (text: string, name?: string) => void;
    __stanLoadPlate?: (text: string, name?: string) => void;
    __stanOrderZip?: () => Blob | null;
  }
}

function saveBlob(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function waReplyLink(order: AdminOrder): string {
  const digits = order.customer_phone.replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hi ${order.customer_name}! Regarding your STΔN studio. order #${order.order_id} —`;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const GOOGLE_CLIENT_ID = ((import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || '').trim();

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
          disableAutoSelect?: () => void;
        };
        oauth2?: {
          initTokenClient: (opts: {
            client_id: string;
            scope: string;
            callback: (resp: { access_token?: string; error?: string }) => void;
          }) => { requestAccessToken: (override?: { prompt?: string }) => void };
        };
      };
    };
  }
}

export default function Admin() {
  const [unlocked, setUnlocked] = useState<boolean>(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const [googleUser, setGoogleUser] = useState<AdminGoogleUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(GOOGLE_USER_KEY);
      return raw ? (JSON.parse(raw) as AdminGoogleUser) : null;
    } catch {
      return null;
    }
  });
  const [passkey, setPasskey] = useState('');
  const [showPasskey, setShowPasskey] = useState(!GOOGLE_CLIENT_ID);
  const [isVerifying, setIsVerifying] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (unlocked || !GOOGLE_CLIENT_ID) return;

    const handleCredential = async (resp: { credential?: string }) => {
      const token = resp.credential;
      if (!token) return;
      setIsVerifying(true);
      setAuthError(null);
      try {
        const user = await adminVerifyGoogleToken(token);
        if (user) {
          sessionStorage.setItem(SESSION_KEY, '1');
          sessionStorage.setItem(GOOGLE_TOKEN_KEY, token);
          sessionStorage.setItem(GOOGLE_USER_KEY, JSON.stringify(user));
          setGoogleUser(user);
          setUnlocked(true);
        } else {
          setAuthError('This Google account is not authorized for Print Floor.');
        }
      } catch {
        setAuthError('Google sign-in verification failed.');
      } finally {
        setIsVerifying(false);
      }
    };

    const initButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (resp) => { void handleCredential(resp); },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: 268,
      });
    };

    if (window.google?.accounts?.id) {
      initButton();
      return;
    }

    const scriptId = 'stan-google-gis';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', initButton);
    return () => {
      script?.removeEventListener('load', initButton);
    };
  }, [unlocked]);

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070708] p-6 text-white">
        <div className="w-[340px] rounded-[28px] border border-white/[0.16] border-t-white/[0.35] bg-white/[0.04] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">
          <div className="mb-5 flex flex-col items-center gap-1.5 text-center">
            <Wordmark size={18} />
            <h1 className="mt-1 text-[16px] font-semibold">Print Floor</h1>
            <p className="text-[12px] text-white/45">
              {GOOGLE_CLIENT_ID ? 'Sign in with your authorized Google account' : 'Enter the studio passkey'}
            </p>
          </div>

          {GOOGLE_CLIENT_ID && (
            <div className="mb-4 flex flex-col items-center gap-3">
              <div
                ref={googleBtnRef}
                className="flex h-[40px] w-[268px] items-center justify-center overflow-hidden rounded-full [color-scheme:light]"
              />
              <button
                type="button"
                onClick={() => setShowPasskey((v) => !v)}
                className="text-[11px] text-white/40 transition hover:text-white/70"
              >
                {showPasskey ? 'Hide passkey fallback' : 'Use studio passkey instead'}
              </button>
            </div>
          )}

          {showPasskey && (
            <form
              className="flex flex-col gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const trimmed = passkey.trim();
                if (!trimmed || isVerifying) return;
                setIsVerifying(true);
                setAuthError(null);
                try {
                  const ok = await adminVerifyPasskey(trimmed);
                  if (ok) {
                    sessionStorage.setItem(SESSION_KEY, '1');
                    sessionStorage.setItem(PASSKEY_KEY, trimmed);
                    setUnlocked(true);
                  } else {
                    setAuthError('Wrong passkey or unauthorized');
                  }
                } catch {
                  setAuthError('Failed to verify passkey');
                } finally {
                  setIsVerifying(false);
                }
              }}
            >
              <input
                type="password"
                required
                disabled={isVerifying}
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="passkey"
                autoComplete="current-password"
                className="rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-center font-mono text-[13px] tracking-widest text-white placeholder-white/25 focus:border-white/30 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isVerifying}
                className="rounded-2xl bg-white px-4 py-2.5 text-[13px] font-semibold text-black transition hover:bg-white/90 disabled:opacity-50"
              >
                {isVerifying ? 'Verifying...' : 'Unlock'}
              </button>
            </form>
          )}

          {authError && <p className="mt-3 text-center text-[12px] text-red-300">{authError}</p>}

          {!IS_ADMIN_HOST && (
            <div className="mt-4 text-center">
              <Link to="/" className="text-[12px] text-white/40 transition hover:text-white/70">
                Back to site
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }
  return <AdminDashboard googleUser={googleUser} />;
}

function AdminDashboard({ googleUser }: { googleUser: AdminGoogleUser | null }) {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState<'orders' | 'mailbox' | 'data' | 'analytics'>('orders');
  const configured = adminApiConfigured();

  const reload = useCallback(async () => {
    setLoadError(null);
    try {
      setOrders(await adminFetchOrders());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load orders');
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    if (configured) void reload();
  }, [configured, reload]);

  const setStatus = useCallback(async (order: AdminOrder, status: Status) => {
    setOrders((prev) => prev?.map((o) => (o.order_id === order.order_id ? { ...o, status } : o)) ?? null);
    try {
      await adminUpdateStatus(order.order_id, status);
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Status update failed');
      void reload();
    }
  }, [reload]);

  return (
    <div className="min-h-screen bg-[#070708] text-white">
      <header className="sticky top-4 z-30 mx-4 flex items-center justify-between rounded-2xl border border-white/[0.12] bg-[#0a0a0c]/70 px-5 py-3 backdrop-blur-2xl">
        <span className="flex items-center gap-2">
          <Wordmark size={14} />
          <span className="text-[12px] font-medium text-white/40">Print Floor</span>
        </span>
        <div className="flex items-center gap-2 text-[12.5px]">
          {googleUser?.email && (
            <span className="hidden sm:inline-block rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/60">
              {googleUser.email}
            </span>
          )}
          <Link to="/studio" className="rounded-xl px-3 py-1.5 text-white/55 transition hover:text-white/85">
            Studio
          </Link>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(SESSION_KEY);
              sessionStorage.removeItem(PASSKEY_KEY);
              sessionStorage.removeItem(GOOGLE_TOKEN_KEY);
              sessionStorage.removeItem(GOOGLE_USER_KEY);
              sessionStorage.removeItem(GSC_ACCESS_TOKEN_KEY);
              window.google?.accounts?.id?.disableAutoSelect?.();
              location.reload();
            }}
            className="rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-1.5 font-medium text-white/85 transition hover:bg-white/[0.12]"
          >
            Lock
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-8">
        <div className="flex gap-1 rounded-2xl border border-white/10 bg-black/40 p-1 w-fit">
          {([
            ['orders', 'Orders'],
            ['mailbox', 'Mailbox'],
            ['data', 'Data'],
            ['analytics', 'Analytics & SEO'],
          ] as Array<['orders' | 'mailbox' | 'data' | 'analytics', string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-xl px-5 py-2 text-[12px] font-medium transition ${
                tab === key ? 'bg-white/15 text-white shadow-sm' : 'text-white/55 hover:text-white/85'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!configured && (
          <div className={`${GLASS} mt-5 p-5 text-[13px] leading-relaxed text-amber-100/85`}>
            <p className="font-semibold">Backend not configured</p>
            <p className="mt-1.5 text-white/60">
              Set <code className="font-mono text-amber-100">VITE_API_BASE</code> in Vercel to the deployed{' '}
              <code className="font-mono text-amber-100">server/</code> URL, then run{' '}
              <code className="font-mono text-amber-100">supabase/schema.sql</code> once.
            </p>
          </div>
        )}

        {configured && tab === 'orders' && loadError && (
          <p className="mt-4 rounded-2xl bg-red-500/10 px-4 py-3 text-[13px] text-red-300">{loadError}</p>
        )}

        {configured && tab === 'orders' && (
          <div className={`${GLASS} mt-5 overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
              <span className="flex items-center gap-3">
                <h2 className="text-[12.5px] font-semibold text-white/85">Orders</h2>
                {orders && <span className="font-mono text-[11px] text-white/40">{orders.length}</span>}
              </span>
              <button
                type="button"
                onClick={() => void reload()}
                className="rounded-lg border border-white/[0.12] bg-white/[0.06] px-2.5 py-1 text-[11px] text-white/70 transition hover:bg-white/[0.12]"
              >
                Refresh
              </button>
            </div>
            {orders === null ? (
              <p className="px-5 pb-6 pt-4 text-[13px] text-white/40">Loading orders…</p>
            ) : orders.length === 0 ? (
              <p className="px-5 pb-6 pt-4 text-[13px] text-white/40">No orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-white/40">
                      <th className="px-5 py-2.5 font-medium">Preview</th>
                      <th className="px-3 py-2.5 font-medium">Order</th>
                      <th className="px-3 py-2.5 font-medium">Customer</th>
                      <th className="px-3 py-2.5 font-medium">Specs</th>
                      <th className="px-3 py-2.5 font-medium">Total</th>
                      <th className="px-3 py-2.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const bom = (order.bom_json ?? {}) as Record<string, string>;
                      return (
                        <tr
                          key={order.id}
                          onClick={() => setSelected(order)}
                          className="cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.04]"
                        >
                          <td className="px-5 py-3">
                            {order.preview_data_url ? (
                              <img
                                src={order.preview_data_url}
                                alt=""
                                className="h-11 w-11 rounded-lg border border-white/[0.12] object-cover"
                              />
                            ) : (
                              <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[10px] text-white/30">
                                —
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-3">
                            <span className="font-mono text-[12.5px] text-white/90">#{order.order_id}</span>
                            <span className="block text-[11px] text-white/35">
                              {new Date(order.created_at).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            {order.customer_name}
                            <span className="ml-2 font-mono text-[11.5px] text-white/40">{order.customer_phone}</span>
                            <a
                              href={waReplyLink(order)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="mt-0.5 block w-fit text-[11px] font-medium text-emerald-300/85 underline-offset-2 transition hover:text-emerald-200 hover:underline"
                            >
                              Reply on WhatsApp
                            </a>
                          </td>
                          <td className="px-3 py-3 text-[12px] text-white/65">
                            {String((order.recipe_json as Record<string, unknown>)?.shape ?? '—')}
                            <span className="block text-[11px] text-white/35">
                              {[bom.box_outer_size, bom.material, bom.weight_g ? `${bom.weight_g.replace(/\s*g$/, '')}g` : '']
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          </td>
                          <td className="px-3 py-3 font-mono tabular-nums text-white/85">₹{order.total_inr}</td>
                          <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={order.status}
                              onChange={(e) => void setStatus(order, e.target.value as Status)}
                              className="rounded-lg border border-white/[0.12] bg-[#121216] px-2 py-1.5 text-[11.5px] capitalize text-white focus:border-white/30 focus:outline-none"
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {configured && tab === 'mailbox' && <MailboxPane notify={(m) => setToast(m)} />}
        {configured && tab === 'data' && <DataPane />}
        {tab === 'analytics' && <AnalyticsSeoPane configured={configured} notify={(m) => setToast(m)} />}
      </main>

      {selected && (
        <Inspector
          order={selected}
          onClose={() => setSelected(null)}
          onStatus={(status) => void setStatus(selected, status)}
          notify={(m) => setToast(m)}
        />
      )}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl border border-red-400/25 bg-red-500/15 px-5 py-3 text-[13px] text-red-200">
          {toast}
        </div>
      )}
    </div>
  );
}

type EnginePhase = 'idle' | 'booting' | 'building' | 'error';

function Inspector({
  order,
  onClose,
  onStatus,
  notify,
}: {
  order: AdminOrder;
  onClose: () => void;
  onStatus: (status: Status) => void;
  notify: (message: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<ToolBridge | null>(null);
  const [phase, setPhase] = useState<EnginePhase>('idle');
  const bom = (order.bom_json ?? {}) as Record<string, string>;
  const recipe = (order.recipe_json ?? {}) as Record<string, unknown>;

  const downloadSvg = useCallback(
    (svg: string, name: string) => {
      if (!svg) return notify('No design stored on this order');
      saveBlob(new Blob([svg], { type: 'image/svg+xml' }), name);
    },
    [notify],
  );

  /** Boots the stock engine offscreen once, then resolves the bridge. */
  const ensureEngine = useCallback(async (): Promise<ToolBridge> => {
    if (bridgeRef.current) return bridgeRef.current;
    setPhase('booting');
    const bridge = await new Promise<ToolBridge>((resolve, reject) => {
      const host = hostRef.current;
      if (!host) return reject(new Error('Engine host missing'));
      mountShadowTool(host, resolve).catch(reject);
    });
    bridgeRef.current = bridge;
    await sleep(600); // first sample build settles
    setPhase('idle');
    return bridge;
  }, []);

  /** Applies the stored recipe, loads the design, exports the production ZIP. */
  const rebuildZip = useCallback(async () => {
    try {
      const bridge = await ensureEngine();
      setPhase('building');

      const shape = String(recipe.shape ?? 'rect');
      const stockShape = shape === 'rect2' ? 'rect' : shape;
      if (shape === 'rect2') {
        const iw = bridge.get('iw');
        const ih = bridge.get('ih');
        if (iw && ih) {
          bridge.set('iw', ih);
          bridge.set('ih', iw);
        }
      }
      const shapeBtn = document.querySelector(`#shapes button[data-s="${stockShape}"]`) as HTMLElement | null;
      shapeBtn?.click();

      for (const k of ['bx', 'by', 'size', 'iw', 'ih', 'floor', 'pt', 'ph', 'led', 'strut', 'plSize', 'plThick']) {
        if (recipe[k] !== undefined && recipe[k] !== null) bridge.set(k, recipe[k] as string | number);
      }
      if (recipe.res !== undefined) bridge.set('res', String(recipe.res));
      if (recipe.mirror !== undefined) bridge.set('mirror', recipe.mirror === true);
      if (recipe.invert !== undefined) bridge.set('invert', recipe.invert === true);
      if (recipe.plMode !== undefined) bridge.set('plMode', String(recipe.plMode));
      if (recipe.plInvert !== undefined) bridge.set('plInvert', recipe.plInvert === true);

      if (order.plate_svg && recipe.plOn) {
        window.__stanLoadPlate?.(order.plate_svg, 'plate.svg');
      } else {
        bridge.click('plClear');
      }
      window.__stanLoadSvg?.(order.design_svg, order.design_name || 'design.svg');

      await sleep(2400); // debounced rebuild + contour + STL generation
      const blob = window.__stanOrderZip?.();
      if (!blob) throw new Error('The engine could not build the ZIP');
      saveBlob(blob, `${order.order_id}-production-parts.zip`);
      setPhase('idle');
    } catch (error) {
      setPhase('error');
      notify(error instanceof Error ? error.message : 'Rebuild failed');
    }
  }, [ensureEngine, notify, order, recipe]);

  const busy = phase === 'booting' || phase === 'building';

  return (
    <div className="fixed inset-0 z-40 flex items-stretch justify-end">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      {/* Offscreen host for the verbatim stock engine (real size so WebGL inits) */}
      <div
        ref={hostRef}
        aria-hidden
        style={{ position: 'fixed', left: -12000, top: 0, width: 1280, height: 800 }}
      />

      <aside className="slim-scroll relative z-10 m-6 flex w-[440px] flex-col gap-3.5 overflow-y-auto rounded-[28px] border border-white/[0.16] border-t-white/[0.35] bg-[#0d0d10]/90 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-mono text-[15px] font-semibold">#{order.order_id}</h2>
            <p className="mt-0.5 text-[12px] text-white/50">
              {order.customer_name} &middot; {order.customer_phone}
            </p>
            <p className="mt-0.5 text-[11.5px] text-white/35">
              {new Date(order.created_at).toLocaleString()} &middot; ₹{order.total_inr}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg px-2 py-1 text-[12px] text-white/40 transition hover:text-white">
            Close
          </button>
        </div>

        {order.preview_data_url && (
          <img
            src={order.preview_data_url}
            alt="Wall shadow preview"
            className="w-full rounded-2xl border border-white/[0.1] object-cover"
          />
        )}

        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">Status</p>
          <select
            value={order.status}
            onChange={(e) => onStatus(e.target.value as Status)}
            className="w-full rounded-xl border border-white/[0.12] bg-[#121216] px-3 py-2 text-[12.5px] capitalize text-white focus:border-white/30 focus:outline-none"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/45">Recipe</p>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[11.5px]">
            {[
              ['Shape', String(recipe.shape ?? '—')],
              ['Inner', `${recipe.iw ?? '?'} × ${recipe.ih ?? '?'} mm`],
              ['Panel h', `${recipe.ph ?? '?'} mm`],
              ['LED h', `${recipe.led ?? '?'} mm`],
              ['Floor', `${recipe.floor ?? '?'} mm`],
              ['Thickness', `${recipe.pt ?? '?'} mm`],
              ['Resolution', `${recipe.pitch ?? recipe.res ?? '?'} mm`],
              ['Material', bom.material ?? '—'],
              ['Box outer', bom.box_outer_size ?? '—'],
              ['Shadow', bom.shadow_size ?? '—'],
              ['Weight', bom.weight_g ? `${bom.weight_g} g` : '—'],
              ['Panels', bom.panels_count ?? '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2">
                <dt className="text-white/40">{k}</dt>
                <dd className="truncate text-white/85">{v}</dd>
              </div>
            ))}
          </dl>
          {order.customer_address && (
            <p className="mt-2.5 border-t border-white/[0.06] pt-2 text-[11.5px] leading-snug text-white/55">
              <span className="text-white/40">Address:</span> {order.customer_address}
            </p>
          )}
          {order.customer_notes && (
            <p className="mt-1.5 text-[11.5px] leading-snug text-white/55">
              <span className="text-white/40">Notes:</span> {order.customer_notes}
            </p>
          )}
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/45">Production</p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void rebuildZip()}
              className="w-full rounded-2xl bg-white px-4 py-3 text-[13px] font-semibold text-black shadow-[0_10px_40px_rgba(255,255,255,0.16)] transition hover:bg-white/90 disabled:cursor-wait disabled:opacity-60"
            >
              {phase === 'booting'
                ? 'Booting the studio engine…'
                : phase === 'building'
                  ? 'Rebuilding parts from recipe…'
                  : 'Load in Studio / Rebuild Production ZIP'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => downloadSvg(order.design_svg, `${order.order_id}-design.svg`)}
                className="rounded-2xl border border-white/[0.14] bg-white/[0.05] px-4 py-2.5 text-[12px] font-medium text-white/75 transition hover:bg-white/[0.1]"
              >
                Design SVG
              </button>
              <button
                type="button"
                onClick={() => downloadSvg(order.plate_svg ?? '', `${order.order_id}-plate.svg`)}
                className="rounded-2xl border border-white/[0.14] bg-white/[0.05] px-4 py-2.5 text-[12px] font-medium text-white/75 transition hover:bg-white/[0.1] disabled:opacity-40"
                disabled={!order.plate_svg}
                title={order.plate_svg ? 'Floor inlay SVG' : 'No floor inlay on this order'}
              >
                Plate SVG
              </button>
            </div>
            <a
              href={waReplyLink(order)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-emerald-300/25 bg-emerald-400/[0.08] px-4 py-2.5 text-center text-[12px] font-medium text-emerald-200/90 transition hover:bg-emerald-400/[0.14]"
            >
              Reply to {order.customer_name.split(' ')[0]} on WhatsApp
            </a>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-white/35">
            The ZIP holds every part as STL, order-details.txt and the design — rebuilt by the stock engine from the
            stored recipe, exactly as ordered.
          </p>
        </div>
      </aside>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Mailbox — Titan Mail inbox (IMAP sync) + reply via the studio SMTP address
   ═══════════════════════════════════════════════════════════════════════════ */

const nameOf = (s: string): string => {
  const m = s.match(/^(.*?)\s*</);
  return (m ? m[1] : s).replace(/"/g, '').trim() || s;
};
const addrOf = (s: string): string => {
  const m = s.match(/<([^>]+)>/);
  return (m ? m[1] : s).trim();
};
const shortTime = (iso: string): string =>
  new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function MailboxPane({ notify }: { notify: (message: string) => void }) {
  const [list, setList] = useState<MailListItem[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [selected, setSelected] = useState<MailMessage | null>(null);
  const [loadingBody, setLoadingBody] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyTo, setReplyTo] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      setList(await adminFetchEmails());
      setListError(null);
    } catch (error) {
      setListError(error instanceof Error ? error.message : 'Could not load the mailbox');
      setList([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const sync = useCallback(async () => {
    setSyncing(true);
    try {
      const result = await adminSyncEmails(30);
      setLastSync(new Date().toLocaleTimeString());
      notify(`${result.synced} message${result.synced === 1 ? '' : 's'} synced from Titan`);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'IMAP sync failed');
    } finally {
      setSyncing(false);
    }
  }, [load, notify]);

  const open = useCallback(
    async (item: MailListItem) => {
      setLoadingBody(true);
      setReplyOpen(false);
      try {
        const full = await adminFetchEmailBody(item.message_id);
        setSelected(full);
        setReplyTo(addrOf(full.sender));
        setReplySubject(full.subject.startsWith('Re:') ? full.subject : `Re: ${full.subject}`);
        setReplyBody('');
        if (!full.is_read) {
          setList((prev) => prev?.map((m) => (m.message_id === full.message_id ? { ...m, is_read: true } : m)) ?? null);
          void adminMarkEmailRead(full.message_id).catch(() => {});
        }
      } catch (error) {
        notify(error instanceof Error ? error.message : 'Could not open the message');
      } finally {
        setLoadingBody(false);
      }
    },
    [notify],
  );

  const send = useCallback(async () => {
    setSending(true);
    try {
      await adminSendEmail(replyTo, replySubject, replyBody);
      notify(`Reply sent to ${replyTo}`);
      setReplyOpen(false);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Send failed');
    } finally {
      setSending(false);
    }
  }, [load, notify, replyBody, replySubject, replyTo]);

  const readerHtml =
    selected?.body_html ||
    (selected?.body_text ? `<pre style="white-space:pre-wrap;font:13px ui-monospace,monospace;padding:16px;">${selected.body_text.replace(/</g, '&lt;')}</pre>` : '');

  return (
    <div className="mt-1">
      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void sync()}
          disabled={syncing}
          className="rounded-2xl bg-white px-4 py-2.5 text-[12.5px] font-semibold text-black shadow-[0_10px_40px_rgba(255,255,255,0.16)] transition hover:bg-white/90 disabled:cursor-wait disabled:opacity-60"
        >
          {syncing ? 'Syncing via IMAP…' : 'Sync Inbox'}
        </button>
        <span className="font-mono text-[11px] text-white/40">
          {list ? `${list.filter((m) => !m.is_read).length} unread · ${list.length} total` : '—'}
          {lastSync ? ` · last sync ${lastSync}` : ''}
        </span>
      </div>

      {listError && (
        <p className="mb-3 rounded-2xl bg-red-500/10 px-4 py-3 text-[13px] text-red-300">{listError}</p>
      )}

      {/* Split pane */}
      <div className={`${GLASS} flex h-[68vh] gap-3 overflow-hidden`}>
        {/* Left: message list */}
        <div className="w-[320px] shrink-0 overflow-y-auto border-r border-white/[0.06] p-2">
          {list === null ? (
            <p className="p-4 text-[13px] text-white/40">Loading mailbox…</p>
          ) : list.length === 0 ? (
            <p className="p-4 text-[13px] text-white/40">No messages yet.</p>
          ) : (
            list.map((m) => (
              <button
                key={m.message_id}
                type="button"
                onClick={() => void open(m)}
                className={`mb-1 flex w-full flex-col gap-0.5 rounded-xl border px-3 py-2.5 text-left transition ${
                  selected?.message_id === m.message_id
                    ? 'border-white/40 bg-white/[0.1]'
                    : 'border-transparent hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      m.is_read ? 'bg-white/15' : 'bg-[#FF2D55] shadow-[0_0_8px_rgba(255,45,85,0.7)]'
                    }`}
                  />
                  <span className={`truncate text-[12.5px] ${m.is_read ? 'text-white/65' : 'font-semibold text-white'}`}>
                    {nameOf(m.sender) || m.sender}
                  </span>
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-white/35">
                    {shortTime(m.received_at)}
                  </span>
                </span>
                <span className={`ml-3.5 truncate text-[12px] ${m.is_read ? 'text-white/45' : 'text-white/80'}`}>
                  {m.subject}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Right: reader + reply */}
        <div className="flex min-w-0 flex-1 flex-col p-3">
          {!selected ? (
            <div className="flex flex-1 items-center justify-center text-[13px] text-white/35">
              {loadingBody ? 'Opening message…' : 'Select a message to read it here.'}
            </div>
          ) : (
            <>
              <div className="mb-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-semibold text-white">{selected.subject}</h3>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-white/45">
                    {selected.sender} → {selected.recipient} · {new Date(selected.received_at).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyOpen((v) => !v)}
                  className="shrink-0 rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 text-[12px] font-medium text-white/85 transition hover:bg-white/[0.12]"
                >
                  {replyOpen ? 'Close reply' : 'Reply'}
                </button>
              </div>

              <iframe
                title="Email body"
                sandbox=""
                srcDoc={readerHtml}
                className="min-h-0 w-full flex-1 rounded-2xl border border-white/10 bg-white"
              />

              {replyOpen && (
                <div className="mt-2.5 flex flex-col gap-2 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={replyTo}
                      onChange={(e) => setReplyTo(e.target.value)}
                      placeholder="To"
                      className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[12px] text-white placeholder-white/30 focus:border-white/30 focus:outline-none"
                    />
                    <input
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      placeholder="Subject"
                      className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[12px] text-white placeholder-white/30 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                  <textarea
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    rows={4}
                    placeholder={`Reply to ${nameOf(selected.sender)}…`}
                    className="resize-none rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[12.5px] text-white placeholder-white/30 focus:border-white/30 focus:outline-none"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] text-white/35">Sends from stanstudio@mxsourav.dev via Titan SMTP</span>
                    <button
                      type="button"
                      onClick={() => void send()}
                      disabled={sending || !replyTo.trim() || !replySubject.trim() || !replyBody.trim()}
                      className="rounded-xl bg-white px-4 py-2 text-[12px] font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {sending ? 'Sending…' : 'Send reply'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Data — the raw Supabase rows (orders + emails), click a row for its JSON
   ═══════════════════════════════════════════════════════════════════════════ */

const slimJson = (row: Record<string, unknown>): string => {
  const clone: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    clone[key] = typeof value === 'string' && value.length > 160 ? `${value.slice(0, 160)}… (${value.length} chars)` : value;
  }
  return JSON.stringify(clone, null, 2);
};

function DataPane() {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [emails, setEmails] = useState<MailListItem[] | null>(null);
  const [hub, setHub] = useState<HubRequestRow[] | null>(null);
  const [view, setView] = useState<'orders' | 'emails' | 'hub'>('orders');
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setOpenId(null);
    const [o, e, h] = await Promise.allSettled([adminFetchOrders(), adminFetchEmails(), adminFetchHubRequests()]);
    if (o.status === 'fulfilled') setOrders(o.value);
    else if (view === 'orders') setError(o.reason instanceof Error ? o.reason.message : 'Orders load failed');
    if (e.status === 'fulfilled') setEmails(e.value);
    else if (view === 'emails') setError(e.reason instanceof Error ? e.reason.message : 'Emails load failed');
    if (h.status === 'fulfilled') setHub(h.value);
    else if (view === 'hub') setError(h.reason instanceof Error ? h.reason.message : 'Hub requests load failed');
  }, [view]);

  useEffect(() => {
    void load();
  }, [load]);

  const orderRows = orders ?? [];
  const emailRows = emails ?? [];
  const hubRows = hub ?? [];
  const isOpen = (id: string) => openId === id;
  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <div className={`${GLASS} mt-5 overflow-hidden`}>
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <div className="flex gap-1">
          {([
            ['orders', 'orders', orderRows.length],
            ['emails', 'emails', emailRows.length],
            ['hub', 'hub', hubRows.length],
          ] as Array<['orders' | 'emails' | 'hub', string, number]>).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setView(key);
                setOpenId(null);
              }}
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] transition ${
                view === key ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white/80'
              }`}
            >
              {label} · {count}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-lg border border-white/[0.12] bg-white/[0.06] px-2.5 py-1 text-[11px] text-white/70 transition hover:bg-white/[0.12]"
        >
          Refresh
        </button>
      </div>

      {error && <p className="border-b border-white/[0.06] bg-red-500/10 px-5 py-3 text-[12.5px] text-red-300">{error}</p>}

      {view === 'orders' && (
        <table className="w-full text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-white/[0.06] text-[10.5px] uppercase tracking-wider text-white/35">
              <th className="px-5 py-2.5 font-medium">order_id</th>
              <th className="px-3 py-2.5 font-medium">customer</th>
              <th className="px-3 py-2.5 font-medium">phone</th>
              <th className="px-3 py-2.5 font-medium">status</th>
              <th className="px-3 py-2.5 font-medium">total_inr</th>
              <th className="px-3 py-2.5 font-medium">created_at</th>
            </tr>
          </thead>
          <tbody>
            {orderRows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-5 text-white/40">
                  Table is empty.
                </td>
              </tr>
            )}
            {orderRows.map((o) => (
              <Fragment key={o.id}>
                <tr
                  onClick={() => toggle(o.id)}
                  className="cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.04]"
                >
                  <td className="px-5 py-2.5 font-mono text-white/85">#{o.order_id}</td>
                  <td className="px-3 py-2.5 text-white/70">{o.customer_name}</td>
                  <td className="px-3 py-2.5 font-mono text-white/50">{o.customer_phone}</td>
                  <td className="px-3 py-2.5 capitalize text-white/70">{o.status}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-white/85">₹{o.total_inr}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-white/40">
                    {new Date(o.created_at).toLocaleString()}
                  </td>
                </tr>
                {isOpen(o.id) && (
                  <tr className="border-b border-white/[0.04]">
                    <td colSpan={6} className="p-0">
                      <pre className="max-h-72 overflow-auto bg-black/50 p-4 font-mono text-[11px] leading-relaxed text-zinc-300">
                        {slimJson(o as unknown as Record<string, unknown>)}
                      </pre>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}

      {view === 'emails' && (
        <table className="w-full text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-white/[0.06] text-[10.5px] uppercase tracking-wider text-white/35">
              <th className="px-5 py-2.5 font-medium">sender</th>
              <th className="px-3 py-2.5 font-medium">subject</th>
              <th className="px-3 py-2.5 font-medium">recipient</th>
              <th className="px-3 py-2.5 font-medium">is_read</th>
              <th className="px-3 py-2.5 font-medium">received_at</th>
            </tr>
          </thead>
          <tbody>
            {emailRows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-5 text-white/40">
                  Table is empty — sync the Mailbox first.
                </td>
              </tr>
            )}
            {emailRows.map((m) => (
              <Fragment key={m.message_id}>
                <tr
                  onClick={() => toggle(m.message_id)}
                  className="cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.04]"
                >
                  <td className="max-w-[220px] truncate px-5 py-2.5 text-white/70">{m.sender}</td>
                  <td className="max-w-[260px] truncate px-3 py-2.5 text-white/85">{m.subject}</td>
                  <td className="max-w-[200px] truncate px-3 py-2.5 font-mono text-[11px] text-white/45">{m.recipient}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-white/55">{String(m.is_read)}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-white/40">
                    {new Date(m.received_at).toLocaleString()}
                  </td>
                </tr>
                {isOpen(m.message_id) && (
                  <tr className="border-b border-white/[0.04]">
                    <td colSpan={5} className="p-0">
                      <pre className="max-h-72 overflow-auto bg-black/50 p-4 font-mono text-[11px] leading-relaxed text-zinc-300">
                        {slimJson(m as unknown as Record<string, unknown>)}
                      </pre>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}

      {view === 'hub' && (
        <table className="w-full text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-white/[0.06] text-[10.5px] uppercase tracking-wider text-white/35">
              <th className="px-5 py-2.5 font-medium">ticket_id</th>
              <th className="px-3 py-2.5 font-medium">kind</th>
              <th className="px-3 py-2.5 font-medium">item</th>
              <th className="px-3 py-2.5 font-medium">file</th>
              <th className="px-3 py-2.5 font-medium">created_at</th>
            </tr>
          </thead>
          <tbody>
            {hubRows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-5 text-white/40">
                  Table is empty — run supabase/schema.sql for hub_requests.
                </td>
              </tr>
            )}
            {hubRows.map((r) => (
              <Fragment key={r.id}>
                <tr
                  onClick={() => toggle(r.ticket_id)}
                  className="cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.04]"
                >
                  <td className="px-5 py-2.5 font-mono text-white/85">#{r.ticket_id}</td>
                  <td className="px-3 py-2.5 capitalize text-white/70">{r.kind}</td>
                  <td className="max-w-[240px] truncate px-3 py-2.5 text-white/70">{r.item_name}</td>
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    {r.storage_path ? (
                      <button
                        type="button"
                        onClick={() => {
                          void adminStlFileUrl(r.ticket_id).then((url) => window.open(url, '_blank', 'noopener'));
                        }}
                        className="rounded-lg border border-white/[0.12] bg-white/[0.06] px-2 py-1 font-mono text-[10.5px] text-white/80 transition hover:bg-white/[0.12]"
                      >
                        Download STL
                      </button>
                    ) : (
                      <span className="font-mono text-[10.5px] text-white/30">{r.file_name ?? '—'}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-white/40">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                </tr>
                {isOpen(r.ticket_id) && (
                  <tr className="border-b border-white/[0.04]">
                    <td colSpan={5} className="p-0">
                      <pre className="max-h-72 overflow-auto bg-black/50 p-4 font-mono text-[11px] leading-relaxed text-zinc-300">
                        {slimJson(r as unknown as Record<string, unknown>)}
                      </pre>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Analytics & SEO — Vercel Web Analytics quick links + live GSC API data
   ─────────────────────────────────────────────────────────────────────────── */

const EXTERNAL_DASHBOARDS = [
  {
    label: 'Vercel Analytics · STΔN studio.',
    sub: 'studio.mxsourav.dev — live visitors & countries',
    href: 'https://vercel.com/dashboard',
    tag: 'VERCEL',
  },
  {
    label: 'Vercel Analytics · Portfolio',
    sub: 'mxsourav.dev — traffic & referrers',
    href: 'https://vercel.com/dashboard',
    tag: 'VERCEL',
  },
  {
    label: 'Google Search Console',
    sub: 'sc-domain:mxsourav.dev — indexing & queries',
    href: 'https://search.google.com/search-console?resource_id=sc-domain%3Amxsourav.dev',
    tag: 'GOOGLE',
  },
  {
    label: 'Bing Webmaster Tools',
    sub: 'Bing, DuckDuckGo & ChatGPT Search index',
    href: 'https://www.bing.com/webmasters',
    tag: 'BING',
  },
];

const SITEMAP_TARGETS = [
  'https://studio.mxsourav.dev/sitemap.xml',
  'https://mxsourav.dev/sitemap.xml',
];

function AnalyticsSeoPane({
  configured,
  notify,
}: {
  configured: boolean;
  notify: (msg: string) => void;
}) {
  const [days, setDays] = useState<7 | 30 | 90>(90);
  const [data, setData] = useState<SeoOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<string | null>(null);

  const load = useCallback(async (range: number) => {
    if (!configured) return;
    setLoading(true);
    setError(null);
    try {
      setData(await adminFetchSeo(range));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Search Console data');
    } finally {
      setLoading(false);
    }
  }, [configured]);

  useEffect(() => {
    if (configured) void load(days);
  }, [configured, days, load]);

  const handleSubmitSitemap = async (url: string) => {
    setSubmitting(url);
    try {
      await adminSubmitSitemap(url);
      notify(`Sitemap submitted: ${url}`);
      void load(days);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Sitemap submit failed');
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="mt-5 space-y-5">
      {/* Quick-launch analytics dashboards (Vercel + GSC + Bing) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {EXTERNAL_DASHBOARDS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${GLASS} group flex items-center justify-between gap-4 p-4 transition-[border-color,box-shadow] duration-300 hover:border-white/30`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-white/60">
                  {item.tag}
                </span>
                <span className="truncate text-[13.5px] font-semibold text-white">
                  {item.label}
                </span>
              </div>
              <p className="mt-1 truncate text-[12px] text-white/45">{item.sub}</p>
            </div>
            <span className="shrink-0 font-mono text-[13px] text-white/40 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white">
              →
            </span>
          </a>
        ))}
      </div>

      {/* Live Google Search Console API Section */}
      <div className={`${GLASS} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-white">Google Search Console API</h2>
            <p className="mt-0.5 font-mono text-[11px] text-white/45">
              {data?.siteUrl || 'sc-domain:mxsourav.dev'}
              {data?.startDate && data?.endDate ? ` · ${data.startDate} → ${data.endDate}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {([7, 30, 90] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDays(r)}
                className={`rounded-lg px-3 py-1 font-mono text-[11px] transition ${
                  days === r ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {r}d
              </button>
            ))}
            <button
              type="button"
              onClick={() => void load(days)}
              disabled={!configured || loading}
              className="ml-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] text-white/80 transition hover:bg-white/[0.12] disabled:opacity-40"
            >
              {loading ? 'Loading…' : 'Refresh'}
            </button>
          </div>
        </div>

        {!configured && (
          <p className="mt-4 text-[13px] text-amber-100/80">
            Configure <code className="font-mono">VITE_API_BASE</code> to load live Search Console data here.
          </p>
        )}

        {configured && error && (
          <div className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-[12.5px] text-red-200">
            {error}
          </div>
        )}

        {configured && data && !data.configured && (
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-white/[0.1] bg-white/[0.03] p-5 sm:flex-row sm:items-center">
            <div className="text-[12.5px] leading-relaxed text-white/75">
              <p className="font-semibold text-white">Connect Google Search Console</p>
              <p className="mt-1 text-white/50">
                Authorize your verified owner account (<code className="font-mono text-white/75">mxsourav56@gmail.com</code>)
                in one click to load live clicks, impressions, queries, pages, and sitemap controls here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!GOOGLE_CLIENT_ID) {
                  notify('VITE_GOOGLE_CLIENT_ID is missing in environment variables.');
                  return;
                }
                const startOAuth = () => {
                  if (!window.google?.accounts?.oauth2) {
                    notify('Google Sign-In library failed to load. Please retry.');
                    return;
                  }
                  const client = window.google.accounts.oauth2.initTokenClient({
                    client_id: GOOGLE_CLIENT_ID,
                    scope: 'https://www.googleapis.com/auth/webmasters',
                    callback: (resp) => {
                      if (resp.access_token) {
                        sessionStorage.setItem(GSC_ACCESS_TOKEN_KEY, resp.access_token);
                        notify('Google Search Console connected!');
                        void load(days);
                      } else {
                        notify(resp.error ? `Authorization failed: ${resp.error}` : 'Authorization cancelled');
                      }
                    },
                  });
                  client.requestAccessToken({ prompt: 'consent' });
                };
                if (window.google?.accounts?.oauth2) {
                  startOAuth();
                  return;
                }
                const scriptId = 'stan-google-gis';
                let script = document.getElementById(scriptId) as HTMLScriptElement | null;
                if (!script) {
                  script = document.createElement('script');
                  script.id = scriptId;
                  script.src = 'https://accounts.google.com/gsi/client';
                  script.async = true;
                  script.defer = true;
                  document.head.appendChild(script);
                }
                script.addEventListener('load', startOAuth, { once: true });
              }}
              className="shrink-0 rounded-full bg-white px-5 py-2.5 text-[12.5px] font-semibold text-black transition hover:bg-white/90"
            >
              Connect Search Console
            </button>
          </div>
        )}

        {configured && data?.configured && data.totals && (
          <div className="mt-5 space-y-6">
            {/* KPI summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Clicks', String(data.totals.clicks)],
                ['Impressions', String(data.totals.impressions)],
                ['Avg CTR', `${(data.totals.ctr * 100).toFixed(1)}%`],
                ['Avg Position', data.totals.position.toFixed(1)],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl border border-white/[0.08] bg-black/40 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-white/40">{label}</div>
                  <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">{val}</div>
                </div>
              ))}
            </div>

            {/* Queries & Pages */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-white/50">Top Queries</h3>
                {data.queries.length === 0 ? (
                  <p className="mt-3 text-[12px] text-white/40">No queries in this window yet.</p>
                ) : (
                  <div className="mt-3 space-y-1.5">
                    {data.queries.map((q) => (
                      <div key={q.key} className="flex items-center justify-between gap-3 text-[12.5px]">
                        <span className="truncate text-white/85">{q.key}</span>
                        <span className="shrink-0 font-mono text-[11px] text-white/50 tabular-nums">
                          {q.clicks}c · {q.impressions}i
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-white/50">Top Pages</h3>
                {data.pages.length === 0 ? (
                  <p className="mt-3 text-[12px] text-white/40">No page impressions in this window yet.</p>
                ) : (
                  <div className="mt-3 space-y-1.5">
                    {data.pages.map((p) => (
                      <div key={p.key} className="flex items-center justify-between gap-3 text-[12.5px]">
                        <span className="truncate font-mono text-[11.5px] text-white/80">
                          {p.key.replace(/^https?:\/\//, '')}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-white/50 tabular-nums">
                          {p.clicks}c · {p.impressions}i
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Countries & Sitemaps */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-white/50">Countries</h3>
                {data.countries.length === 0 ? (
                  <p className="mt-3 text-[12px] text-white/40">No country data yet.</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.countries.map((c) => (
                      <span
                        key={c.key}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/75"
                      >
                        {c.key.toUpperCase()} · {c.clicks}c / {c.impressions}i
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-white/50">Sitemaps</h3>
                <div className="mt-3 space-y-2">
                  {SITEMAP_TARGETS.map((url) => {
                    const status = data.sitemaps.find((s) => s.path === url);
                    return (
                      <div key={url} className="flex items-center justify-between gap-2 text-[11.5px]">
                        <div className="min-w-0">
                          <div className="truncate font-mono text-white/80">{url.replace('https://', '')}</div>
                          {status && (
                            <div className="font-mono text-[10px] text-white/40">
                              {status.errors > 0 ? `${status.errors} errors` : 'OK'}
                              {status.warnings > 0 ? ` · ${status.warnings} warnings` : ''}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSubmitSitemap(url)}
                          disabled={submitting === url}
                          className="shrink-0 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] text-white/80 transition hover:bg-white/[0.12] disabled:opacity-40"
                        >
                          {submitting === url ? 'Sending…' : 'Resubmit'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

       
