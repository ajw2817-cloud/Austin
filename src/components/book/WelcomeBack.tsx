import { Translate, useLanguage } from '@/lib/language';
import type { ReactNode } from 'react';
import { History, RotateCcw, Sparkles, UserRound } from 'lucide-react';
import { Link } from '@/lib/router';

export type Greeting =
  | { kind: 'resume'; firstName: string; packageName: string; updatedAt: string }
  | { kind: 'filled'; firstName: string }
  | { kind: 'again'; firstName: string }
  | { kind: 'local' }
  | { kind: 'guest' };

const when = (iso: string, locale: string) => new Date(iso).toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' });

export default function WelcomeBack({ greeting, onResume, onFresh, onDismiss }: { greeting: Greeting; onResume: () => void; onFresh: () => void; onDismiss: () => void }) {
  const { language } = useLanguage();
  const hello = 'firstName' in greeting && greeting.firstName ? `${language === 'es' ? 'Bienvenido de nuevo' : 'Welcome back'}, ${greeting.firstName}.` : language === 'es' ? 'Bienvenido de nuevo.' : 'Welcome back.';

  if (greeting.kind === 'resume') {
    return (
      <Banner icon={History}>
        <p className="text-ivory"><span translate="no">{hello}</span> You have an unfinished booking{greeting.packageName ? <><span>{language === 'es' ? ' de ' : ' for '}</span><span translate="no">{greeting.packageName}</span></> : ''} from {when(greeting.updatedAt, language === 'es' ? 'es-US' : 'en-US')}.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onResume} className="btn-primary !py-2.5">Resume where I left off</button>
          <button type="button" onClick={onFresh} className="btn-ghost !py-2.5">Start a new booking</button>
        </div>
      </Banner>
    );
  }

  if (greeting.kind === 'local') {
    return (
      <Banner icon={RotateCcw} onDismiss={onDismiss}>
        <p className="text-ivory">We kept your progress from last time on this device.</p>
        <button type="button" onClick={onFresh} className="mt-1 text-[14px] text-champagne-200 hover:underline">Clear it and start over</button>
      </Banner>
    );
  }

  if (greeting.kind === 'guest') {
    return (
      <Banner icon={UserRound} onDismiss={onDismiss}>
        <p className="text-mist">
          Booked with us before? <Link to="/account?next=book" className="text-champagne-200 hover:underline">Sign in</Link> to fill in your saved vehicle and address.
        </p>
      </Banner>
    );
  }

  return (
    <Banner icon={Sparkles} onDismiss={onDismiss}>
      <p className="text-ivory">
        <span translate="no">{hello}</span>{' '}
        {greeting.kind === 'again'
          ? 'We copied your last detail at today\'s prices. Pick a new date and check everything before sending.'
          : 'We filled in your saved vehicle, address and contact details. Change anything you like.'}
      </p>
    </Banner>
  );
}

function Banner({ icon: Icon, children, onDismiss }: { icon: typeof History; children: ReactNode; onDismiss?: () => void }) {
  return (
    <Translate>
    <div role="status" className="anim-fade-up mx-auto mt-8 flex max-w-3xl items-start gap-4 rounded-2xl border border-champagne-300/30 bg-ink/70 p-4 text-[15px] backdrop-blur sm:p-5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-champagne-300/40 bg-champagne-300/10">
        <Icon className="h-4 w-4 text-champagne-200" />
      </span>
      <div className="min-w-0 flex-1 pt-1.5">{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="shrink-0 rounded-full px-2 py-1 text-[13px] text-mist hover:text-ivory" aria-label="Dismiss message">Dismiss</button>
      )}
    </div>
    </Translate>
  );
}
