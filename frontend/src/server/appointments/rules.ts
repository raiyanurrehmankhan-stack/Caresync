export const SLOT_MS = 30 * 60_000;
const DAY_MS = 24 * 60 * 60_000;
const OFFSET_MS = 5 * 60 * 60_000;
export type Schedule = { weekday: number; start: string; end: string; location: string };
function local(at: Date): Date { return new Date(at.getTime() + OFFSET_MS); }
function minutes(time: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Invalid local time.');
  const [h,m] = time.split(':').map(Number);
  return h * 60 + m;
}
export function validSlot(at: Date, now: Date, schedules: readonly Schedule[], location: string): boolean {
  const t = local(at);
  if (!Number.isFinite(at.getTime()) || at <= now || at.getTime() > now.getTime() + 60 * DAY_MS) return false;
  const day = t.getUTCDay();
  const m = t.getUTCHours() * 60 + t.getUTCMinutes();
  return day >= 1 && day <= 6 && t.getUTCSeconds() === 0 && t.getUTCMilliseconds() === 0
    && m >= 540 && m + 30 <= 1020 && m % 30 === 0
    && schedules.some(s => s.weekday === day && s.location === location
      && m >= minutes(s.start) && m + 30 <= minutes(s.end));
}
export function listSlots(day: string, now: Date, rules: readonly Schedule[], booked: readonly string[]) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('Invalid date.');
  const midnight = new Date(`${day}T00:00:00+05:00`);
  if (!Number.isFinite(midnight.getTime()) || local(midnight).toISOString().slice(0,10) !== day) {
    throw new Error('Invalid date.');
  }
  const taken = new Set(booked.map(t => new Date(t).getTime()));
  const slots = [];
  for (let i = 540; i < 1020; i += 30) {
    const at = new Date(midnight.getTime() + i * 60_000);
    if (taken.has(at.getTime())) continue;
    const locations = [...new Set(rules.map(r => r.location))];
    for (const location of locations) {
      if (validSlot(at, now, rules, location)) slots.push({ startAt: at.toISOString(), location });
    }
  }
  return slots;
}
export const canCancel = (start: Date, now: Date) => start.getTime() - now.getTime() >= 60 * 60_000;
export const canJoin = (start: Date, now: Date) => now.getTime() >= start.getTime() - 10 * 60_000
  && now.getTime() <= start.getTime() + SLOT_MS + 120 * 60_000;
