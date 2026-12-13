'use client';
import React from 'react';
import { Banner, Button, Card, Field, PageHead, Table, Tag } from '../components/ui/ui';
import { api } from './api';
import type { Batch, InvMedicine, Order, OrderDetail } from './api';
import { Empty, Loaded, errorText, expiryState, fmtDateTime, fmtMonth, label, pkr, useLoad, useToast } from './common';

export function Dispensing() {
  const toast = useToast();
  const queue = useLoad(() => api.get<Order[]>('/pharmacy/queue'));
  const [order, setOrder] = React.useState<OrderDetail | null>(null);
  const [lookup, setLookup] = React.useState(''); const [scan, setScan] = React.useState(''); const [scanMsg, setScanMsg] = React.useState<{ text: string; tone: string } | null>(null);
  const [challenge, setChallenge] = React.useState(''); const [otp, setOtp] = React.useState(''); const [busy, setBusy] = React.useState(false); const [error, setError] = React.useState('');
  const scanRef = React.useRef<HTMLInputElement>(null);
  const act = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); } };
  const open = (id: string) => act(async () => { setOrder(await api.get<OrderDetail>('/pharmacy/orders/' + id)); setChallenge(''); setOtp(''); setScanMsg(null); });
  const refresh = async () => { if (order) setOrder(await api.get<OrderDetail>('/pharmacy/orders/' + order.order.id)); queue.reload(); };
  const find = () => act(async () => { const o = await api.post<OrderDetail>('/pharmacy/prescriptions/lookup', { code: lookup.trim().toUpperCase() }); setOrder(o); setChallenge(''); setOtp(''); setLookup(''); });
  const doScan = () => act(async () => {
    const code = scan.trim().toUpperCase(); setScan(''); if (!code || !order) return;
    try { const r = await api.post<{ result: string; lineId: string }>(`/orders/${order.order.id}/scan`, { code });
      setScanMsg(r.result === 'expired' ? { text: `Batch ${code} has expired. Payment is blocked.`, tone: 'danger' } : r.result === 'valid' ? { text: `Batch ${code} is valid.`, tone: 'ok' } : { text: `Batch ${code}: ${label(r.result)}.`, tone: 'warn' });
    } catch { setScanMsg({ text: `Batch ${code} was not found in stock or on this prescription.`, tone: 'danger' }); }
    await refresh(); scanRef.current?.focus();
  });
  const replace = (lineId: string) => act(async () => { await api.post(`/orders/${order?.order.id}/replace-batch`, { lineId }); toast('Batch replaced'); await refresh(); });
  const hold = (h: boolean) => act(async () => { await api.post(`/orders/${order?.order.id}/hold`, { hold: h }); toast(h ? 'Order on hold' : 'Order released'); await refresh(); });
  const sendCode = () => act(async () => { const r = await api.post<{ challengeId: string }>(`/orders/${order?.order.id}/otp/send`); setChallenge(r.challengeId); toast('Code sent to the patient'); });
  const dispense = () => act(async () => {
    if (!order) return; const quantities = Object.fromEntries(order.lines.filter(l => l.quantity > l.dispensed).map(l => [l.lineId, l.quantity - l.dispensed]));
    const r = await api.post<{ ok: boolean; sale?: { net_paisa: number } }>(`/orders/${order.order.id}/dispense`, { challengeId: challenge, code: otp, requestKey: crypto.randomUUID(), quantities });
    toast(`Dispensed · ${pkr(r.sale?.net_paisa)}`); setChallenge(''); setOtp(''); await refresh();
  });
  const pending = order ? order.lines.filter(l => l.quantity > l.dispensed) : [];
  const blocked = pending.some(l => l.expired), noBatch = pending.some(l => !l.batch), done = order?.order.status === 'dispensed', held = order?.order.status === 'held';
  const reason = done ? 'Already dispensed' : held ? 'Order is on hold' : blocked ? 'Replace the expired batch to continue' : noBatch ? 'Scan a batch for every line' : challenge ? (otp.length === 6 ? '' : 'Enter the six-digit code') : 'Send the collection code to the patient';
  return <div className="stack"><PageHead title="Pharmacy dispensing" subtitle="Verify prescriptions, scan batches and dispense medicines safely."/>
    {error && <Banner tone="danger">{error}</Banner>}
    <div className="split pharmacy-split">
      <Card className="stack"><h2>Prescription queue</h2>
        <form className="row" onSubmit={e => { e.preventDefault(); find(); }}><Field label="Prescription ID"><input className="mono" placeholder="RX-XXXX-XXXX" value={lookup} onChange={e => setLookup(e.target.value.toUpperCase())}/></Field><Button disabled={busy || !lookup}>Find</Button></form>
        <div className="separator"/>
        <Loaded state={queue}>{rows => rows.length === 0 ? <p className="muted">No prescriptions waiting.</p> : <div className="queue-list">{rows.map(q => <button key={q.id} className={'queue-item ' + (order?.order.id === q.id ? 'selected' : '')} onClick={() => open(q.id)}>
          <div className="row between"><small className="mono">{q.token}</small><Tag>{label(q.status)}</Tag></div><small>{fmtDateTime(q.created_at)}</small>{q.priority && <Tag tone="warn">Priority</Tag>}</button>)}</div>}</Loaded>
      </Card>
      {!order ? <Empty title="No prescription selected" text="Choose a prescription from the queue or enter its ID."/> :
        <Card className="stack"><div className="row between"><div><small>Prescription ID</small><div className="mono rx-id">{order.code}</div><small>Token {order.order.token} · valid until {fmtDateTime(order.validUntil)}</small></div><Tag>{label(order.order.status)}</Tag></div>
          {blocked && <Banner tone="danger">Expired batch. Dispensing is blocked until the batch is replaced.</Banner>}
          <form className="row" onSubmit={e => { e.preventDefault(); doScan(); }}><Field label="Scan batch"><input ref={scanRef} className="mono" value={scan} onChange={e => setScan(e.target.value)} disabled={done}/></Field><Button disabled={busy || done}>Check</Button></form>
          {scanMsg && <Banner tone={scanMsg.tone}>{scanMsg.text}</Banner>}
          <Table head={['Medicine', 'Dose', 'Batch', 'Expiry', 'Quantity', 'Line total', '']}>{order.lines.map(l => { const total = l.batch ? l.batch.unit_price_paisa * (l.quantity - l.dispensed) : 0; return <tr key={l.lineId} className={l.expired ? 'danger' : ''}>
            <td>{l.medicine}<br/><small>{l.frequency} · {l.duration}</small></td><td>{l.dose}</td><td className="mono">{l.batch?.batch_no ?? '—'}</td>
            <td>{l.batch ? <>{fmtMonth(l.batch.expiry_month)} {l.expired ? <Tag tone="danger">Expired</Tag> : expiryState(l.batch.expiry_month) === 'soon' && <Tag tone="warn">Expires soon</Tag>}</> : '—'}</td>
            <td>{l.dispensed}/{l.quantity}</td><td>{l.expired ? 'Blocked' : l.batch ? pkr(total) : '—'}</td>
            <td>{l.expired && !done && <Button onClick={() => replace(l.lineId)} disabled={busy}>Replace batch</Button>}</td></tr>; })}</Table>
          <p>Subtotal (before subsidy and tax): <strong>{pkr(pending.filter(l => !l.expired && l.batch).reduce((s, l) => s + (l.batch?.unit_price_paisa ?? 0) * (l.quantity - l.dispensed), 0))}</strong> <small className="muted">Final total is calculated by the server.</small></p>
          {!done && <div className="stack">
            <div className="row"><Button disabled={busy || blocked || noBatch || held} onClick={sendCode}>{challenge ? 'Resend collection code' : 'Send collection code'}</Button><Button disabled={busy} onClick={() => hold(!held)}>{held ? 'Release hold' : 'Put on hold'}</Button></div>
            {challenge && <Field label="Patient's six-digit code"><input inputMode="numeric" maxLength={6} className="mono" value={otp} disabled={blocked} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}/></Field>}
            <Button kind="primary" disabled={busy || !!reason} onClick={dispense}>Confirm and dispense</Button>{reason && <small className="muted">{reason}</small>}</div>}
        </Card>}
    </div></div>;
}

