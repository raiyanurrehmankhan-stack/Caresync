import { randomInt } from 'node:crypto';
export const RX_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function createPrescriptionCode(): string {
  const part = () => Array.from({ length: 4 }, () => RX_ALPHABET[randomInt(RX_ALPHABET.length)]).join('');
  return `RX-${part()}-${part()}`;
}
export const validPrescriptionCode = (s: string) => /^RX-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(s);
export function validityEnd(issuedAt: Date, days: number): Date {
  if (!Number.isInteger(days) || days < 7 || days > 180) throw new Error('Invalid validity days.');
  return new Date(issuedAt.getTime() + days * 86_400_000);
}
const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g,' ');
export function clinicalConflicts(allergies: readonly string[], genericNames: readonly string[]) {
  const a = new Set(allergies.map(normalize));
  const m = new Set(genericNames.map(normalize));
  const conflicts: string[] = [];
  for (const name of m) {
    if (a.has(name) || (a.has('penicillin') && ['amoxicillin','ampicillin','co-amoxiclav'].includes(name))) {
      conflicts.push(`Allergy conflict: ${name}`);
    }
  }
  for (const [left,right] of [['warfarin','aspirin'],['warfarin','ibuprofen'],['clarithromycin','atorvastatin']]) {
    if (m.has(left) && m.has(right)) conflicts.push(`Danger interaction: ${left} + ${right}`);
  }
  return conflicts;
}
export function allowsIssue(conflicts: readonly string[], overrideReason?: string): boolean {
  return conflicts.length === 0 || (overrideReason?.trim().length ?? 0) >= 10;
}
