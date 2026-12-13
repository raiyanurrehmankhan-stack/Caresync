import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
export type Expiry = 'valid' | 'expires_soon' | 'expired';
export type ScanResult = 'valid' | 'expired' | 'not_on_prescription' | 'not_found';
export function expiryDate(month: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Invalid expiry month.');
  const [year,m] = month.split('-').map(Number);
  if (year < 1900 || year > 9998) throw new Error('Invalid expiry year.');
  return new Date(Date.UTC(year,m,0)).toISOString().slice(0,10);
}
export function expiryStatus(month: string, now: Date): Expiry {
  const today = new Date(now.getTime() + 18_000_000).toISOString().slice(0,10);
  const last = expiryDate(month);
  const days = (Date.parse(last) - Date.parse(today)) / 86_400_000;
  return days < 0 ? 'expired' : days <= 30 ? 'expires_soon' : 'valid';
}
export const normalizeScan = (value: string) => value.trim().toUpperCase();
export type Batch = { id: string; medicineId: string; code: string; month: string; quantity: number; price: number };
export function scanResult(code: string, batches: readonly Batch[], medicines: readonly string[], now: Date) {
  const batch = batches.find(b => normalizeScan(b.code) === normalizeScan(code));
  if (!batch) return { result: 'not_found' as const };
  if (!medicines.includes(batch.medicineId)) return { result: 'not_on_prescription' as const };
  return { result: expiryStatus(batch.month,now) === 'expired' ? 'expired' as const : 'valid' as const, batch };
}
export function nearestBatch(batches: readonly Batch[], medicineId: string, quantity: number, now: Date) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Invalid quantity.');
  return batches.filter(b => b.medicineId === medicineId && b.quantity >= quantity
    && expiryStatus(b.month,now) !== 'expired').sort((a,b) => a.month.localeCompare(b.month)
      || a.id.localeCompare(b.id))[0];
}
export function calculateTotals(lines: readonly { quantity: number; unitPricePaisa: number; expired: boolean }[],
  subsidyBasisPoints: number, taxBasisPoints: number) {
  for (const rate of [subsidyBasisPoints,taxBasisPoints]) {
    if (!Number.isSafeInteger(rate) || rate < 0 || rate > 10_000) throw new Error('Invalid percentage.');
  }
  let subtotal = 0n;
  for (const line of lines) {
    if (!Number.isSafeInteger(line.quantity) || line.quantity < 1 || !Number.isSafeInteger(line.unitPricePaisa)
      || line.unitPricePaisa < 0) throw new Error('Invalid quantity or price.');
    if (!line.expired) subtotal += BigInt(line.quantity) * BigInt(line.unitPricePaisa);
  }
  const round = (amount: bigint, rate: number) => (amount * BigInt(rate) + 5000n) / 10000n;
  const subsidy = round(subtotal,subsidyBasisPoints);
  const tax = round(subtotal-subsidy,taxBasisPoints);
  const net = subtotal-subsidy+tax;
  if ([subtotal,subsidy,tax,net].some(n => n > BigInt(Number.MAX_SAFE_INTEGER))) throw new Error('Total overflow.');
  return { subtotal: Number(subtotal), subsidy: Number(subsidy), tax: Number(tax), net: Number(net) };
}
export const otpCode = () => String(randomInt(0,1_000_000)).padStart(6,'0');
export function otpDigest(secret: string, challengeId: string, code: string): string {
  if (Buffer.byteLength(secret) < 32) throw new Error('OTP secret is too short.');
  return createHmac('sha256',secret).update(`${challengeId}:${code}`).digest('hex');
}
export function matchesDigest(expected: string, actual: string): boolean {
  if (!/^[0-9a-f]{64}$/.test(expected) || !/^[0-9a-f]{64}$/.test(actual)) return false;
  return timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(actual,'hex'));
}