export function Inventory() {
  const toast = useToast();
  const inv = useLoad(() => api.get<{ medicines: InvMedicine[]; batches: Batch[] }>('/pharmacy/inventory'));
  const [med, setMed] = React.useState({ genericName: '', brandName: '', strength: '' });
  const [batch, setBatch] = React.useState({ medicineId: '', batchNo: '', expiryMonth: '', quantity: 0, shelf: '', price: '' });
  const [error, setError] = React.useState('');
  const run = async (fn: () => Promise<void>) => { setError(''); try { await fn(); inv.reload(); } catch (e) { setError(errorText(e)); } };
  const name = (id: string) => { const m = inv.data?.medicines.find(x => x.id === id); return m ? `${m.generic_name}${m.brand_name ? ` (${m.brand_name})` : ''} ${m.strength}` : '—'; };
  return <div className="stack"><PageHead title="Inventory"/>{error && <Banner tone="danger">{error}</Banner>}
    <Loaded state={inv}>{({ medicines, batches }) => <>
      <Card className="stack"><h2>Stock batches</h2>{batches.length === 0 ? <p className="muted">No stock yet. Add a medicine, then add its batches.</p> :
        <Table head={['Medicine', 'Batch', 'Expiry', 'On hand', 'Shelf', 'Unit price']}>{batches.map(b => { const st = expiryState(b.expiry_month); return <tr key={b.id} className={st === 'expired' ? 'danger' : ''}><td>{name(b.medicine_id)}</td><td className="mono">{b.batch_no}</td>
          <td>{fmtMonth(b.expiry_month)} {st === 'expired' ? <Tag tone="danger">Expired</Tag> : st === 'soon' && <Tag tone="warn">Expires soon</Tag>}</td><td>{b.quantity_on_hand}</td><td>{b.shelf}</td><td>{pkr(b.unit_price_paisa)}</td></tr>; })}</Table>}</Card>
      <div className="grid2">
        <Card className="stack"><h2>Add medicine</h2><form className="stack" onSubmit={e => { e.preventDefault(); run(async () => { await api.post('/pharmacy/medicines', med); setMed({ genericName: '', brandName: '', strength: '' }); toast('Medicine added'); }); }}>
          <Field label="Generic name"><input required maxLength={200} value={med.genericName} onChange={e => setMed({ ...med, genericName: e.target.value })}/></Field>
          <Field label="Brand name"><input maxLength={200} value={med.brandName} onChange={e => setMed({ ...med, brandName: e.target.value })}/></Field>
          <Field label="Strength"><input maxLength={100} value={med.strength} onChange={e => setMed({ ...med, strength: e.target.value })} placeholder="5 mg"/></Field><Button kind="primary">Add medicine</Button></form></Card>
        <Card className="stack"><h2>Add stock batch</h2>{medicines.length === 0 ? <p className="muted">Add a medicine first.</p> : <form className="stack" onSubmit={e => { e.preventDefault(); run(async () => {
          await api.post('/pharmacy/stock-batches', { medicineId: batch.medicineId, batchNo: batch.batchNo.trim().toUpperCase(), expiryMonth: batch.expiryMonth, quantity: Number(batch.quantity), shelf: batch.shelf, unitPricePaisa: Math.round(Number(batch.price) * 100) });
          setBatch({ medicineId: '', batchNo: '', expiryMonth: '', quantity: 0, shelf: '', price: '' }); toast('Batch added'); }); }}>
          <Field label="Medicine"><select required value={batch.medicineId} onChange={e => setBatch({ ...batch, medicineId: e.target.value })}><option value="">Choose</option>{medicines.map(m => <option key={m.id} value={m.id}>{name(m.id)}</option>)}</select></Field>
          <Field label="Batch number"><input required maxLength={100} className="mono" value={batch.batchNo} onChange={e => setBatch({ ...batch, batchNo: e.target.value })}/></Field>
          <Field label="Expiry month"><input required type="month" value={batch.expiryMonth} onChange={e => setBatch({ ...batch, expiryMonth: e.target.value })}/></Field>
          <Field label="Quantity"><input required type="number" min={0} max={10000000} value={batch.quantity} onChange={e => setBatch({ ...batch, quantity: Number(e.target.value) })}/></Field>
          <Field label="Shelf"><input required maxLength={100} value={batch.shelf} onChange={e => setBatch({ ...batch, shelf: e.target.value })}/></Field>
          <Field label="Unit price (PKR)"><input required type="number" min={0} step="0.01" value={batch.price} onChange={e => setBatch({ ...batch, price: e.target.value })}/></Field><Button kind="primary">Add batch</Button></form>}</Card>
      </div>
      <Card className="stack"><h2>Medicines</h2>{medicines.length === 0 ? <p className="muted">No medicines yet.</p> : <Table head={['Generic', 'Brand', 'Strength', 'Status']}>{medicines.map(m => <tr key={m.id}><td>{m.generic_name}</td><td>{m.brand_name}</td><td>{m.strength}</td><td><Tag>{m.active ? 'Active' : 'Inactive'}</Tag></td></tr>)}</Table>}</Card>
    </>}</Loaded></div>;
}
