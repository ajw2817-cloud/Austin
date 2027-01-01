import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, Inbox, LogOut, RefreshCw, Search, Target, TrendingUp } from 'lucide-react';
import { packageName } from '@/data/catalog';
import { supabase } from '@/lib/supabase';
import { bookingPrice, fetchBookings, fetchSettings, STATUS_META, type BookingRequest, type BookingStatus } from '@/lib/owner';
import { scheduleLabel } from '@/lib/ownerSchedule';
import { money } from '@/lib/pricing';
import { Link } from '@/lib/router';
import RequestDrawer from '@/components/owner/RequestDrawer';
import SettingsPanel from '@/components/owner/SettingsPanel';
import SiteLookPanel from '@/components/owner/SiteLookPanel';
import RecentUpdates from '@/components/owner/RecentUpdates';
import ScheduleOverview from '@/components/owner/ScheduleOverview';

import OwnerWorkspaceNav from '@/components/owner/OwnerWorkspaceNav';
import OwnerRegister from '@/components/owner/OwnerRegister';
import { useLanguage } from '@/lib/language';

const YEAR_GOAL = 100000;
const ACTIVE: BookingStatus[] = ['requested', 'quoted', 'approved', 'scheduled'];
const FILTERS = [
  { id: 'active', label: 'Active' },
  { id: 'requested', label: 'New' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'approved', label: 'Approved' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'all', label: 'All' },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];

const doneDate = (b: BookingRequest) => new Date(b.scheduled_at ?? b.updated_at);

