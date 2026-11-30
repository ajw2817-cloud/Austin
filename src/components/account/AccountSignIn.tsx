import { useState, type FormEvent } from 'react';
import { Loader2, UserRound } from 'lucide-react';
import { signInCustomer, signUpCustomer } from '@/lib/customer';

export default function AccountSignIn({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    setBusy(true);
    const err = mode === 'signin' ? await signInCustomer(email, password) : await signUpCustomer(email, password);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <form onSubmit={submit} noValidate className={`surface surface-solid ${compact ? 'p-6' : 'p-8'}`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
        <UserRound className="h-5 w-5 text-champagne-200" />
      </span>
      <h2 className="mt-6 text-[28px] font-medium text-ivory">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
      <p className="mt-2 text-[15px] text-mist">
        {mode === 'signin'
          ? 'Sign in to use your saved vehicle and address, pick up an unfinished booking or book a past detail again.'
          : 'Save your vehicle, address and contact details once. Booking next time takes a minute.'}
      </p>
      <label htmlFor="ae" className="field-label mt-6">Email</label>
      <input id="ae" type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="ap" className="field-label mt-4">Password</label>
      <input id="ap" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
      {mode === 'signup' && <p className="mt-2 text-[14px] text-mist/80">At least 8 characters.</p>}
      {error && <p role="alert" className="mt-4 text-[14px] text-danger-300">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary mt-6 w-full justify-center">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} {mode === 'signin' ? 'Sign in' : 'Create account'}
      </button>
      <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }} className="mt-5 w-full text-center text-[14px] text-champagne-200 hover:underline">
        {mode === 'signin' ? 'New here? Create an account' : 'Already have an account? Sign in'}
      </button>
    </form>
  );
}
