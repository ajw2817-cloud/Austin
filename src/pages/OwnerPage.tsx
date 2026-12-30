import { useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/lib/auth';
import { claimOwner } from '@/lib/owner';
import OwnerLogin from '@/components/owner/OwnerLogin';
import Dashboard from '@/components/owner/Dashboard';

type Access = 'checking' | 'owner' | 'denied' | 'error';

export default function OwnerPage() {
  const { session, loading } = useSession();
  const [permission, setPermission] = useState<{ session: typeof session; access: Access }>({ session: null, access: 'checking' });
  const access = permission.session === session ? permission.access : 'checking';

  useEffect(() => {
    let active = true;
    if (loading || !session) return;
    setPermission({ session, access: 'checking' });
    claimOwner().then((ok) => {
      if (active) setPermission({ session, access: ok === null ? 'error' : ok ? 'owner' : 'denied' });
    }).catch(() => {
      if (active) setPermission({ session, access: 'error' });
    });
    return () => { active = false; };
  }, [session, loading]);

  if (loading || (session && access === 'checking')) {
    return (
      <div className="owner-access flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-champagne-300" aria-label="Loading" />
      </div>
    );
  }

  if (!session) return <OwnerLogin />;
  if (access === 'owner') return <Dashboard key={session.user.id} userId={session.user.id} email={session.user.email ?? ''} />;

  return (
    <div className="owner-access flex min-h-screen items-center justify-center px-5">
      <div className="owner-ivory w-full max-w-md rounded-[20px] p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-warning-300" />
        <h1 className="mt-5 text-[28px] font-medium text-ivory">{access === 'error' ? 'Something went wrong' : 'Owner access only'}</h1>
        <p className="mt-3 text-mist">
          {access === 'error'
            ? 'We could not check your access. Please refresh and try again.'
            : 'This account is not an owner yet. Ask your partner to invite this email from Settings in the dashboard, then sign in again.'}
        </p>
        <button type="button" onClick={() => supabase.auth.signOut()} className="btn-ghost mt-8">Sign out</button>
      </div>
    </div>
  );
}
