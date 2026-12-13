'use client';
import React from 'react';
import { Banner, Button, Card, Field, PageHead, Summary, Table, Tag } from '../components/ui/ui';
import { Qr } from '../features/patient';
import { api, ApiError } from './api';
import type { Appointment, Doctor, Medicine, Patient, Prescription, Role, RxItem, Session, Slot } from './api';
import { Empty, Loaded, errorText, fmtDate, fmtDateTime, fmtTime, label, maskMrn, pkr, useLoad, useToast } from './common';
import type { Go } from './common';

const upcoming = (a: Appointment) => a.status === 'booked' && Date.parse(a.start_at) > Date.now() - 150 * 60000;
const callOpen = (a: Appointment) => a.status === 'booked' && Date.now() >= Date.parse(a.start_at) - 10 * 60000 && Date.now() <= Date.parse(a.start_at) + 150 * 60000;
const useDoctors = () => useLoad(() => api.get<Doctor[]>('/doctors'));
const doctorName = (list: Doctor[] | null, id: string) => list?.find(d => d.id === id)?.display_name ?? 'Doctor';

// ---------------------------------------------------------------- Patient
type Home = { profile: { displayName: string; mrn: string }; appointments: Appointment[]; prescriptions: { id: string; status: string; validUntil: string; code?: string }[] };
export function PatientHome({ session, go }: { session: Session; go: Go }) {
  const home = useLoad(() => api.get<Home>('/patient/home')); const doctors = useDoctors();
  const hour = Number(new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Karachi' }));
  return <div className="stack"><PageHead title={`${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, ${session.displayName}`} subtitle="Your appointments and prescriptions"><Button kind="primary" icon="Plus" onClick={() => go('book')}>Book an appointment</Button></PageHead>
    <Loaded state={home}>{h => { const next = h.appointments.filter(upcoming).sort((a, b) => a.start_at.localeCompare(b.start_at)); return <>
      <Card className="stack"><h2>Upcoming appointments</h2>{next.length === 0 ? <p className="muted">No upcoming appointments. Book one when you need to see a doctor.</p> :
        <Table head={['Doctor', 'Date and time', 'Location', 'Fee', '']}>{next.map(a => <tr key={a.id}><td>{doctorName(doctors.data, a.doctor_id)}</td><td>{fmtDateTime(a.start_at)}</td><td>{a.location}</td><td>{pkr(a.fee_paisa)}</td>
          <td>{callOpen(a) && <Button icon="Video" onClick={() => go(`appointments/${a.id}/call`)}>Join video call</Button>}</td></tr>)}</Table>}</Card>
      <Card className="stack"><h2>Latest prescriptions</h2>{h.prescriptions.length === 0 ? <p className="muted">No prescriptions yet.</p> :
        <Table head={['Status', 'Valid until', '']}>{h.prescriptions.map(r => <tr key={r.id}><td><Tag>{label(r.status)}</Tag></td><td>{fmtDate(r.validUntil)}</td><td><Button onClick={() => go('prescriptions/' + r.id)}>View digital prescription</Button></td></tr>)}</Table>}</Card>
      <Card><small className="muted">Medical record number {maskMrn(h.profile.mrn)}</small></Card></>; }}</Loaded></div>;
}

const mondayOf = (d: Date) => { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x; };
export function Booking({ go }: { go: Go }) {
  const doctors = useDoctors(); const toast = useToast();
  const [doctorId, setDoctorId] = React.useState(''); const [week, setWeek] = React.useState(() => mondayOf(new Date()));
  const [pick, setPick] = React.useState<Slot | null>(null); const [busy, setBusy] = React.useState(false); const [error, setError] = React.useState('');
  const weekStart = week.toISOString().slice(0, 10);
  const slots = useLoad(() => doctorId ? api.get<Slot[]>(`/doctors/${doctorId}/slots?weekStart=${weekStart}`) : Promise.resolve([] as Slot[]), [doctorId, weekStart]);
  const shift = (n: number) => { const w = new Date(week); w.setUTCDate(w.getUTCDate() + 7 * n); setWeek(w); setPick(null); };
  const book = async () => {
    if (!pick) return; setBusy(true); setError('');
    try { await api.post('/appointments', { doctorId, startAt: pick.startAt, location: pick.location }); toast('Appointment booked'); go('home'); }
    catch (e) { setError(e instanceof ApiError && e.status === 409 ? 'That slot was just booked. Choose another time.' : errorText(e)); slots.reload(); setPick(null); } finally { setBusy(false); }
  };
  const byDay = (list: Slot[]) => list.filter(s => Date.parse(s.startAt) > Date.now()).reduce<Record<string, Slot[]>>((acc, s) => { const k = fmtDate(s.startAt); (acc[k] ||= []).push(s); return acc; }, {});
  return <div className="stack"><PageHead title="Book an appointment"/>
    <Loaded state={doctors}>{list => list.filter(d => d.active).length === 0 ? <Empty title="No doctors available" text="This hospital has not added doctors yet."/> :
      <Card className="stack"><Field label="Doctor"><select value={doctorId} onChange={e => { setDoctorId(e.target.value); setPick(null); }}><option value="">Choose a doctor</option>
        {list.filter(d => d.active).map(d => <option key={d.id} value={d.id}>{d.display_name} · {d.speciality} · {d.grade}</option>)}</select></Field></Card>}</Loaded>
    {doctorId && <Card className="stack"><div className="row between"><Button icon="ChevronLeft" disabled={mondayOf(new Date()) >= week} onClick={() => shift(-1)}>Previous week</Button><strong>Week of {fmtDate(weekStart)}</strong><Button onClick={() => shift(1)}>Next week</Button></div>
      {error && <Banner tone="danger">{error}</Banner>}
      <Loaded state={slots}>{list => { const days = byDay(list); return Object.keys(days).length === 0 ? <p className="muted">No free slots this week. Try the next week.</p> :
        <div className="stack">{Object.entries(days).map(([day, s]) => <div key={day}><h3>{day}</h3><div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>{s.map(x => <Button key={x.startAt + x.location} kind={pick === x ? 'primary' : ''} onClick={() => setPick(x)}>{fmtTime(x.startAt)} · {x.location}</Button>)}</div></div>)}</div>; }}</Loaded>
      <div className="row end"><Button kind="primary" disabled={!pick || busy} onClick={book}>{busy ? 'Booking…' : pick ? `Confirm ${fmtDateTime(pick.startAt)}` : 'Choose a time'}</Button></div></Card>}
  </div>;
}

export function PatientAppointments({ go }: { go: Go }) {
  const list = useLoad(() => api.get<Appointment[]>('/appointments')); const doctors = useDoctors(); const toast = useToast();
  const cancel = async (a: Appointment) => { if (!confirm('Cancel this appointment?')) return; try { await api.post(`/appointments/${a.id}/cancel`); toast('Appointment cancelled'); list.reload(); } catch (e) { toast(errorText(e)); } };
  return <div className="stack"><PageHead title="Appointments"><Button kind="primary" icon="Plus" onClick={() => go('book')}>Book an appointment</Button></PageHead>
    <Loaded state={list}>{rows => rows.length === 0 ? <Empty title="No appointments yet" text="Your booked and past appointments appear here."/> :
      <Card><Table head={['Doctor', 'Date and time', 'Location', 'Status', '']}>{[...rows].sort((a, b) => b.start_at.localeCompare(a.start_at)).map(a => <tr key={a.id}><td>{doctorName(doctors.data, a.doctor_id)}</td><td>{fmtDateTime(a.start_at)}</td><td>{a.location}</td><td><Tag>{label(a.status)}</Tag></td>
        <td className="row">{callOpen(a) && <Button icon="Video" onClick={() => go(`appointments/${a.id}/call`)}>Join</Button>}{a.status === 'booked' && Date.parse(a.start_at) > Date.now() && <Button onClick={() => cancel(a)}>Cancel</Button>}</td></tr>)}</Table></Card>}</Loaded></div>;
}

// ---------------------------------------------------------------- Prescriptions (patient and doctor)
export function PrescriptionList({ role, go }: { role: Role; go: Go }) {
  const list = useLoad(() => api.get<Prescription[]>('/prescriptions'));
  return <div className="stack"><PageHead title="Prescriptions"/>
    <Loaded state={list}>{rows => rows.length === 0 ? <Empty title="No prescriptions yet" text={role === 'doctor' ? 'Prescriptions you write during consultations appear here.' : 'Prescriptions from your doctor appear here.'}/> :
      <Card><Table head={['Prescription', 'Issued', 'Valid until', 'Status', '']}>{rows.map(r => <tr key={r.id}><td className="mono">{r.code}</td><td>{fmtDate(r.issued_at)}</td><td>{fmtDate(r.valid_until)}</td><td><Tag>{label(r.status)}</Tag></td>
        <td><Button onClick={() => go(r.status === 'draft' ? 'consult/' + r.appointment_id : 'prescriptions/' + r.id)}>{r.status === 'draft' ? 'Continue draft' : 'View digital prescription'}</Button></td></tr>)}</Table></Card>}</Loaded></div>;
}

type RxDetail = { prescription: Prescription; items: (RxItem & { medicine?: string })[] };
export function PrescriptionDetail({ id, go }: { id: string; go: Go }) {
  const rx = useLoad(() => api.get<RxDetail>('/prescriptions/' + id), [id]);
  return <div className="stack"><PageHead title="Digital prescription"><Button icon="ArrowLeft" onClick={() => go('prescriptions')}>Back</Button><Button icon="Download" onClick={() => window.print()}>Print</Button></PageHead>
    <Loaded state={rx}>{({ prescription: r, items }) => <Card className="stack">
      <div className="row between"><div><small>Prescription ID</small><div className="mono rx-id">{r.code}</div><Tag>{label(r.status)}</Tag></div>{r.status !== 'draft' && <Qr code={r.code}/>}</div>
      <p>Issued {fmtDate(r.issued_at)} · Valid until <strong>{fmtDate(r.valid_until)}</strong></p>
      <Table head={['Medicine', 'Dose', 'Frequency', 'Duration', 'Quantity']}>{items.map(i => <tr key={i.id}><td>{i.medicine ?? 'Medicine'}</td><td>{i.dose}</td><td>{i.frequency}</td><td>{i.duration}</td><td>{i.quantity}</td></tr>)}</Table>
      {r.note && <p>{r.note}</p>}<small className="muted">Show this code at the hospital pharmacy. You will confirm collection with a code sent to your email.</small>
    </Card>}</Loaded></div>;
}

// ---------------------------------------------------------------- Video call (S8)
export function CallRoom({ appointmentId, go, role }: { appointmentId: string; go: Go; role: Role }) {
  const call = useLoad(() => api.get<{ roomToken: string; closesAt: string }>(`/appointments/${appointmentId}/call`), [appointmentId]);
  const back = () => go(role === 'doctor' ? 'consult/' + appointmentId : 'appointments');
  return <div className="stack"><PageHead title="Video consultation"><Button icon="ArrowLeft" onClick={back}>Back</Button></PageHead>
    <Loaded state={call}>{c => <Card className="stack"><iframe title="Video consultation" src={`https://meet.jit.si/caresync-${c.roomToken}`} allow="camera; microphone; fullscreen; display-capture" style={{ width: '100%', height: '70vh', border: 0, borderRadius: 12 }}/>
      <small className="muted">The room closes at {fmtTime(c.closesAt)}.</small></Card>}</Loaded></div>;
}

// ---------------------------------------------------------------- Doctor
export function DoctorDashboard({ go }: { go: Go }) {
  const stats = useLoad(() => api.get<{ seen: number; booked: number; noShows: number }>('/doctor/dashboard'));
  return <div className="stack"><PageHead title="Dashboard" subtitle="Today's consultations"/>
    <div className="grid4"><Loaded state={stats}>{s => <><Summary label="Booked today" value={s.booked} note="Appointments"/><Summary label="Seen" value={s.seen} note="Completed today"/><Summary label="No-shows" value={s.noShows} note="Today"/></>}</Loaded></div>
    <DoctorAppointments go={go} embedded/></div>;
}
export function DoctorAppointments({ go, embedded }: { go: Go; embedded?: boolean }) {
  const list = useLoad(() => api.get<Appointment[]>('/appointments')); const patients = useLoad(() => api.get<Patient[]>('/doctor/patients'));
  const name = (id: string) => patients.data?.find(p => p.id === id)?.display_name ?? 'Patient';
  return <div className="stack">{!embedded && <PageHead title="Consultations"/>}
    <Loaded state={list}>{rows => { const next = rows.filter(upcoming).sort((a, b) => a.start_at.localeCompare(b.start_at)); return next.length === 0 ? <Empty title="No upcoming consultations" text="Booked appointments appear here."/> :
      <Card className="stack"><h2>Upcoming consultations</h2><Table head={['Patient', 'Date and time', 'Location', '']}>{next.map(a => <tr key={a.id}><td>{name(a.patient_id)}</td><td>{fmtDateTime(a.start_at)}</td><td>{a.location}</td>
        <td className="row"><Button kind="primary" onClick={() => go('consult/' + a.id)}>Start consultation</Button>{callOpen(a) && <Button icon="Video" onClick={() => go(`appointments/${a.id}/call`)}>Video</Button>}</td></tr>)}</Table></Card>; }}</Loaded></div>;
}
export function DoctorPatients() {
  const list = useLoad(() => api.get<Patient[]>('/doctor/patients'));
  return <div className="stack"><PageHead title="Patients"/><Loaded state={list}>{rows => rows.length === 0 ? <Empty title="No patients yet" text="Patients who book with you appear here."/> :
    <Card><Table head={['Patient', 'MRN', 'Allergies']}>{rows.map(p => <tr key={p.id}><td>{p.display_name}</td><td className="mono">{maskMrn(p.mrn)}</td><td>{Array.isArray(p.allergies) && p.allergies.length ? p.allergies.join(', ') : 'None recorded'}</td></tr>)}</Table></Card>}</Loaded></div>;
}

type Conflict = { kind: string; left_name: string; right_name: string };
type Line = { medicineId: string; dose: string; frequency: string; duration: string; quantity: number };
const blank: Line = { medicineId: '', dose: '', frequency: '', duration: '', quantity: 1 };
export function Consultation({ appointmentId, go }: { appointmentId: string; go: Go }) {
  const toast = useToast();
  const consult = useLoad(() => api.get<{ appointment: Appointment; patient: Patient }>(`/doctor/consultations/${appointmentId}`), [appointmentId]);
  const patients = useLoad(() => api.get<Patient[]>('/doctor/patients')); const meds = useLoad(() => api.get<Medicine[]>('/medicines'));
  const [rx, setRx] = React.useState<Prescription | null>(null); const [lines, setLines] = React.useState<Line[]>([{ ...blank }]); const [note, setNote] = React.useState('');
  const [conflicts, setConflicts] = React.useState<Conflict[] | null>(null); const [override, setOverride] = React.useState(''); const [busy, setBusy] = React.useState(false); const [error, setError] = React.useState('');
  React.useEffect(() => { // resume an existing draft for this appointment
    api.get<Prescription[]>('/prescriptions').then(async list => { const d = list.find(r => r.appointment_id === appointmentId); if (!d) return; setRx(d); setNote(d.note ?? '');
      const full = await api.get<{ items: RxItem[] }>('/prescriptions/' + d.id); if (full.items.length) setLines(full.items.map(i => ({ medicineId: i.medicine_id, dose: i.dose, frequency: i.frequency, duration: i.duration, quantity: i.quantity }))); }).catch(() => undefined);
  }, [appointmentId]);
  const act = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); } };
  const start = () => act(async () => { setRx(await api.post<Prescription>('/prescriptions/drafts', { appointmentId })); });
  const valid = lines.filter(l => l.medicineId && l.dose && l.frequency && l.duration && l.quantity > 0);
  const save = async (): Promise<Prescription> => { if (!rx) throw new Error('No draft'); const r = await api.put<Prescription>(`/prescriptions/${rx.id}/draft`, { version: rx.version, items: valid, note }); setRx(r); return r; };
  const check = () => act(async () => { const r = await save(); setConflicts(await api.post<Conflict[]>(`/prescriptions/${r.id}/check`)); toast('Draft saved'); });
  const issue = () => act(async () => { const r = await save(); await api.post(`/prescriptions/${r.id}/issue`, override.trim() ? { version: r.version, overrideReason: override.trim() } : { version: r.version }); toast('Prescription issued'); go('prescriptions/' + r.id); });
  const complete = () => act(async () => { await api.post(`/doctor/consultations/${appointmentId}/complete`); toast('Consultation completed'); go('dashboard'); });
  const set = (i: number, k: keyof Line, v: string) => setLines(lines.map((l, j) => j === i ? { ...l, [k]: k === 'quantity' ? Math.max(1, Number(v) || 1) : v } : l));
  return <div className="stack"><PageHead title="Consultation">{rx && <span className="mono rx-id">{rx.code}</span>}</PageHead>
    <Loaded state={consult}>{({ appointment: a, patient: p }) => <Card className="stack"><div className="row between"><div><h2>{patients.data?.find(x => x.id === p.id)?.display_name ?? 'Patient'}</h2><p>MRN {maskMrn(p.mrn)} · {fmtDateTime(a.start_at)} · {a.location}</p></div><Tag>{label(a.status)}</Tag></div>
      {Array.isArray(p.allergies) && p.allergies.length > 0 && <Banner tone="warn">Allergy alert: {p.allergies.join(', ')}</Banner>}</Card>}</Loaded>
    {error && <Banner tone="danger">{error}</Banner>}
    {!rx ? <Card className="stack"><p>Start a prescription for this consultation.</p><div className="row"><Button kind="primary" disabled={busy || consult.data?.appointment.status !== 'booked'} onClick={start}>Start prescription</Button><Button disabled={busy} onClick={complete}>Complete without prescription</Button></div></Card> :
      rx.status !== 'draft' ? <Card className="stack"><p>This prescription has been issued.</p><Button onClick={() => go('prescriptions/' + rx.id)}>View prescription</Button><Button onClick={complete}>Complete consultation</Button></Card> :
      <Card className="stack"><h2>Prescription</h2>
        <Loaded state={meds}>{list => list.length === 0 ? <Banner tone="warn">The pharmacy has not added any medicines yet.</Banner> : <div className="stack">{lines.map((l, i) => <div key={i} className="grid2">
          <Field label="Medicine"><select value={l.medicineId} onChange={e => set(i, 'medicineId', e.target.value)}><option value="">Choose a medicine</option>{list.map(m => <option key={m.id} value={m.id}>{m.genericName}{m.brandName ? ` (${m.brandName})` : ''} {m.strength}</option>)}</select></Field>
          <Field label="Dose"><input value={l.dose} maxLength={100} onChange={e => set(i, 'dose', e.target.value)} placeholder="1 tab"/></Field>
          <Field label="Frequency"><input value={l.frequency} maxLength={100} onChange={e => set(i, 'frequency', e.target.value)} placeholder="Once daily"/></Field>
          <Field label="Duration"><input value={l.duration} maxLength={100} onChange={e => set(i, 'duration', e.target.value)} placeholder="30 days"/></Field>
          <Field label="Quantity"><input type="number" min={1} max={10000} value={l.quantity} onChange={e => set(i, 'quantity', e.target.value)}/></Field>
          <div className="row end"><Button onClick={() => setLines(lines.length > 1 ? lines.filter((_, j) => j !== i) : [{ ...blank }])}>Remove</Button></div></div>)}
          <Button icon="Plus" onClick={() => setLines([...lines, { ...blank }])}>Add medicine</Button></div>}</Loaded>
        <Field label="Note for patient"><textarea maxLength={4000} value={note} onChange={e => setNote(e.target.value)}/></Field>
        {conflicts && (conflicts.length === 0 ? <Banner>No allergy or interaction alerts.</Banner> : <Banner tone="danger">{conflicts.map(c => `${label(c.kind)}: ${c.left_name} + ${c.right_name}`).join('; ')}. A documented override is required to issue.</Banner>)}
        {conflicts && conflicts.length > 0 && <Field label="Override reason (at least 10 characters)"><textarea maxLength={1000} value={override} onChange={e => setOverride(e.target.value)}/></Field>}
        <div className="row end"><Button disabled={busy || valid.length === 0} onClick={check}>Save and check</Button><Button kind="primary" disabled={busy || valid.length === 0 || conflicts === null} onClick={issue}>Issue prescription</Button></div>
        {conflicts === null && <small className="muted">Save and check the prescription before issuing it.</small>}
      </Card>}
  </div>;
}