export default function Dashboard({ userId, email }: { userId: string; email: string }) {
  const { language } = useLanguage();
  const es = language === 'es';
  const live = useRef(true);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const editing = useRef(false);
  const known = useRef<Set<string> | null>(null);
  const [notice, setNotice] = useState('');
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterId>('active');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);
  const [reviewUrl, setReviewUrl] = useState('');
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now);

  editing.current = !!openId || settingsOpen || lookOpen;
  const load = useCallback(async () => {
    if (!live.current || inFlight.current || editing.current) return;
    if (!navigator.onLine) { setOffline(true); return; }
    inFlight.current = true;
    const started = generation.current;
    setLoading(true);
    try {
      const result = await fetchBookings();
      if (!live.current || started !== generation.current || editing.current) return;
      if ('error' in result) return setError(result.error);
      setError('');
      const ids = new Set(result.data.filter(b => b.status === 'requested').map(b => b.id));
      const added = known.current ? [...ids].filter(id => !known.current!.has(id)).length : 0;
      known.current = ids;
      if (added) setNotice(`${added} new web requests need a reply. / ${added} nuevas solicitudes web necesitan respuesta.`);
      setOffline(false);
      setBookings(result.data);
      setLoadedAt(Date.now());
      setNow(Date.now());
    } catch {
      if (live.current && started === generation.current) setError('We could not load requests. Please refresh.');
    } finally {
      inFlight.current = false;
      if (live.current && started === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    live.current = true;
    load();
    const settingsGeneration = generation.current;
    fetchSettings().then(value => { if (live.current && settingsGeneration === generation.current) setReviewUrl(value); });
    const check = () => { if (document.visibilityState === 'visible') { setOffline(!navigator.onLine); load(); } };
    const timer = window.setInterval(check, 90000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
    const onOffline = () => setOffline(true);
    window.addEventListener('offline', onOffline);
    return () => {
      live.current = false;
      generation.current++;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('online', check);
      window.removeEventListener('offline', onOffline);
    };
  }, [load, userId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const completed = bookings.filter((b) => b.status === 'completed');
    const year = completed.filter((b) => doneDate(b).getFullYear() === now.getFullYear());
    const month = year.filter((b) => doneDate(b).getMonth() === now.getMonth());
    const weekAhead = now.getTime() + 7 * 864e5;
    return {
      fresh: bookings.filter((b) => b.status === 'requested').length,
      upcoming: bookings.filter((b) => b.status === 'scheduled' && b.scheduled_at && +new Date(b.scheduled_at) >= +now && +new Date(b.scheduled_at) <= weekAhead).length,
      pipeline: bookings.filter((b) => ['quoted', 'approved', 'scheduled'].includes(b.status)).reduce((s, b) => s + bookingPrice(b), 0),
      month: month.reduce((s, b) => s + bookingPrice(b), 0),
      year: year.reduce((s, b) => s + bookingPrice(b), 0),
      reviewsPending: completed.filter((b) => !b.review_requested_at).length,
    };
  }, [bookings, now]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings
      .filter((b) => (filter === 'all' ? true : filter === 'active' ? ACTIVE.includes(b.status) : b.status === filter))
      .filter((b) => !q || `${b.reference} ${b.customer_name} ${b.phone} ${b.vehicle_make} ${b.vehicle_model} ${b.city}`.toLowerCase().includes(q));
  }, [bookings, filter, query]);

  const pending = bookings.filter(b => b.status === 'requested').sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const open = bookings.find((b) => b.id === openId);
  const onSaved = (u: BookingRequest) => setBookings((list) => list.map((b) => (b.id === u.id ? u : b)));
  const yearPct = Math.min(100, (stats.year / YEAR_GOAL) * 100);
  const closeDrawer = useCallback(() => setOpenId(null), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const closeLook = useCallback(() => setLookOpen(false), []);

  const cards = [
    { icon: Inbox, label: 'New requests', value: String(stats.fresh), hint: 'Waiting for a reply' },
    { icon: CalendarClock, label: 'Next 7 days', value: String(stats.upcoming), hint: 'Scheduled appointments' },
    { icon: TrendingUp, label: 'In the pipeline', value: money(stats.pipeline), hint: 'Quoted through scheduled' },
    { icon: Target, label: 'This month', value: money(stats.month), hint: 'Completed service value, not verified payments' },
  ];

  return (
    <div className="owner-workspace min-h-screen bg-[radial-gradient(ellipse_at_top,rgba(36,70,54,0.32),transparent_65%)] [&_.surface]:border-champagne-200/25 [&_.surface]:bg-[linear-gradient(145deg,rgba(19,40,31,0.96),rgba(12,20,16,0.98))] [&_.surface]:shadow-[inset_0_1px_0_rgba(244,232,209,0.10),0_16px_40px_-28px_rgba(0,0,0,0.7)]">
      <header className="sticky top-0 z-30 border-b border-champagne-300/15 bg-ink/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/" className="min-w-0"><img src="/logo.png" alt="TWOFOLD home" className="h-auto max-h-9 w-auto max-w-full" /></Link>
            <span className="hidden font-label text-[13px] uppercase tracking-[0.24em] text-champagne-300 sm:block">Headquarters</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[14px] text-mist md:block">{email}</span>
            <button type="button" onClick={load} disabled={loading || !!openId || settingsOpen || lookOpen} aria-label={loading ? 'Refreshing records' : 'Refresh records'} aria-busy={loading} className="owner-refresh flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost !min-h-[40px] !px-4"><LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span></button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1320px] flex-col px-5 py-10 sm:px-8 lg:block">
        <section className="order-[-2] mb-8 border-b border-champagne-300/20 pb-8 lg:order-none">
          <p className="eyebrow">Austin & Jayden · Owner Headquarters</p>
          <img src="/scenes/club-garage-black.webp" alt="" className="mb-4 h-16 w-24 rounded-lg border border-champagne-300/25 object-cover object-center" />
          <h1 className="mt-3 font-display text-[32px] leading-[1.2] text-ivory sm:text-[44px]">One standard. A clearer day.</h1>
          <p className="mt-4 max-w-2xl text-mist">Review requests, prepare for upcoming visits, and open the exact customer and vehicle record from one place.</p>
          <div className="mt-6"><OwnerWorkspaceNav onSettings={() => setSettingsOpen(true)} onStudio={() => setLookOpen(true)} /></div>
        </section>
        <p role="status" className="mb-4 text-[13px] text-mist">{loading ? 'Refreshing records; summary counts are unavailable until loading finishes.' : error ? 'Records could not refresh; any retained rows are last loaded, not confirmed current.' : loadedAt !== null ? `${bookings.length} records loaded, latest up to 500 only. Summaries reflect loaded records, not all appointments.` : 'Records have not loaded yet.'}</p>
        {!loading && !error && (stats.fresh > 0 || stats.reviewsPending > 0) && (
          <section aria-labelledby="hq-attention" className="owner-ivory owner-attention order-[-1] mb-8 rounded-[20px] p-5 sm:p-6 lg:order-none">
            <h2 id="hq-attention" className="font-label text-[18px] text-champagne-100">Needs attention</h2>
            <p className="mt-2 text-[14px] text-mist">Your next actions, without searching through every record.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {stats.fresh > 0 && <a href="#hq-records" onClick={() => { setQuery(''); setFilter('requested'); }} className="btn-ghost">Review {stats.fresh} new {stats.fresh === 1 ? 'request' : 'requests'}</a>}
              {stats.reviewsPending > 0 && <a href="#hq-records" onClick={() => { setQuery(''); setFilter('completed'); }} className="btn-ghost">Check {stats.reviewsPending} unrecorded {stats.reviewsPending === 1 ? 'follow-up' : 'follow-ups'}</a>}
            </div>
          </section>
        )}
        <section className="surface order-[-1] mb-8 p-5 sm:p-6" aria-labelledby="needs-reply">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="needs-reply" className="font-display text-2xl text-ivory">{es ? 'Necesita respuesta' : 'Needs reply'}</h2><button type="button" onClick={load} disabled={loading || !!openId} className="btn-ghost">{es ? 'Actualizar' : 'Refresh'}</button></div>
          <p className="mt-3 text-sm text-mist">{loadedAt ? `${es ? 'Última comprobación correcta' : 'Last successful check'}: ${new Date(loadedAt).toLocaleTimeString(es ? 'es-US' : 'en-US')}` : (es ? 'Todavía sin comprobación correcta.' : 'No successful check yet.')}</p>
          <p role="status" className="mt-2 text-sm text-ivory">{offline ? (es ? 'Sin conexión · registros anteriores, no actuales.' : 'Offline · retained records are not current.') : error || (loadedAt && now - loadedAt > 180000 ? (es ? 'Registros desactualizados · actualice.' : 'Records are stale · refresh to check.') : notice)}</p>
          <p className="mt-2 text-sm text-mist">{es ? 'Solo solicitudes web. Las comprobaciones se pausan mientras edita.' : 'Web requests only. Checks pause while an editor is open.'}</p>
          <ul className="mt-4 space-y-4">{pending.map(b => <li key={b.id} className="border-t border-champagne-300/20 pt-4"><p className="break-words text-ivory">{b.reference} · {b.vehicle_year} {b.vehicle_make} {b.vehicle_model}</p><p className="mt-1 text-sm text-mist">{new Date(b.created_at).toLocaleString(es ? 'es-US' : 'en-US')}</p><button type="button" className="btn-ghost mt-3" onClick={() => { setNotice(''); setOpenId(b.id); }}>{es ? 'Abrir solicitud' : 'Open request'}</button></li>)}</ul>
          {!pending.length && !loading && !error && !offline && <p className="mt-4 text-mist">{es ? 'No hay solicitudes pendientes en los registros cargados.' : 'No pending requests in the loaded records.'}</p>}
        </section>
        <div id="hq-overview" className="grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((s, i) => (
            <div key={s.label} className="surface anim-fade-up p-6" style={{ animationDelay: `${i * 70}ms` }}>
              <div className="flex items-center justify-between">
                <p className="font-label text-[14px] text-mist">{s.label}</p>
                <s.icon className="h-5 w-5 text-champagne-300" />
              </div>
              <p className="mt-3 font-display text-[34px] leading-none text-ivory">{loading || error || loadedAt === null ? '—' : s.value}</p>
              <p className="mt-2 text-[13px] text-mist/80">{s.hint}</p>
            </div>
          ))}
        </div>

        <div className="contents lg:mt-4 lg:grid lg:gap-4 lg:grid-cols-[1fr_380px]">
          <div className="surface mt-4 p-6 lg:mt-0">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-label text-[14px] text-mist">{new Date().getFullYear()} completed service value</p>
                <p className="mt-2 font-display text-[30px] text-ivory">{loading || error || loadedAt === null ? '—' : money(stats.year)} <span className="text-[18px] text-mist">of {money(YEAR_GOAL)} goal</span></p>
              </div>
              <p className="font-label text-[15px] text-champagne-200">{loading || error || loadedAt === null ? '—' : `${yearPct.toFixed(1)}%`}</p>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-champagne-300/10">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-champagne-400 to-champagne-200 transition-all duration-1000" style={{ width: `${loading || error || loadedAt === null ? 0 : yearPct}%` }} />
            </div>
            {!loading && !error && loadedAt !== null && stats.reviewsPending > 0 && (
              <a href="#hq-records" onClick={() => { setQuery(''); setFilter('completed'); }} className="mt-5 block text-left text-[14px] text-champagne-200 hover:underline">
                {stats.reviewsPending} completed {stats.reviewsPending === 1 ? 'visit has' : 'visits have'} no recorded follow-up. Check message history before sending.
              </a>
            )}
          </div>
          <ScheduleOverview bookings={bookings} now={now} loading={loading} error={error} loadedAt={loadedAt} onOpen={setOpenId} onRecords={() => { setQuery(''); setFilter('scheduled'); }} />
        </div>

        <RecentUpdates bookings={bookings} loading={loading} error={error} onOpen={setOpenId} />

        <h2 id="hq-records" className="mt-10 scroll-mt-24 font-display text-[28px] text-ivory">Customers & booking requests</h2>
        <p className="mt-2 text-mist">Search your existing booking records, then select a visit to review its details.</p>
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter requests" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)} className={`chip min-h-11 shrink-0 ${filter === f.id ? '!border-champagne-300/60 !bg-champagne-300/10 !text-champagne-100' : ''}`}>
                {f.label}
                {f.id === 'requested' && !loading && !error && loadedAt !== null && stats.fresh > 0 && <span className="ml-1 rounded-full bg-warning-500 px-1.5 text-[11px] text-ink">{stats.fresh}</span>}
              </button>
            ))}
          </div>
          <label className="relative block lg:w-80">
            <span className="mb-2 block text-sm text-ivory">Search requests</span>
            <Search className="pointer-events-none absolute left-4 bottom-4 h-4 w-4 -translate-y-1/2 text-champagne-300" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, phone, reference" className="field !rounded-full !pl-11" />
          </label>
        </div>

        {error && <p role="alert" className="mt-6 rounded-xl border border-danger-500/40 bg-danger-500/10 p-4 text-danger-300">{error}</p>}

        <div className="surface mt-6 overflow-hidden">
          {loadedAt === null && error ? (
            <p className="p-10 text-center text-mist">Requests are unavailable. Refresh to try again.</p>
          ) : loading && bookings.length === 0 ? (
            <p className="p-10 text-center text-mist">Loading requests...</p>
          ) : shown.length === 0 ? (
            <p className="p-10 text-center text-mist">{loading || error ? 'No matching rows in the last loaded records. Current counts are unavailable.' : bookings.length === 0 ? 'No booking requests in these loaded records.' : 'Nothing matches this loaded view.'}</p>
          ) : (
            <ul className="space-y-4 p-3">
              {shown.map((b) => (
                <li key={b.id} className="rounded-xl border border-champagne-300/20">
                  <button type="button" onClick={() => setOpenId(b.id)} className="grid w-full min-w-0 gap-2 p-5 text-left transition-colors hover:bg-champagne-300/5 [&>span]:min-w-0 [&>span]:break-words md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,1fr)_110px_130px] md:items-center md:gap-4">
                    <span>
                      <span className="block font-label text-[16px] text-ivory">{b.customer_name}</span>
                      <span className="block text-[13px] text-mist">{b.reference} &middot; {new Date(b.created_at).toLocaleDateString()}</span>
                    </span>
                    <span>
                      <span className="block text-[15px] text-ivory">{packageName(b.package_id)}</span>
                      <span className="block text-[13px] text-mist">{b.vehicle_year} {b.vehicle_make} {b.vehicle_model}</span>
                      {b.concerns && <span className="owner-care-note mt-2 block text-sm text-ivory">{b.concerns}</span>}
                      <span className="mt-1 block text-[13px] text-champagne-100">Contact preference: {b.contact_preference || 'Not recorded'}</span>
                      {b.access_notes && <span className="mt-1 block text-[13px] text-mist">Access: {b.access_notes}</span>}
                    </span>
                    <span className="text-[14px] text-mist">
                      {b.status === 'scheduled' || b.scheduled_at ? scheduleLabel(b.scheduled_at, now) : `Wants ${new Date(`${b.preferred_date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${b.preferred_window}`}
                      <span className="block">{b.city}</span>
                    </span>
                    <span className="font-display text-[20px] text-ivory">{money(bookingPrice(b))}</span>
                    <span className={`w-fit rounded-full border px-3 py-0.5 font-label text-[13px] ${STATUS_META[b.status].tone}`}>{STATUS_META[b.status].label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <OwnerRegister />
      </main>

      {open && <RequestDrawer key={open.id} booking={open} reviewUrl={reviewUrl} onClose={closeDrawer} onSaved={onSaved} onOpenSettings={() => { setOpenId(null); setSettingsOpen(true); }} />}
      {settingsOpen && <SettingsPanel userId={userId} reviewUrl={reviewUrl} onReviewUrl={setReviewUrl} onClose={closeSettings} />}
      {lookOpen && <SiteLookPanel onClose={closeLook} />}
    </div>
  );
}
