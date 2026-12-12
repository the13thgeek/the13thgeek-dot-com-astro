// Stream schedule times. nowplaying.json says things like "Fridays @ 8pm EST"; that always means
// Toronto wall-clock time (EST in winter, EDT in summer), so the zone written in the data is ignored.
// The page shows "FRI 8PM ET" in the HTML, then the browser rewrites it into the visitor's own time zone.

export const STREAM_TZ = 'America/Toronto';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** A weekly slot in Toronto time. day: 0 = Sunday … 6 = Saturday. */
export interface WeeklySlot { day: number; hour: number; minute: number }

/** "Fridays @ 8pm EST" -> { day: 5, hour: 20, minute: 0 }. Returns null if it can't read it. */
export function parseSchedule(s: string): WeeklySlot | null {
  const day = DAYS.indexOf(s.trim().slice(0, 3).toLowerCase() as (typeof DAYS)[number]);
  const t = /(\d{1,2})(?::(\d{2}))?\s*([ap])m/i.exec(s);
  if (day < 0 || !t) return null;
  const h12 = Number(t[1]) % 12;
  return { day, hour: t[3].toLowerCase() === 'p' ? h12 + 12 : h12, minute: Number(t[2] ?? 0) };
}

/** "FRI 8PM" style label, used for the HTML (Toronto time) before the browser localises it. */
export function shortLabel({ day, hour, minute }: WeeklySlot): string {
  const h = hour % 12 || 12;
  return `${DAYS[day].toUpperCase()} ${h}${minute ? `:${String(minute).padStart(2, '0')}` : ''}${hour < 12 ? 'AM' : 'PM'}`;
}

/** Minutes that `tz` is ahead of UTC at a given instant (e.g. Toronto in winter: -300). */
function offsetMinutes(at: Date, tz: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(at).map((x) => [x.type, x.value]),
  );
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** The next real moment this weekly Toronto slot happens (handles EST/EDT switches). */
export function nextOccurrence(slot: WeeklySlot, from = new Date()): Date {
  // Today's date as seen in Toronto
  const off = offsetMinutes(from, STREAM_TZ);
  const local = new Date(from.getTime() + off * 60000); // read with getUTC* = Toronto wall clock
  const ahead = (slot.day - local.getUTCDay() + 7) % 7;
  const guess = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + ahead, slot.hour, slot.minute);
  // Convert Toronto wall time to an instant, using the offset in effect on that day
  let at = new Date(guess - offsetMinutes(new Date(guess), STREAM_TZ) * 60000);
  if (at < from) at = new Date(at.getTime() + 7 * 86_400_000);
  return at;
}

/** Label in the visitor's time zone: { short: "SAT 9AM", zone: "GMT+8", sameAsStream } */
export function localLabel(slot: WeeklySlot) {
  const at = nextOccurrence(slot);
  const viewerTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
      .formatToParts(at).map((x) => [x.type, x.value]),
  );
  const minute = parts.minute === '00' ? '' : `:${parts.minute}`;
  return {
    short: `${parts.weekday.toUpperCase()} ${parts.hour}${minute}${parts.dayPeriod}`,
    zone: parts.timeZoneName as string,
    sameAsStream: offsetMinutes(at, viewerTz) === offsetMinutes(at, STREAM_TZ),
    long: new Intl.DateTimeFormat(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZoneName: 'long' }).format(at),
  };
}
