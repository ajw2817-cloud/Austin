import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarPlus, Car, History, KeyRound, LayoutDashboard, Loader2, LogOut } from 'lucide-react';
import { getService } from '@/data/catalog';
import { saveDraft, saveStep } from '@/lib/booking';
import { draftFromRequest, fetchMyRequests, fetchRemoteDraft, signOutCustomer, useCustomer, useProfile, type PastRequest, type RemoteDraft } from '@/lib/customer';
import { Link, navigate } from '@/lib/router';
import PageHero from '@/components/ui/PageHero';
import AccountSignIn from '@/components/account/AccountSignIn';
import SavedDetails from '@/components/account/SavedDetails';
import BookingHistory from '@/components/account/BookingHistory';

export default function AccountPage({ search }: { search: string }) {
  const { user, loading } = useCustomer();
  if (loading) return <section className="grid min-h-[70vh] place-items-center px-5" aria-busy="true"><Loader2 className="h-6 w-6 animate-spin text-champagne-300" aria-label="Loading your account" /></section>;
  return <ScopedAccountPage key={user?.id ?? 'guest'} search={search} user={user} />;
}

function ScopedAccountPage({ search, user }: { search: string; user: ReturnType<typeof useCustomer>['user'] }) {
  const [view, setView] = useState('overview');
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const { profile, setProfile, loaded } = useProfile(user?.id);
  const [requests, setRequests] = useState<PastRequest[] | null | undefined>(undefined);
  const [remote, setRemote] = useState<RemoteDraft | null>(null);
  const toBook = new URLSearchParams(search).get('next') === 'book';

  useEffect(() => {
    if (!user) return;
    if (toBook) {
      navigate('/book');
      return;
    }
    let active = true;
    setRequests(undefined);
    fetchMyRequests(user.id).then((r) => active && setRequests(r));
    fetchRemoteDraft(user.id).then((d) => active && setRemote(d));
    return () => {
      active = false;
    };
  }, [user, toBook]);

  const bookAgain = (r: PastRequest) => {
    if (!user) return;
    saveDraft(draftFromRequest(r, profile), user.id);
    saveStep(0, user.id);
    navigate('/book?again=1');
  };

  if (user && !loaded) {
    return (
      <section className="grid min-h-[70vh] place-items-center px-5" aria-busy="true">
        <Loader2 className="h-6 w-6 animate-spin text-champagne-300" aria-label="Loading your account" />
      </section>
    );
  }

  if (!user) {
    return (
      <>
        <PageHero eyebrow="Your account" title={<>Book faster <span className="gilded italic">next time</span></>} intro="Keep your vehicle, address and bookings in one place. No account is needed to book, it just saves you typing." />
        <section className="px-5 pb-24 sm:px-8">
          <div className="mx-auto max-w-md"><AccountSignIn /></div>
        </section>
      </>
    );
  }

  const first = (profile?.full_name ?? '').trim().split(/\s+/)[0];
  const draftName = remote ? getService(remote.draft.packageId)?.name : undefined;
  const sections = [
    { id: 'overview', label: 'Account Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'My Bookings', icon: History },
    { id: 'saved', label: 'Saved Vehicle & Address', icon: Car },
    { id: 'club', label: 'Club & Garage', icon: KeyRound },
  ];
  const glass = 'rounded-2xl border border-champagne-200/25 bg-[linear-gradient(145deg,rgba(14,40,31,0.94),rgba(8,17,14,0.96))] p-6 backdrop-blur-xl sm:p-8';
  const tile = 'flex min-h-[96px] items-center justify-between gap-3 rounded-xl border border-champagne-200/25 bg-ink/40 p-4 text-left font-label text-[15px] text-ivory transition-[transform,background-color,border-color] duration-200 hover:-translate-y-1 hover:border-champagne-200/60 hover:bg-emerald-950/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-200 motion-reduce:transform-none motion-reduce:transition-none';

  return (
    <>
      <PageHero eyebrow="Your account" title={<>Welcome back{first ? <>, <span className="gilded italic">{first}</span></> : null}</>} intro={`Signed in as ${user.email ?? 'your account'}.`}>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/book" className="btn-primary"><CalendarPlus className="h-4 w-4" /> Book a detail</Link>
          <button type="button" onClick={async () => setSignOutError(await signOutCustomer())} className="btn-ghost"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </PageHero>
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto grid max-w-site items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="Member workspace" className="flex gap-2 overflow-x-auto rounded-2xl border border-champagne-200/20 bg-ink/80 p-2 backdrop-blur-xl lg:flex-col lg:p-4">
            {sections.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-current={view === id ? 'page' : undefined} aria-controls={`account-${id}`} onClick={() => setView(id)} className={`flex min-h-12 shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left font-label text-[14px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-200 motion-reduce:transition-none ${view === id ? 'border-champagne-200/40 bg-emerald-950 text-champagne-100' : 'border-transparent text-ivory hover:bg-white/5'}`}>
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />{label}
              </button>
            ))}
          </nav>
          <div className="min-w-0 space-y-6">
          {signOutError && <p role="alert" className="text-danger-300">{signOutError}</p>}
          {remote && (
            <div className="surface surface-active flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <History className="mt-1 h-5 w-5 shrink-0 text-champagne-200" />
                <div>
                  <p className="font-label text-[18px] text-ivory">Unfinished booking{draftName ? `: ${draftName}` : ''}</p>
                  <p className="text-[14px] text-mist">Saved {new Date(remote.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}. Pick up at step {remote.step + 1} of 5.</p>
                </div>
              </div>
              <Link to="/book" className="btn-primary shrink-0">Resume <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
          <div id="account-overview" hidden={view !== 'overview'}>
            <h2 className="mb-6 text-3xl text-ivory">Account Overview</h2>
            <div className="grid items-stretch gap-6 xl:grid-cols-2">
              <section className={glass} aria-labelledby="membership-status">
                <p className="font-label text-[11px] uppercase tracking-[0.2em] text-champagne-100">The Twofold Club</p>
                <h3 id="membership-status" className="mt-3 text-2xl text-ivory">Membership Status</h3>
                <p className="mt-4 font-label text-champagne-100">Current tier: not verified</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ivory/80">Your account does not currently show an owner-verified earned tier. Booking history alone does not confirm membership.</p>
                <div className="relative mt-6 overflow-hidden rounded-xl border border-champagne-200/40 bg-[linear-gradient(135deg,#303a34,#151b18_45%,#080b09)] p-5 shadow-[inset_0_1px_0_rgba(244,232,209,0.18)]">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(244,232,209,0.025)_3px)]" />
                  <img src="/logo.png" alt="TWOFOLD Precision Auto Detailing" className="relative h-12 w-auto max-w-full object-contain" />
                  <p className="relative mt-6 font-display text-xl italic text-ivory">Card design preview</p>
                  <p className="relative mt-2 text-[12px] text-champagne-100">Decorative only · not proof of membership</p>
                </div>
                <Link to="/memberships" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[14px] text-champagne-100">Explore earned tiers <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
              </section>
              <section className={glass} aria-labelledby="quick-actions">
                <h3 id="quick-actions" className="text-2xl text-ivory">Quick Actions</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ivory/80">Your next visit, saved details and private showroom.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Link to="/book" className={tile}>Book a Detail <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-champagne-100" /></Link>
                  <button type="button" onClick={() => setView('bookings')} className={tile}>My Bookings <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-champagne-100" /></button>
                  <button type="button" onClick={() => setView('saved')} className={tile}>Saved Details <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-champagne-100" /></button>
                  <Link to="/garage" className={tile}>Private Garage <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-champagne-100" /></Link>
                </div>
              </section>
            </div>
          </div>
          <div id="account-saved" hidden={view !== 'saved'}>
            <SavedDetails userId={user.id} profile={profile} fallbackEmail={user.email ?? ''} onSaved={setProfile} />
          </div>
          <div id="account-bookings" hidden={view !== 'bookings'}>
          {requests === undefined ? (
            <div className="surface grid place-items-center p-10"><Loader2 className="h-5 w-5 animate-spin text-champagne-300" aria-label="Loading bookings" /></div>
          ) : (
            <BookingHistory requests={requests} onBookAgain={bookAgain} />
          )}
          </div>
          <section id="account-club" hidden={view !== 'club'} className={glass}>
            <h2 className="text-3xl text-ivory">Club & Garage</h2>
            <p className="mt-4 leading-relaxed text-ivory/80">Emerald, Champagne and Black Label are earned recognition, separate from pay-per-visit maintenance. Eligibility and provisional benefits require owner approval. There is no subscription or automatic enrollment.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/memberships" className="btn-primary">Explore the Club <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/garage" className="btn-ghost">Private Garage preview <KeyRound className="h-4 w-4" /></Link>
            </div>
          </section>
          </div>
        </div>
      </section>
    </>
  );
}
