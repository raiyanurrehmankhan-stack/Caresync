import React from 'react';
import { CareSyncLogo } from '../components/brand/caresync-logo';
import { Button, Card, Field, HospitalLogo, Icon, PageHead, Table, Banner } from '../components/ui/ui';
import { auth, otp, report, video } from '../mock/services';
import { money, localDate, totals } from '../lib/pharmacy/rules';
import type { Hospital, Role, Prescription } from '../services/types';
export class Login extends React.Component<{
    hospital: Hospital;
    staff: boolean;
    onLogin: (r: Role) => void;
}, {
    email: string;
    password: string;
    role: Role;
    show: boolean;
    step: number;
    digits: string[];
    error: string;
    attempts: number;
    lockUntil: number;
    issuedAt: number;
}> {
    state = { email: '', password: '', role: 'doctor' as Role, show: false, step: 1, digits: ['', '', '', '', '', ''], error: '', attempts: 0, lockUntil: 0, issuedAt: 0 };
    signIn = () => { const { email, password, role, attempts, lockUntil } = this.state; if (Date.now() < lockUntil) {
        this.setState({ error: 'Too many attempts. Try again in 15 minutes.' });
        return;
    } if (!auth.verify(email, password, this.props.staff ? role : 'patient')) {
        this.setState({ attempts: attempts + 1, error: attempts >= 4 ? 'Too many attempts. Try again in 15 minutes.' : 'Email or password is incorrect.', lockUntil: attempts >= 4 ? Date.now() + 900000 : 0 });
        return;
    } this.setState({ step: 2, error: '', issuedAt: Date.now(), attempts: 0 }); };
    verify = () => { if (Date.now() - this.state.issuedAt > 300000) {
        this.setState({ error: 'That code has expired. Request a new code.' });
        return;
    } if (!otp.verify(this.state.digits.join(''))) {
        this.setState({ error: 'That code is not correct. Check the code and try again.' });
        return;
    } this.props.onLogin(this.props.staff ? this.state.role : 'patient'); };
    setDigit = (i: number, value: string) => { const d = value.replace(/\D/g, ''); this.setState(s => { const digits = [...s.digits]; digits[i] = d.slice(-1); return { digits }; }); if (d && i < 5)
        document.getElementById('otp-' + (i + 1))?.focus(); };
    render() { const { hospital, staff } = this.props, { email, password, role, show, step, digits, error } = this.state; return <div className="auth-page"><div><Card className="auth-card"><div className="auth-brand"><HospitalLogo hospital={hospital} size={64}/><h1>{hospital.name}</h1><p>Hospital Management System</p></div><div className="separator"/>{step === 1 ? <form className="stack" onSubmit={e => { e.preventDefault(); this.signIn(); }}><h2>Sign in to your account</h2>{staff && <Field label="Demo staff role"><select value={role} onChange={e => this.setState({ role: e.target.value as Role })}><option value="doctor">Doctor</option><option value="pharmacist">Pharmacist</option><option value="hospital_admin">Hospital admin</option></select></Field>}<Field label="Email address"><input type="email" required autoComplete="email" value={email} onChange={e => this.setState({ email: e.target.value })} placeholder="name@example.com"/></Field><Field label="Password"><div className="row nowrap"><input required type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => this.setState({ password: e.target.value })}/><Button type="button" icon={show ? 'EyeOff' : 'Eye'} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => this.setState({ show: !show })}/></div></Field><button className="link" type="button" onClick={() => this.setState({ error: 'If an account exists, a reset message will be sent (mock).' })}>Forgot password?</button>{error && <Banner tone="danger">{error}</Banner>}<Button kind="primary" type="submit" className="full">Sign in</Button><small>Demo only: any valid email, password demo1234.</small><div className="separator"/><small>{staff ? 'Staff login. Authorised personnel only.' : 'Patient sign in'}</small></form> : <form className="stack" onSubmit={e => { e.preventDefault(); this.verify(); }}><h2>Two-factor authentication</h2><p>{staff ? 'Enter the 6-digit code from your authenticator app' : 'Enter the 6-digit code sent to your mobile'}</p><div className="otp-boxes" onPaste={e => { const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); e.preventDefault(); this.setState({ digits: Array.from({ length: 6 }, (_, i) => text[i] || '') }); }}>{digits.map((d, i) => <input className="input" key={i} id={'otp-' + i} aria-label={'Digit ' + (i + 1)} inputMode="numeric" value={d} maxLength={1} onChange={e => this.setDigit(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !d && i > 0)
        document.getElementById('otp-' + (i - 1))?.focus(); }}/>)}</div>{error && <Banner tone="danger">{error}</Banner>}<Button kind="primary" type="submit" className="full">Verify</Button><button className="link" type="button" onClick={() => this.setState({ step: 1, error: '', digits: ['', '', '', '', '', ''] })}>Back to sign in</button><small>Security verification required. Demo: any six digits.</small></form>}</Card><div className="auth-footer"><CareSyncLogo size={16} variant="powered"/></div></div></div>; }
}
export class Reports extends React.Component<{
    role: Role;
    rx: Prescription;
    hospital: Hospital;
}, {
    from: string;
    to: string;
    created: boolean;
}> {
    state = { from: '2026-12-01', to: '2026-12-12', created: false };
    render() { const { role, rx, hospital } = this.props; const { from, to, created } = this.state; const sale = rx.status === 'Dispensed'; const today = localDate(); const dates = Array.from({ length: 12 }, (_, i) => `2026-12-${String(12 - i).padStart(2, '0')}`).filter(d => d >= from && d <= to); const make = (kind: string, date: string) => { const pharmacy = kind === 'pharmacy'; const lines = [hospital.name, `Date: ${date}`, pharmacy ? 'Pharmacist: Ayesha Rehman' : 'Doctor: Dr. Asim Qureshi', pharmacy ? 'Medicine | Batch | Quantity | Total PKR' : 'Doctor | Patients seen | Appointments | No-shows', ...(pharmacy ? (sale && date === today ? rx.medicines.map(m => `${m.name} | ${m.batch} | ${m.qty} | ${money(m.total)}`) : ['No recorded mock sales for this date']) : ['Dr. Asim Qureshi | 18 | 20 | 2']), ...(pharmacy && sale && date === today ? [`Net revenue: ${money(totals(rx.medicines).net)}`] : []), `Generated: ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Karachi' })} PKT`]; report.download(`${pharmacy ? 'pharmacy' : 'doctors'}-${date}.pdf`, pharmacy ? 'Pharmacy daily report' : 'Doctor patient counts', lines); }; const cards = [{ kind: 'pharmacy', title: 'Pharmacy daily report', sub: 'Daily dispensing volumes, drug use and PKR revenue' }, { kind: 'doctors', title: 'Doctor patient counts', sub: 'Daily consultations, completed appointments and OPD numbers' }].filter(c => role === 'hospital_admin' || role === 'pharmacist' && c.kind === 'pharmacy' || role === 'doctor' && c.kind === 'doctors'); return <div className="stack"><PageHead title="Reports and analytics" subtitle="Automated clinical and financial reports"><div className="row"><Field label="From"><input type="date" value={from} onChange={e => this.setState({ from: e.target.value })}/></Field><Field label="To"><input type="date" value={to} onChange={e => this.setState({ to: e.target.value })}/></Field></div></PageHead><Banner>Reports are created automatically every night at 23:55. (Scheduled generation is mocked.)</Banner><div className="grid2">{cards.map(c => <Card key={c.kind}><h2>{c.title}</h2><p>{c.sub}</p><div className="separator"/><Table head={['Date', 'Size', 'Action']}><tr><td>{today} (Today)</td><td>{created || sale ? 'Ready' : 'Ready after 23:55'}</td><td><Button icon="Download" onClick={() => { this.setState({ created: true }); make(c.kind, today); }}>{created || sale ? 'Download PDF' : 'Create report now'}</Button></td></tr>{dates.map((date, i) => <tr key={date}><td>{new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })}</td><td>{i === 0 ? '142' : '128'} KB</td><td><Button icon="Download" onClick={() => make(c.kind, date)}>Download PDF</Button></td></tr>)}</Table>{sale && c.kind === 'pharmacy' && <div className="stack"><div className="separator"/><h3>Today’s recorded sale</h3><Table head={['Medicine', 'Batch', 'Quantity', 'Total']}>{rx.medicines.map(m => <tr key={m.batch}><td>{m.name}</td><td className="mono">{m.batch}</td><td>{m.qty}</td><td>{money(m.total)}</td></tr>)}</Table><strong>Net revenue {money(totals(rx.medicines).net)}</strong></div>}</Card>)}</div></div>; }
}
export class VideoRoom extends React.Component<{
    go: (s: string) => void;
    toast: (s: string) => void;
}, {
    muted: boolean;
    camera: boolean;
    sharing: boolean;
    ended: boolean;
    settings: boolean;
    message: string;
    messages: {
        name: string;
        text: string;
        time: string;
    }[];
    seconds: number;
}> {
    state = { muted: false, camera: true, sharing: false, ended: false, settings: false, message: '', messages: [{ name: 'Dr. Asim Qureshi', time: '16:18', text: 'Good afternoon. How have you been feeling since your last visit?' }, { name: 'Zainab Bibi', time: '16:19', text: 'My blood pressure is better. I have my latest report ready.' }], seconds: 760 };
    timer: ReturnType<typeof setInterval> | undefined;
    componentDidMount() { this.timer = setInterval(() => this.setState(s => ({ seconds: s.seconds + 1 })), 1000); video.room('appt-demo'); }
    componentWillUnmount() { clearInterval(this.timer); }
    send = () => { const message = this.state.message.trim(); if (message)
        this.setState(s => ({ messages: [...s.messages, { name: 'You', text: message, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' }) }], message: '' })); };
    render() { const { muted, camera, sharing, ended, settings, message, messages, seconds } = this.state; return ended ? <Card className="stack"><h2>Consultation ended</h2><p>Your mock consultation has finished.</p><Button onClick={() => this.props.go('home')}>Back to home</Button></Card> : <div><PageHead title="Video consultation" subtitle="Dr. Asim Qureshi. Cardiology OPD"><div className="row"><span style={{ color: 'var(--danger)' }}>Live demo</span><span className="mono">{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</span></div></PageHead><div className="video-grid"><Card><div className="video-stage"><div className="video-avatar">AQ</div><div className="self-view"><strong>{camera ? 'ZB' : '—'}</strong><span>Zainab Bibi (You)</span></div><span className="video-label">Dr. Asim Qureshi (Consultant Cardiologist)</span></div><div className="controls"><Button icon={muted ? 'MicOff' : 'Mic'} onClick={() => this.setState({ muted: !muted })}>{muted ? 'Unmute' : 'Mute'}</Button><Button icon={camera ? 'Video' : 'VideoOff'} onClick={() => this.setState({ camera: !camera })}>Camera</Button><Button icon="Monitor" onClick={() => { this.setState({ sharing: !sharing }); this.props.toast(sharing ? 'Screen share stopped (mock)' : 'Screen share started (mock)'); }}>Share screen</Button><Button icon="Settings" onClick={() => this.setState({ settings: !settings })}>Settings</Button><Button kind="destructive" icon="PhoneOff" onClick={() => { clearInterval(this.timer); this.setState({ ended: true }); }}>End call</Button></div>{settings && <Banner>Camera and microphone controls are simulated in version 1.</Banner>}<small>Calls are for this appointment only. Video provider placeholder; no live media is transmitted.</small></Card><Card className="chat"><h2>Consultation chat</h2><p>Dr. Asim Qureshi</p><div className="chat-list">{messages.map((m, i) => <div key={i} className="chat-message"><div className="row between"><strong>{m.name}</strong><small>{m.time}</small></div><p>{m.text}</p></div>)}</div><label className="upload"><Icon name="Upload"/> Share a report<input type="file" accept="application/pdf,image/png,image/jpeg" aria-label="Share a report" onChange={e => { if (e.target.files?.length)
        this.props.toast('Mock report shared; no file transmitted'); }}/></label><div className="row nowrap"><input className="input" aria-label="Message" placeholder="Type a message..." value={message} onChange={e => this.setState({ message: e.target.value })} onKeyDown={e => { if (e.key === 'Enter')
        this.send(); }}/><Button icon="Send" aria-label="Send message" kind="primary" onClick={this.send}/></div></Card></div></div>; }
}
