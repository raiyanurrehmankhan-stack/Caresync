import { describe, it, expect } from 'vitest';
import { expired, expiringSoon, totals, prescriptionCode } from '../src/lib/pharmacy/rules';
import { detect, derive, contrast } from '../src/lib/brand/colour';
import { medicines } from '../src/mock/seed';
describe('Pharmacy safety', () => { it('expires after the final day of the expiry month', () => { expect(expired('2026-08', '2026-08-31')).toBe(false); expect(expired('2026-08', '2026-09-01')).toBe(true); expect(expiringSoon('2026-08', '2026-08-01')).toBe(true); }); it('excludes blocked lines from totals', () => { expect(totals(medicines, '2026-12-12')).toEqual({ subtotal: 1290, subsidy: 129, tax: 0, net: 1161 }); expect(totals(medicines.map(m => m.batch === 'B2291' ? { ...m, batch: 'B3310', expiry: '2028-06' } : m), '2026-12-12').net).toBe(1476); }); it('generates cryptographic identifiers', () => { const values = Array.from({ length: 50 }, () => prescriptionCode()); expect(values.every(v => /^RX-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(v))).toBe(true); expect(new Set(values).size).toBe(50); }); });
describe('Branding', () => { it('detects two chromatic colours and a neutral', () => { const data = new Uint8ClampedArray(64 * 64 * 4); for (let i = 0; i < 4096; i++) {
    const c = i < 2000 ? [12, 90, 78, 255] : i < 3500 ? [212, 163, 89, 255] : [30, 41, 59, 255];
    data.set(c, i * 4);
} const b = detect(data); expect(b).not.toBeNull(); expect(b?.primary).toBe('#0c5a4e'); }); it('passes contrast for 20 diverse colours', () => { for (let i = 0; i < 20; i++) {
    const hex = '#' + ((i * 839123 + 32983) % 16777216).toString(16).padStart(6, '0');
    for (const mode of ['light', 'dark'] as const) {
        const t = derive({ primary: hex, accent: hex, neutral: '#1E293B' }, mode);
        expect(contrast(t['--accent'], t['--panel'])).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t['--accent'], t['--ink'])).toBeGreaterThanOrEqual(4.5);
    }
} }); });
