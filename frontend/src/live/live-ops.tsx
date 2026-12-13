'use client';
import React from 'react';
import { Banner, Button, Card, Field, PageHead, Summary, Table, Tag } from '../components/ui/ui';
import { api } from './api';
import type { AuditRow, Branding, Doctor, Role, Session, Settings } from './api';
import { Empty, Loaded, downloadBlob, errorText, fmtDateTime, label, pkr, todayKarachi, useLoad, useToast } from './common';
import type { Go } from './common';

type Counts = { doctors: number; patients: number; appointments: number };
export function AdminDashboard({ go }: { go: Go }) {
  const c = useLoad(() => api.get<Counts>('/admin/dashboard'));
  return <div className="stack"><PageHead title="Dashboard" subtitle="Counts only. Patient records are not visible here."/>
    <div className="grid4"><Loaded state={c}>{d => <><Summary label="Doctors" value={d.doctors} note="Active practitioners"/><Summary label="Patients" value={d.patients} note="Registered"/><Summary label="Appointments" value={d.appointments} note="Booked"/></>}</Loaded></div>
    {c.data && c.data.doctors === 0 && <Empty title="Add your first doctor" text="Invite doctors and set their weekly schedules so patients can book."><Button kind="primary" icon="Plus" onClick={() => go('doctors')}>Add doctor</Button></Empty>}</div>;
}
export function AdminAppointments() {
  const c = useLoad(() => api.get<Counts>('/admin/dashboard'));
  return <div className="stack"><PageHead title="Appointments"/><Loaded state={c}>{d => <Card><h2>Appointments</h2><p>{d.appointments} appointments booked. Patient records are not visible here.</p></Card>}</Loaded></div>;
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
type Rule = { weekday: number; location: string; start: string; end: string };
export function AdminDoctors() {
  const toast = useToast(); const list = useLoad(() => api.get<Doctor[]>('/doctors'));
  const [add, setAdd] = React.useState({ email: '', displayName: '', speciality: '', grade: '', pmdc: '' });
  const [edit, setEdit] = React.useState<Doctor | null>(null); const [sched, setSched] = React.useState<{ doctor: Doctor; rules: Rule[] } | null>(null); const [error, setError] = React.useState('');
  const run = async (fn: () => Promise<void>) => { setError(''); try { await fn(); list.reload(); } catch (e) { setError(errorText(e)); } };
  return <div className="stack"><PageHead title="Doctors"/>{error && <Banner tone="danger">{error}</Banner>}
    <Loaded state={list}>{rows => rows.length === 0 ? <Empty title="No doctors yet" text="Invite a doctor below. They appear here after creating their account."/> :
      <Card><Table head={['Doctor', 'Speciality', 'Grade', 'PMDC', 'Status', '']}>{rows.map(d => <tr key={d.id}><td>{d.display_name}</td><td>{d.speciality}</td><td>{d.grade}</td><td className="mono">{d.pmdc}</td><td><Tag>{d.active ? 'Active' : 'Inactive'}</Tag></td>
        <td className="row"><Button onClick={() => setEdit(d)}>Edit</Button><Button onClick={() => setSched({ doctor: d, rules: [{ weekday: 1, location: '', start: '09:00', end: '17:00' }] })}>Schedule</Button></td></tr>)}</Table></Card>}</Loaded>
    {edit && <Card className="stack"><h2>Edit {edit.display_name}</h2><form className="stack" onSubmit={e => { e.preventDefault(); run(async () => { await api.patch('/doctors/' + edit.id, { speciality: edit.speciality, grade: edit.grade, pmdc: edit.pmdc ?? '', active: edit.active }); setEdit(null); toast('Doctor updated'); }); }}><div className="grid2">
      <Field label="Speciality"><input required maxLength={100} value={edit.speciality} onChange={e => setEdit({ ...edit, speciality: e.target.value })}/></Field>
      <Field label="Grade"><input required maxLength={100} value={edit.grade} onChange={e => setEdit({ ...edit, grade: e.target.value })}/></Field>
      <Field label="PMDC number"><input required maxLength={100} value={edit.pmdc ?? ''} onChange={e => setEdit({ ...edit, pmdc: e.target.value })}/></Field>
      <Field label="Status"><select value={edit.active ? '1' : '0'} onChange={e => setEdit({ ...edit, active: e.target.value === '1' })}><option value="1">Active</option><option value="0">Inactive</option></select></Field></div>
      <div className="row end"><Button type="button" onClick={() => setEdit(null)}>Cancel</Button><Button kind="primary">Save</Button></div></form></Card>}
    {sched && <Card className="stack"><h2>Weekly schedule · {sched.doctor.display_name}</h2><p className="muted">Saving replaces the doctor's whole weekly schedule. Slots are 30 minutes.</p>
      {sched.rules.map((r, i) => { const upd = (p: Partial<Rule>) => setSched({ ...sched, rules: sched.rules.map((x, j) => j === i ? { ...x, ...p } : x) }); return <div key={i} className="grid2">
        <Field label="Day"><select value={r.weekday} onChange={e => upd({ weekday: Number(e.target.value) })}>{days.map((d, k) => <option key={d} value={k + 1}>{d}</option>)}</select></Field>
        <Field label="Location"><input required maxLength={200} value={r.location} onChange={e => upd({ location: e.target.value })} placeholder="OPD Wing B"/></Field>
        <Field label="Start"><select value={r.start} onChange={e => upd({ start: e.target.value })}>{times.slice(0, -1).map(t => <option key={t}>{t}</option>)}</select></Field>
        <Field label="End"><select value={r.end} onChange={e => upd({ end: e.target.value })}>{times.slice(1).map(t => <option key={t}>{t}</option>)}</select></Field>
        <div className="row end"><Button onClick={() => setSched({ ...sched, rules: sched.rules.filter((_, j) => j !== i) })}>Remove</Button></div></div>; })}
      <div className="row"><Button icon="Plus" onClick={() => setSched({ ...sched, rules: [...sched.rules, { weekday: 1, location: sched.rules[0]?.location ?? '', start: '09:00', end: '17:00' }] })}>Add day</Button></div>
      <div className="row end"><Button onClick={() => setSched(null)}>Cancel</Button><Button kind="primary" disabled={sched.rules.some(r => !r.location || r.start >= r.end)} onClick={() => run(async () => { await api.put(`/doctors/${sched.doctor.id}/schedule`, { rules: sched.rules }); setSched(null); toast('Schedule saved'); })}>Save schedule</Button></div></Card>}
    <Card className="stack"><h2>Add doctor</h2><form className="stack" onSubmit={e => { e.preventDefault(); run(async () => { await api.post('/doctors', add); setAdd({ email: '', displayName: '', speciality: '', grade: '', pmdc: '' }); toast('Invitation created'); }); }}><div className="grid2">
      <Field label="Full name"><input required maxLength={100} value={add.displayName} onChange={e => setAdd({ ...add, displayName: e.target.value })}/></Field>
      <Field label="Email"><input required type="email" value={add.email} onChange={e => setAdd({ ...add, email: e.target.value })}/></Field>
      <Field label="Speciality"><input required maxLength={100} value={add.speciality} onChange={e => setAdd({ ...add, speciality: e.target.value })}/></Field>
      <Field label="Grade"><input required maxLength={100} value={add.grade} onChange={e => setAdd({ ...add, grade: e.target.value })}/></Field>
      <Field label="PMDC number"><input required maxLength={100} value={add.pmdc} onChange={e => setAdd({ ...add, pmdc: e.target.value })}/></Field></div>
      <small className="muted">The doctor creates their account on the staff sign-in page with this email within 7 days.</small><div className="row end"><Button kind="primary">Invite doctor</Button></div></form></Card>
  </div>;
}

export function StaffInvite() {
  const toast = useToast(); const [f, setF] = React.useState({ email: '', displayName: '', role: 'pharmacist' }); const [error, setError] = React.useState('');
  const submit = async () => { setError(''); try { await api.post('/admin/staff/invite', f); setF({ email: '', displayName: '', role: f.role }); toast('Invitation created'); } catch (e) { setError(errorText(e)); } };
  return <Card className="stack"><h2>Invite pharmacist or patient</h2>{error && <Banner tone="danger">{error}</Banner>}<form className="stack" onSubmit={e => { e.preventDefault(); submit(); }}><div className="grid2">
    <Field label="Role"><select value={f.role} onChange={e => setF({ ...f, role: e.target.value })}><option value="pharmacist">Pharmacist</option><option value="patient">Patient</option></select></Field>
    <Field label="Full name"><input required maxLength={100} value={f.displayName} onChange={e => setF({ ...f, displayName: e.target.value })}/></Field>
    <Field label="Email"><input required type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })}/></Field></div>
    <small className="muted">Staff create their account on the staff sign-in page; patients on the patient sign-in page.</small><div className="row end"><Button kind="primary">Send invitation</Button></div></form></Card>;
}

