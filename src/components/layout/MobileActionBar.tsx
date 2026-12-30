import { Translate } from '@/lib/language';
import { CalendarCheck, MessageSquare, Phone } from 'lucide-react';
import { Link } from '@/lib/router';
import { PHONE_SMS, PHONE_TEL } from '@/data/catalog';

export default function MobileActionBar() {
  return (
    <Translate>
    <div data-mobile-action-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-champagne-300/20 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
      <div className="grid grid-cols-3">
        <a href={PHONE_TEL} className="flex min-h-[60px] flex-col items-center justify-center gap-1 font-label text-[13px] text-mist">
          <Phone className="h-5 w-5 text-champagne-300" /> Call
        </a>
        <a href={PHONE_SMS} className="flex min-h-[60px] flex-col items-center justify-center gap-1 font-label text-[13px] text-mist">
          <MessageSquare className="h-5 w-5 text-champagne-300" /> Text
        </a>
        <Link to="/book" className="flex min-h-[60px] flex-col items-center justify-center gap-1 satin-book font-label text-[13px] font-medium text-ink">
          <CalendarCheck className="h-5 w-5" /> Book
        </Link>
      </div>
    </div>
    </Translate>
  );
}
