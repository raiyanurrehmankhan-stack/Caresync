export const DAILY_REPORT_UTC_CRON = '55 18 * * *';
export function retainUntil(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== day) throw new Error('Invalid date.');
  const targetYear = date.getUTCFullYear() + 7;
  const month = date.getUTCMonth();
  const last = new Date(Date.UTC(targetYear,month+1,0)).getUTCDate();
  return new Date(Date.UTC(targetYear,month,Math.min(date.getUTCDate(),last))).toISOString().slice(0,10);
}
export const reportFooter = 'Powered by CareSync';
