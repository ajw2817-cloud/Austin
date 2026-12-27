import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let changed = false;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || changed) return;
      setSession(error ? null : data.session);
      setLoading(Boolean(error));
    });
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (!active) return;
      changed = true;
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        try {
          sessionStorage.removeItem('twofold-draft:guest');
          sessionStorage.removeItem('twofold-step:guest');
        } catch { /* Private storage can be unavailable. */ }
      }
      setSession(next);
      setLoading(false);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  return { session, loading };
}
