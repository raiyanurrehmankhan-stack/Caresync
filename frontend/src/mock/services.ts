import type { AuditLog, AuthService, OTPVerifier, ReportService, VideoProvider, HospitalService, AppointmentService, PrescriptionService, PharmacyService, Appointment, Prescription } from '../services/types';
import { hospitals, seedPrescription } from './seed';
import { expired } from '../lib/pharmacy/rules';
export const auth: AuthService = { verify: (email, password) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && password === 'demo1234' };
export const otp: OTPVerifier = { verify: code => /^\d{6}$/.test(code) };
const auditEvents: Parameters<AuditLog['record']>[] = [];
export const audit: AuditLog = { record: (...args) => { auditEvents.push(args); } };
export const hospitalService: HospitalService = { list: () => hospitals.map(h => ({ ...h, brand: { ...h.brand } })), add: h => { hospitals.unshift(h); }, saveBrand: (id, brand) => { const h = hospitals.find(h => h.id === id); if (h)
        h.brand = brand; } };
const appointments: Appointment[] = [];
export const appointmentService: AppointmentService = { list: () => appointments.slice(), book: a => { if (appointments.some(x => x.doctor === a.doctor && x.date === a.date && x.time === a.time))
        return false; appointments.push(a); return true; } };
let prescription: Prescription = structuredClone(seedPrescription);
export const prescriptionService: PrescriptionService = { get: () => structuredClone(prescription), issue: rx => { prescription = structuredClone(rx); } };
const dispensed = new Set<string>();
export const pharmacyService: PharmacyService = { replace: m => m.name.toLowerCase().includes('risek') ? { ...m, batch: 'B3310', expiry: '2028-06', scanned: true } : m, dispense: (rx, code) => { if (!otp.verify(code) || rx.medicines.some(m => expired(m.expiry)) || dispensed.has(rx.code) || rx.status === 'Dispensed')
        return false; dispensed.add(rx.code); return true; } };
const rooms = new Map<string, string>();
export const video: VideoProvider = { room: id => { if (!rooms.has(id))
        rooms.set(id, Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('')); return 'https://meet.jit.si/caresync-' + rooms.get(id); } };
// Small ASCII-only A4 PDF writer for offline mock documents. All content is fictional.
export const report: ReportService = { download: (filename, title, lines) => { const clean = (s: string) => s.normalize('NFKD').replace(/[^\x20-\x7E]/g, ' ').replace(/[\\()]/g, '\\$&'); const commands = ['BT /F1 17 Tf 0.05 0.35 0.29 rg 45 790 Td (' + clean(title) + ') Tj ET', '0.75 G 45 776 m 550 776 l S']; let y = 752; for (const line of lines) {
        for (const segment of line.match(/.{1,95}(?:\s|$)|.{1,95}/g) || ['']) {
            commands.push(`BT /F1 10 Tf 0 g 45 ${y} Td (${clean(segment)}) Tj ET`);
            y -= 17;
        }
    } commands.push('0.75 G 45 50 m 550 50 l S', 'BT /F1 9 Tf 0 g 45 35 Td (Meher Medical Centre | Powered by CareSync | Page 1) Tj ET'); const stream = commands.join('\n'); const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]; let pdf = '%PDF-1.4\n'; const offsets = [0]; objects.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; }); const xref = pdf.length; pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n` + offsets.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`; const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' })); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); } };
