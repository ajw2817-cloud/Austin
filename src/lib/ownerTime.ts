export const SERVICE_ZONE = 'America/New_York';
const localFormat = new Intl.DateTimeFormat('en-CA', { timeZone: SERVICE_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const absoluteFormat = new Intl.DateTimeFormat('en-US', { timeZone: SERVICE_ZONE, weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function validSchedule(value: string | null): value is string {
  if (!value) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day, hour, minute, second = 0] = match.slice(1).map(part => part === undefined ? 0 : Number(part));
  const check = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  return year >= 1000 && check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day && check.getUTCHours() === hour && check.getUTCMinutes() === minute && check.getUTCSeconds() === second && Number.isFinite(Date.parse(value));
}

export function toLocalInput(value: string | null) {
  if (!validSchedule(value)) return '';
  const parts = localFormat.formatToParts(Date.parse(value));
  const part = (type: string) => parts.find(p => p.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}

export function absoluteSchedule(value: string | null) {
  return validSchedule(value) ? `${absoluteFormat.format(Date.parse(value))} ET` : 'Appointment time needs owner review';
}

export function resolveScheduleInput(input: string, recorded: string | null, required: boolean): { value: string | null } | { error: string } {
  if (input === toLocalInput(recorded)) {
    if (required && !validSchedule(recorded)) return { error: 'Enter a valid appointment start in Lakeland time (ET) before confirming the schedule.' };
    return { value: recorded };
  }
  if (!input) return required ? { error: 'Enter an appointment start in Lakeland time (ET) before confirming the schedule.' } : { value: null };
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(input);
  if (!match) return { error: 'Enter a complete, valid date and time in Lakeland time (ET).' };
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wall);
  if (year < 1000 || check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day || check.getUTCHours() !== hour || check.getUTCMinutes() !== minute) return { error: 'That calendar date or time is invalid. Choose a valid date and time in Lakeland (ET).' };
  const candidates = new Set<string>();
  // Sample both sides of a DST transition, then round-trip each possible offset.
  for (let hours = -36; hours <= 36; hours += 6) {
    const sample = wall + hours * 3600000;
    const local = toLocalInput(new Date(sample).toISOString());
    const offset = Date.parse(`${local}:00Z`) - sample;
    const candidate = new Date(wall - offset).toISOString();
    if (toLocalInput(candidate) === input) candidates.add(candidate);
  }
  if (candidates.size === 0) return { error: 'This Lakeland time does not exist during the spring clock change. Choose a time outside the skipped hour.' };
  if (candidates.size > 1) return { error: 'This Lakeland time occurs twice during the fall clock change. Choose a time outside the repeated hour; an unchanged recorded appointment will keep its exact instant.' };
  return { value: [...candidates][0] };
}
