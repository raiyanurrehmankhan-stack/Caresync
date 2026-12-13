import type { Medicine } from '../../services/types';
export const localDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export function expired(expiry: string, today = localDate()) { const [y, m] = expiry.split('-').map(Number); return today > `${y}-${String(m).padStart(2, '0')}-${new Date(Date.UTC(y, m, 0)).getUTCDate()}`; }
export function expiringSoon(expiry: string, today = localDate()) { const [y, m] = expiry.split('-').map(Number); const diff = Date.UTC(y, m, 0) - Date.parse(today); return diff >= 0 && diff <= 30 * 86400000; }
export function totals(lines: Medicine[], today = localDate()) { const subtotal = lines.filter(m => !expired(m.expiry, today)).reduce((a, m) => a + m.total, 0); return { subtotal, subsidy: subtotal * .1, tax: 0, net: subtotal * .9 }; }
export function prescriptionCode() { const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const bytes = new Uint8Array(8); crypto.getRandomValues(bytes); const id = Array.from(bytes, v => alphabet[v % 32]).join(''); return `RX-${id.slice(0, 4)}-${id.slice(4)}`; }
export const money = (n: number) => 'PKR ' + n.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const expiryLabel = (e: string) => new Date(e + '-01T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
