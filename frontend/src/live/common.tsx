'use client';
import React from 'react';
import { Card, Icon } from '../components/ui/ui';
import { ApiError } from './api';

export type Go = (path: string) => void;
export type Toast = (message: string) => void;
export const ToastContext = React.createContext<Toast>(() => undefined);
export const useToast = () => React.useContext(ToastContext);

export function errorText(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  return 'Something went wrong. Please try again.';
}

/** Loads data from the API and re-runs when `deps` change or `reload()` is called. */
export function useLoad<T>(load: () => Promise<T>, deps: React.DependencyList = []) {
  const [state, setState] = React.useState<{ data: T | null; error: string; loading: boolean }>({ data: null, error: '', loading: true });
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    let live = true;
    setState(s => ({ ...s, loading: true, error: '' }));
    load().then(data => { if (live) setState({ data, error: '', loading: false }); },
      e => { if (live) setState({ data: null, error: errorText(e), loading: false }); });
    return () => { live = false; };
  }, [...deps, tick]);
  return { ...state, reload: () => setTick(t => t + 1) };
}

export function Loading() { return <Card><p className="muted" role="status">Loading…</p></Card>; }
export function ErrorCard({ message, retry }: { message: string; retry?: () => void }) {
  return <Card className="stack"><p role="alert"><Icon name="AlertCircle"/> {message}</p>{retry && <button className="btn" onClick={retry}>Try again</button>}</Card>;
}
export function Empty({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return <Card className="stack"><h2>{title}</h2><p className="muted">{text}</p>{children}</Card>;
}
/** Renders loading / error states, then the content. */
export function Loaded<T>({ state, children }: { state: { data: T | null; error: string; loading: boolean; reload: () => void }; children: (data: T) => React.ReactNode }) {
  if (state.loading && state.data === null) return <Loading/>;
  if (state.error) return <ErrorCard message={state.error} retry={state.reload}/>;
  return <>{children(state.data as T)}</>;
}

const TZ = 'Asia/Karachi';
export const fmtDate = (s: string | null | undefined) => s ? new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TZ }) : '—';
export const fmtDateTime = (s: string | null | undefined) => s ? new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: TZ }) : '—';
export const fmtTime = (s: string) => new Date(s).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
export const fmtMonth = (s: string) => new Date(s).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const pkr = (paisa: number | null | undefined) => 'PKR ' + ((paisa ?? 0) / 100).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const label = (s: string) => s.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
export const maskMrn = (mrn: string) => '•••-' + mrn.slice(-4);
export const todayKarachi = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });

/** Batch expiry per spec 8.2: expired after the last day of the expiry month; "expires soon" within 30 days. */
export function expiryState(expiryMonth: string): 'expired' | 'soon' | 'ok' {
  const [y, m] = expiryMonth.slice(0, 7).split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10), today = todayKarachi();
  if (lastDay < today) return 'expired';
  return (Date.parse(lastDay) - Date.parse(today)) / 86400000 <= 30 ? 'soon' : 'ok';
}

export async function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
