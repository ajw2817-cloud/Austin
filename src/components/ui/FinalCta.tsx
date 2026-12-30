import { ArrowRight, MessageSquare, Phone } from 'lucide-react';
import { Link } from '@/lib/router';
import { PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/catalog';
import { Reveal } from '@/components/ui/Reveal';

export default function FinalCta({ title = 'Ready when you are.', text }: { title?: string; text?: string }) {
  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="surface surface-solid light-sweep mx-auto max-w-4xl px-6 py-14 text-center sm:px-14 sm:py-20">
        <p className="eyebrow">Book with TWOFOLD</p>
        <h2 className="mt-5 text-[36px] font-medium text-ivory sm:text-[52px]">{title}</h2>
        <p className="mx-auto mt-5 max-w-xl text-mist">
          {text ?? 'Send a request in a few minutes. We confirm your price and time personally before anything is booked.'}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/book" className="btn-primary">Book Your Detail <ArrowRight className="h-4 w-4" /></Link>
          <a href={PHONE_TEL} className="btn-ghost"><Phone className="h-4 w-4" /> {PHONE_DISPLAY}</a>
          <a href={PHONE_SMS} className="btn-ghost"><MessageSquare className="h-4 w-4" /> Text us</a>
        </div>
      </Reveal>
    </section>
  );
}
