import { useEffect, useState } from 'react';
import { ArrowRight, CalendarPlus, History, Loader2, LogOut } from 'lucide-react';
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

  return (
    <>
      <PageHero eyebrow="Your account" title={<>Welcome back{first ? <>, <span className="gilded italic">{first}</span></> : null}</>} intro={`Signed in as ${user.email ?? 'your account'}.`}>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/book" className="btn-primary"><CalendarPlus className="h-4 w-4" /> Book a detail</Link>
          <button type="button" onClick={async () => setSignOutError(await signOutCustomer())} className="btn-ghost"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </PageHero>
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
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
          <SavedDetails userId={user.id} profile={profile} fallbackEmail={user.email ?? ''} onSaved={setProfile} />
          {requests === undefined ? (
            <div className="surface grid place-items-center p-10"><Loader2 className="h-5 w-5 animate-spin text-champagne-300" aria-label="Loading bookings" /></div>
          ) : (
            <BookingHistory requests={requests} onBookAgain={bookAgain} />
          )}
        </div>
      </section>
    </>
  );
}
