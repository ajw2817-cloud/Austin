import type { HolidayId } from '@/data/holidays';
import HolidayLights, { CornerWeb } from './HolidayLights';

export default function HeaderTrim({ holiday }: { holiday: HolidayId | undefined }) {
  if (!holiday) return null;
  return (
    <div aria-hidden className="header-trim pointer-events-none absolute inset-x-0 top-full h-10 overflow-hidden">
      {holiday === 'halloween' ? (
        <>
          <CornerWeb className="h-14 w-14 opacity-40 sm:h-16 sm:w-16" />
          <CornerWeb flip className="h-14 w-14 opacity-40 sm:h-16 sm:w-16" />
        </>
      ) : (
        <HolidayLights holiday={holiday} segments={24} seg={120} sag={13} className="absolute left-1/2 top-0 -translate-x-1/2" />
      )}
    </div>
  );
}
