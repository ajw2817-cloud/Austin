import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { fetchTeam, inviteOwner, removeInvite, saveReviewUrl, type Invite } from '@/lib/owner';

interface Props {
  userId: string;
  reviewUrl: string;
  onReviewUrl: (url: string) => void;
  onClose: () => void;
}

type Note = { ok: boolean; text: string } | null;

export default function SettingsPanel({ userId, reviewUrl, onReviewUrl, onClose }: Props) {
  const [url, setUrl] = useState(reviewUrl);
  const [urlMsg, setUrlMsg] = useState<Note>(null);
  const [owners, setOwners] = useState<string[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [email, setEmail] = useState('');
  const [teamMsg, setTeamMsg] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  const loadTeam = () =>
    fetchTeam().then((t) => {
      setOwners(t.owners);
      setInvites(t.invites.filter((i) => !i.claimed_at));
    });

  useEffect(() => {
    loadTeam();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const saveUrl = async (e: FormEvent) => {
    e.preventDefault();
    const clean = url.trim();
    if (clean && !/^https:\/\/\S+$/.test(clean)) return setUrlMsg({ ok: false, text: 'Paste the full link starting with https://' });
    setBusy(true);
    const err = await saveReviewUrl(clean);
    setBusy(false);
    if (err) return setUrlMsg({ ok: false, text: err });
    onReviewUrl(clean);
    setUrlMsg({ ok: true, text: 'Review link saved.' });
  };

  const invite = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setTeamMsg({ ok: false, text: 'Enter a valid email.' });
    setBusy(true);
    const err = await inviteOwner(email, userId);
    setBusy(false);
    if (err) return setTeamMsg({ ok: false, text: err });
    setTeamMsg({ ok: true, text: 'Invite saved. Ask your partner to open the owner page and create an account with that email.' });
    setEmail('');
    loadTeam();
  };

  const remove = async (address: string) => {
    const err = await removeInvite(address);
    if (err) setTeamMsg({ ok: false, text: err });
    else loadTeam();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Settings">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <div className="anim-fade-up relative h-full w-full max-w-lg overflow-y-auto border-l border-champagne-300/20 bg-onyx p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[28px] font-medium text-ivory">Settings</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/30 text-ivory">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={saveUrl} className="mt-8 rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
          <p className="eyebrow">Google reviews</p>
          <label htmlFor="ru" className="field-label mt-4">Your Google review link</label>
          <input id="ru" type="url" className="field" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://g.page/r/..." />
          <p className="mt-2 text-[14px] text-mist">
            Find it in your Google Business Profile under "Ask for reviews". Send it to every completed customer, with no rewards attached, as Google's rules require.
          </p>
          {urlMsg && <p role="status" className={`mt-3 text-[14px] ${urlMsg.ok ? 'text-success-300' : 'text-danger-300'}`}>{urlMsg.text}</p>}
          <button type="submit" disabled={busy} className="btn-primary mt-5">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save link</button>
        </form>

        <div className="mt-6 rounded-2xl border border-champagne-300/15 bg-ink/40 p-5">
          <p className="eyebrow">Owners</p>
          <ul className="mt-4 space-y-2">
            {owners.map((o) => <li key={o} className="text-[15px] text-ivory">{o}</li>)}
          </ul>
          {invites.length > 0 && (
            <>
              <p className="field-label mt-6">Pending invites</p>
              <ul className="space-y-2">
                {invites.map((i) => (
                  <li key={i.email} className="flex items-center justify-between gap-3 text-[15px] text-mist">
                    {i.email}
                    <button type="button" onClick={() => remove(i.email)} aria-label={`Remove invite for ${i.email}`} className="text-danger-300 hover:text-danger-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <form onSubmit={invite} className="mt-6">
            <label htmlFor="ie" className="field-label">Invite your partner</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input id="ie" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="partner@email.com" />
              <button type="submit" disabled={busy} className="btn-ghost shrink-0">Invite</button>
            </div>
          </form>
          {teamMsg && <p role="status" className={`mt-3 text-[14px] ${teamMsg.ok ? 'text-success-300' : 'text-danger-300'}`}>{teamMsg.text}</p>}
        </div>
      </div>
    </div>
  );
}