export function Reports({ role, session }: { role: Role; session: Session }) {
  const toast = useToast(); const [day, setDay] = React.useState(todayKarachi()); const [busy, setBusy] = React.useState(''); const [error, setError] = React.useState('');
  const kinds: [string, string, string][] = ([['doctor_counts', 'Doctor patient counts', 'doctors'], ['pharmacy_daily', 'Pharmacy daily', 'pharmacy']] as [string, string, string][])
    .filter(([k]) => role === 'hospital_admin' || (role === 'doctor' && k === 'doctor_counts') || (role === 'pharmacist' && k === 'pharmacy_daily'));
  const gen = async (kind: string, file: string) => { setBusy(kind); setError(''); try { const pdf = await api.post<Blob>('/reports/generate', { kind, day }); await downloadBlob(pdf, `${file}-${day}.pdf`); toast('Report downloaded'); } catch (e) { setError(errorText(e)); } finally { setBusy(''); } };
  return <div className="stack"><PageHead title="Reports" subtitle="Minimal personal data: no patient names."/>{error && <Banner tone="danger">{error}</Banner>}
    <Card className="stack"><Field label="Date"><input type="date" value={day} max={todayKarachi()} onChange={e => setDay(e.target.value)}/></Field>
      <Table head={['Report', 'File', '']}>{kinds.map(([k, name, file]) => <tr key={k}><td>{name}</td><td className="mono">{file}-{day}.pdf</td><td><Button icon="Download" disabled={!!busy} onClick={() => gen(k, file)}>{busy === k ? 'Generating…' : 'Download PDF'}</Button></td></tr>)}</Table>
      <small className="muted">Generated for {session.displayName}.</small></Card>
    {role === 'hospital_admin' && <AuditLog/>}</div>;
}

