// Browser client for the CareSync backend (/api/v1). Same-origin only: no Supabase keys or tokens in the browser.
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
let csrf: string | null = null;
let onUnauthenticated: (() => void) | null = null;
export function setUnauthenticatedHandler(fn: () => void) { onUnauthenticated = fn; }

async function token(): Promise<string> {
  if (csrf) return csrf;
  const res = await fetch('/api/v1/auth/csrf', { credentials: 'same-origin', cache: 'no-store' });
  csrf = ((await res.json()) as { token: string }).token;
  return csrf;
}

async function request<T>(method: string, path: string, body?: unknown, retry = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (method !== 'GET') { headers['content-type'] = 'application/json'; headers['x-csrf-token'] = await token(); }
  const res = await fetch('/api/v1' + path, { method, headers, credentials: 'same-origin', cache: 'no-store',
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  if (res.headers.get('content-type')?.includes('application/pdf')) return (await res.blob()) as T;
  const json = (await res.json().catch(() => null)) as { data?: T; error?: { code: string; message: string } } | null;
  if (res.ok) return json?.data as T;
  const code = json?.error?.code ?? 'ERROR';
  if (code === 'CSRF' && retry) { csrf = null; return request<T>(method, path, body, false); }
  if (res.status === 401 && code === 'UNAUTHENTICATED' && onUnauthenticated) onUnauthenticated();
  throw new ApiError(res.status, code, json?.error?.message ?? 'The request could not be completed.');
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
};

export type Role = 'platform_owner' | 'hospital_admin' | 'doctor' | 'pharmacist' | 'patient';
export type Session = { userId: string; hospitalId: string | null; role: Role; displayName: string; verified: boolean };
export type Theme = { name: string; primary: string | null; accent: string | null; neutral: string | null; greeting: string; logoKey: string | null };
export type HospitalRow = { id: string; slug: string; name: string; city: string; plan: string; status: string; created_at: string };
export type Doctor = { id: string; display_name: string; speciality: string; grade: string; pmdc?: string; active: boolean };
export type Slot = { startAt: string; location: string };
export type Appointment = { id: string; doctor_id: string; patient_id: string; start_at: string; location: string; status: string; fee_paisa: number };
export type Patient = { id: string; mrn: string; display_name?: string; allergies?: unknown; diagnosis?: string | null; vitals?: unknown };
export type Prescription = { id: string; code: string; status: string; note: string | null; issued_at: string | null; valid_until: string | null; version: number; doctor_id: string; patient_id: string; appointment_id: string; override_reason?: string | null };
export type RxItem = { id: string; medicine_id: string; dose: string; frequency: string; duration: string; quantity: number; unit_price_paisa?: number };
export type Medicine = { id: string; genericName: string; brandName: string; strength: string };
export type InvMedicine = { id: string; generic_name: string; brand_name: string; strength: string; active: boolean };
export type Batch = { id: string; medicine_id: string; batch_no: string; expiry_month: string; quantity_on_hand: number; shelf: string; unit_price_paisa: number };
export type Order = { id: string; token: string; status: string; priority: boolean; created_at: string; prescription_id: string };
export type OrderLine = { lineId: string; medicine: string; dose: string; frequency: string; duration: string; quantity: number; dispensed: number; expired: boolean; batch: Batch | null };
export type OrderDetail = { order: Order; code: string; validUntil: string; lines: OrderLine[] };
export type AuditRow = { id: string; action: string; record_type: string; actor_id: string; occurred_at: string };
export type Settings = { booking_fee_paisa: number; rx_validity_days: number; subsidy_basis_points: number; tax_basis_points: number; greeting_style: string };
export type Branding = { primary_hex: string | null; accent_hex: string | null; neutral_hex: string | null; logo_key: string | null };
