import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ownerSetupOpen } from '@/lib/owner';
import { Link } from '@/lib/router';

export default function OwnerLogin() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [setupOpen, setSetupOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    ownerSetupOpen().then((open) => {
      setSetupOpen(open);
      if (open) setMode('signup');
    });
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    setBusy(true);
    const creds = { email: email.trim().toLowerCase(), password };
    const { error: err } = mode === 'signin' ? await supabase.auth.signInWithPassword(creds) : await supabase.auth.signUp(creds);
    setBusy(false);
    if (err) {
      console.error('owner auth failed', err);
      setError(mode === 'signin' ? 'That email and password did not match.' : 'We could not create that account. Try signing in instead.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="anim-fade-up w-full max-w-md">
        <Link to="/" className="mx-auto block w-fit"><img src="/logo.png" alt="TWOFOLD home" className="h-14 w-auto" /></Link>
        <form onSubmit={submit} className="surface surface-solid mt-10 p-8" noValidate>
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
            <KeyRound className="h-5 w-5 text-champagne-200" />
          </span>
          <h1 className="mt-6 text-[30px] font-medium text-ivory">{mode === 'signin' ? 'Owner sign in' : 'Create owner account'}</h1>
          <p className="mt-2 text-[15px] text-mist">
            {mode === 'signup' && setupOpen
              ? 'No owner exists yet. The first account created here becomes the owner and can invite a partner.'
              : mode === 'signup'
                ? 'Use the email your partner invited.'
                : 'For TWOFOLD owners only.'}
          </p>
          <label htmlFor="oe" className="field-label mt-6">Email</label>
          <input id="oe" type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="op" className="field-label mt-4">Password</label>
          <input id="op" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" className="mt-4 text-[14px] text-danger-300">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary mt-6 w-full justify-center">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
          <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }} className="mt-5 w-full text-center text-[14px] text-champagne-200 hover:underline">
            {mode === 'signin' ? 'Invited partner? Create your account' : 'Already have an account? Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