export function AuditLog() {
  const log = useLoad(() => api.get<AuditRow[]>('/audit'));
  return <Card className="stack"><h2>Audit log</h2><Loaded state={log}>{rows => rows.length === 0 ? <p className="muted">No activity yet.</p> :
    <Table head={['Time', 'Action', 'Record']}>{rows.slice(0, 100).map(r => <tr key={r.id}><td>{fmtDateTime(r.occurred_at)}</td><td>{label(r.action)}</td><td>{label(r.record_type)}</td></tr>)}</Table>}</Loaded></Card>;
}

export function HospitalSettings() {
  const toast = useToast(); const s = useLoad(() => api.get<Settings>('/settings')); const [f, setF] = React.useState<Settings | null>(null); const [error, setError] = React.useState('');
  React.useEffect(() => { if (s.data) setF(s.data); }, [s.data]);
  const save = async () => { if (!f) return; setError(''); try { await api.put('/settings', { bookingFeePaisa: f.booking_fee_paisa, rxValidityDays: f.rx_validity_days, subsidyBasisPoints: f.subsidy_basis_points, taxBasisPoints: f.tax_basis_points, greetingStyle: f.greeting_style }); toast('Settings saved'); s.reload(); } catch (e) { setError(errorText(e)); } };
  return <Card className="stack"><h2>Hospital settings</h2>{error && <Banner tone="danger">{error}</Banner>}<Loaded state={s}>{() => f && <form className="stack" onSubmit={e => { e.preventDefault(); save(); }}><div className="grid2">
    <Field label={`Booking fee (${pkr(f.booking_fee_paisa)})`}><input type="number" min={0} step="0.01" value={f.booking_fee_paisa / 100} onChange={e => setF({ ...f, booking_fee_paisa: Math.round(Number(e.target.value) * 100) })}/></Field>
    <Field label="Prescription validity (days, 7–180)"><input type="number" min={7} max={180} value={f.rx_validity_days} onChange={e => setF({ ...f, rx_validity_days: Number(e.target.value) })}/></Field>
    <Field label="Pharmacy subsidy (%)"><input type="number" min={0} max={100} step="0.01" value={f.subsidy_basis_points / 100} onChange={e => setF({ ...f, subsidy_basis_points: Math.round(Number(e.target.value) * 100) })}/></Field>
    <Field label="Sales tax (%)"><input type="number" min={0} max={100} step="0.01" value={f.tax_basis_points / 100} onChange={e => setF({ ...f, tax_basis_points: Math.round(Number(e.target.value) * 100) })}/></Field></div>
    <div className="row end"><Button kind="primary">Save settings</Button></div></form>}</Loaded></Card>;
}

export function BrandingSettings({ go }: { go: Go }) {
  const toast = useToast(); const b = useLoad(() => api.get<Branding>('/branding')); const [f, setF] = React.useState({ primary: '#2F6F5E', accent: '#D9BE8C', neutral: '#1E293B' }); const [error, setError] = React.useState('');
  React.useEffect(() => { if (b.data) setF({ primary: b.data.primary_hex ?? '#2F6F5E', accent: b.data.accent_hex ?? '#D9BE8C', neutral: b.data.neutral_hex ?? '#1E293B' }); }, [b.data]);
  const run = async (fn: () => Promise<void>, msg: string) => { setError(''); try { await fn(); toast(msg); setTimeout(() => location.reload(), 600); } catch (e) { setError(errorText(e)); } };
  return <div className="stack"><PageHead title="Branding"><Button icon="ArrowLeft" onClick={() => go('settings')}>Back</Button></PageHead>{error && <Banner tone="danger">{error}</Banner>}
    <Card className="stack"><h2>Colours</h2><Loaded state={b}>{() => <form className="stack" onSubmit={e => { e.preventDefault(); run(() => api.put('/branding', f), 'Theme saved'); }}><div className="grid2">
      {(['primary', 'accent', 'neutral'] as const).map(k => <Field key={k} label={label(k)}><div className="row nowrap"><input type="color" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value.toUpperCase() })}/><input className="mono" pattern="#[0-9A-Fa-f]{6}" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}/></div></Field>)}</div>
      <div className="row end"><Button type="button" onClick={() => run(() => api.post('/branding/reset'), 'Theme reset')}>Reset to defaults</Button><Button kind="primary">Save theme</Button></div></form>}</Loaded></Card>
    <Card><p className="muted">Logo upload is not available yet.</p></Card></div>;
}
