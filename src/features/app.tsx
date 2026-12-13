'use client';
import React from 'react';
import { CareSyncLogo } from '../components/brand/caresync-logo';
import { Button, Card, HospitalLogo, Icon, PageHead, Tag, Banner, Table } from '../components/ui/ui';
import type { IconName } from '../components/ui/ui';
import { Branding, Console, ThemeSwitch } from './console';
import { Booking, PatientHome, PrescriptionDetail } from './patient';
import { Consultation, Dashboard, Pharmacy } from './clinical';
import { Login, Reports, VideoRoom } from './other';
import { defaults, derive } from '../lib/brand/colour';
import { hospitalService, appointmentService, prescriptionService, pharmacyService, audit, report } from '../mock/services';
import type { Appointment, Hospital, Mode, Prescription, Role } from '../services/types';
import { visits } from '../mock/seed';
const nav: Record<Role, [
    string,
    string,
    IconName
][]> = { platform_owner: [], patient: [['Home', 'home', 'Home'], ['Appointments', 'appointments', 'Calendar'], ['Prescriptions', 'prescriptions', 'FileText'], ['Health Records', 'health-records', 'ClipboardList'], ['Messages', 'messages', 'MessageSquare'], ['Settings', 'settings', 'Settings']], doctor: [['Dashboard', 'dashboard', 'Home'], ['Patients', 'patients', 'Users'], ['Prescriptions', 'prescriptions', 'FileText'], ['Consultations', 'consultations', 'Stethoscope'], ['Lab Results', 'lab-results', 'FlaskConical'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']], pharmacist: [['Dispensing', 'pharmacy', 'Package'], ['Inventory', 'inventory', 'ClipboardList'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']], hospital_admin: [['Dashboard', 'dashboard', 'Home'], ['Doctors', 'doctors', 'Stethoscope'], ['Appointments', 'appointments', 'Calendar'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']] };
const roles: Role[] = ['platform_owner', 'patient', 'doctor', 'pharmacist', 'hospital_admin'];
const labels: Record<Role, string> = { platform_owner: 'Platform owner', patient: 'Patient', doctor: 'Doctor', pharmacist: 'Pharmacist', hospital_admin: 'Hospital admin' };
const names: Record<Role, string> = { platform_owner: 'Raiyan ur Rehman Khan', patient: 'Zainab Bibi', doctor: 'Dr. Asim Qureshi', pharmacist: 'Ayesha Rehman', hospital_admin: 'Admin' };
const start = (r: Role) => r === 'platform_owner' ? '/console' : '/h/meher-medical/' + (r === 'patient' ? 'home' : r === 'pharmacist' ? 'pharmacy' : 'dashboard');
const routes = (role: Role, path: string) => { if (role === 'platform_owner')
    return path === '/console' || path === '/console/hospitals/new'; const page = path.split('/').slice(3).join('/'); if (/^appointments\/[^/]+\/call$/.test(page))
    return role === 'patient' || role === 'doctor'; if (/^prescriptions\/[^/]+$/.test(page))
    return ['patient', 'doctor', 'pharmacist'].includes(role); if (/^consult\/[^/]+$/.test(page))
    return role === 'doctor'; if (page === 'settings/branding')
    return role === 'hospital_admin'; if (page === 'book')
    return role === 'patient'; return nav[role].some(n => n[1] === page); };
const newHospital: Hospital = { id: '', name: '', city: 'Karachi', status: 'Setting up', doctors: 0, plan: 'Starter', symbol: 'initial', brand: { ...defaults }, appointments: 0, prescriptions: 0 };
type State = {
    role: Role | null;
    route: string;
    mode: Mode;
    hospitals: Hospital[];
    rx: Prescription;
    appointment: Appointment;
    toast: string;
    menu: boolean;
    idle: boolean;
    ownerPreview: Hospital | null;
    tenant: string;
};
export default class App extends React.Component<{
    initialPath?: string;
    preview?: boolean;
}, State> {
    state: State = { role: 'platform_owner', route: this.props.initialPath || '/console', mode: 'light', hospitals: hospitalService.list(), rx: prescriptionService.get(), appointment: { id: 'appt-demo', doctor: 'Dr. Asim Qureshi', date: 'Today', time: '16:30', location: 'OPD Wing B' }, toast: '', menu: false, idle: false, ownerPreview: null, tenant: 'meher-medical' };
    toastTimer: ReturnType<typeof setTimeout> | undefined;
    idleTimer: ReturnType<typeof setInterval> | undefined;
    lastActivity = Date.now();
    componentDidMount() { const path = this.props.preview ? location.hash.slice(1) : location.pathname; let mode: Mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; try {
        mode = (localStorage.getItem('caresync-theme') as Mode) || mode;
    }
    catch { /* theme storage unavailable */ } if (path && path !== '/')
        this.setState({ route: path, mode, role: /\/(staff-login|login)$/.test(path) ? null : 'platform_owner' }, () => this.applyTheme());
    else
        this.setState({ mode }, () => this.applyTheme()); window.addEventListener('popstate', this.pop); if (this.props.preview)
        window.addEventListener('hashchange', this.pop); ['pointerdown', 'keydown'].forEach(x => document.addEventListener(x, this.activity)); this.idleTimer = setInterval(() => { const { role, idle } = this.state; if (!role || role === 'platform_owner')
        return; const max = (role === 'patient' ? 30 : 15) * 60000, elapsed = Date.now() - this.lastActivity; if (elapsed >= max) {
        this.signOut();
    }
    else if (elapsed >= max - 60000 && !idle)
        this.setState({ idle: true }); }, 1000); }
    componentWillUnmount() { clearInterval(this.idleTimer); clearTimeout(this.toastTimer); window.removeEventListener('popstate', this.pop); window.removeEventListener('hashchange', this.pop); ['pointerdown', 'keydown'].forEach(x => document.removeEventListener(x, this.activity)); }
    activity = () => { if (!this.state.idle)
        this.lastActivity = Date.now(); };
    pop = () => { const route = this.props.preview ? location.hash.slice(1) : location.pathname; this.setState({ route: route || '/console', menu: false, ownerPreview: null }, () => this.applyTheme()); };
    applyTheme = () => { document.documentElement.dataset.theme = this.state.mode; const h = this.state.hospitals.find(x => x.id === this.state.tenant); const style = this.state.role === 'platform_owner' || !h ? {} : derive(h.brand, this.state.mode); for (const k of ['--accent', '--ink', '--bg', '--panel', '--border', '--text', '--muted']) {
        document.documentElement.style.removeProperty(k);
        if (style[k])
            document.documentElement.style.setProperty(k, style[k]);
    } };
    changeTheme = (mode: Mode) => { try {
        localStorage.setItem('caresync-theme', mode);
    }
    catch { /* no storage */ } this.setState({ mode }, this.applyTheme); };
    go = (path: string) => { const route = path.startsWith('/') ? path : '/h/' + this.state.tenant + '/' + path; this.setState({ route, menu: false, ownerPreview: null }, () => { this.applyTheme(); const page = route.split('/')[3]; if (this.state.role && this.state.role !== 'platform_owner' && ['home', 'prescriptions', 'consult', 'pharmacy', 'appointments'].includes(page))
        audit.record(this.state.role, 'view', page === 'consult' ? 'appt-demo' : 'rx-demo', new Date().toISOString()); try {
        history.pushState({}, '', this.props.preview ? '#' + route : route);
    }
    catch { /* file preview */ } window.scrollTo(0, 0); }); };
    switchRole = (role: Role) => { this.lastActivity = Date.now(); this.setState({ role, tenant: 'meher-medical', idle: false, ownerPreview: null }, () => this.go(start(role))); };
    signOut = () => { const page = this.state.role === 'patient' ? 'login' : 'staff-login'; this.setState({ role: null, idle: false }, () => this.go(page)); };
    toast = (message: string) => { clearTimeout(this.toastTimer); this.setState({ toast: message }); this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 2400); };
    saveHospital = (h: Hospital) => { if (!h.id) {
        const base = h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hospital';
        let id = base, i = 2;
        while (this.state.hospitals.some(x => x.id === id))
            id = base + '-' + i++;
        hospitalService.add({ ...h, id });
        this.setState({ hospitals: hospitalService.list() }, () => { this.go('/console'); this.toast('Hospital added'); });
    }
    else {
        hospitalService.saveBrand(h.id, h.brand);
        this.setState(_s => ({ hospitals: hospitalService.list().map(x => x.id === h.id ? h : x) }), () => { this.applyTheme(); this.toast('Theme saved'); });
    } };
    updateRx = (rx: Prescription) => { prescriptionService.issue(rx); this.setState({ rx }); if (this.state.role)
        audit.record(this.state.role, 'update', rx.id, new Date().toISOString()); };
    dispense = (rx: Prescription, code: string) => { if (!pharmacyService.dispense(this.state.rx, code))
        return false; this.updateRx(rx); return true; };
    downloadRx = () => { const rx = this.state.rx; report.download('prescription.pdf', 'Digital prescription', [this.hospital().name, rx.code, `Issued ${rx.issued} | Valid until ${rx.validUntil}`, 'Doctor: Dr. Asim Qureshi, MBBS, FCPS', 'Patient: Zainab Bibi | MRN 482-1093', ...rx.medicines.map(m => `${m.name} | ${m.dose} | ${m.frequency} | ${m.qty} | ${m.duration}`), 'Allergy: Penicillin sensitive', rx.note, `Generated: ${new Date().toISOString()}`]); };
    shareRx = async () => { const url = location.origin === 'null' ? location.href : location.origin + '/h/' + this.state.tenant + '/prescriptions/' + this.state.rx.id; try {
        await navigator.clipboard.writeText(url);
        this.toast('Link copied');
    }
    catch {
        this.toast('Copy the prescription page address from your browser');
    } };
    hospital = () => this.state.hospitals.find(h => h.id === this.state.tenant) || this.state.hospitals[0];
    renderScreen() { const { route, role, rx, appointment } = this.state, hospital = this.hospital(), page = route.split('/').slice(3).join('/'); if (!role)
        return null; const go = this.go; if (page === 'home')
        return <PatientHome hospital={hospital} rx={rx} appointment={appointment} go={go}/>; if (page === 'book')
        return <Booking hospital={hospital} book={a => { if (!appointmentService.book(a)) {
            this.toast('That slot was just booked. Choose another time.');
            return;
        } this.setState({ appointment: a }, () => { go('home'); this.toast('Appointment booked'); }); }}/>; if (page.startsWith('prescriptions/'))
        return page === 'prescriptions/' + rx.id ? <PrescriptionDetail hospital={hospital} rx={rx} go={go} download={this.downloadRx} share={this.shareRx} pharmacist={role === 'pharmacist'}/> : <Card>Prescription not found.</Card>; if (page.startsWith('consult/'))
        return <Consultation issue={this.updateRx}/>; if (page === 'pharmacy')
        return <Pharmacy rx={rx} update={this.updateRx} onDispense={this.dispense} toast={this.toast}/>; if (page === 'reports')
        return <Reports hospital={hospital} role={role} rx={rx}/>; if (page === 'settings/branding')
        return <Branding hospital={hospital} save={this.saveHospital} onClose={() => go('settings')} toast={this.toast}/>; if (page.endsWith('/call'))
        return <VideoRoom go={p => go(role === 'doctor' && p === 'home' ? 'dashboard' : p)} toast={this.toast}/>; if (page === 'dashboard')
        return <Dashboard role={role} go={go}/>; if (page === 'prescriptions')
        return <div><PageHead title="Prescriptions"/><Card><Table head={['Prescription', 'Issued', 'Status', 'Action']}><tr><td className="mono">{rx.code}</td><td>{rx.issued}</td><td><Tag>{rx.status}</Tag></td><td><Button onClick={() => go('prescriptions/' + rx.id)}>View digital prescription</Button></td></tr></Table></Card></div>; if (page === 'appointments')
        return <div className="stack"><PageHead title="Appointments">{role === 'patient' && <Button kind="primary" icon="Plus" onClick={() => go('book')}>Book an appointment</Button>}</PageHead><Card><h2>Upcoming appointments</h2>{role === 'hospital_admin' ? <p>152 appointments today. Patient records are not visible here.</p> : <div className="row between"><span>{appointment.doctor} · {appointment.date}, {appointment.time}</span><Button onClick={() => go('appointments/appt-demo/call')}>Join video call</Button></div>}</Card>{role === 'patient' && <Card><h2>Past visits</h2><Table head={['Date', 'Doctor', 'Condition']}>{visits.map(v => <tr key={v[0]}><td>{v[0]}</td><td>{v[1]}</td><td>{v[3]}</td></tr>)}</Table></Card>}</div>; if (page === 'consultations')
        return <Dashboard role={role} go={go}/>; if (page === 'settings')
        return <div className="stack"><PageHead title="Settings"/><Card className="stack"><h2>Appearance</h2><ThemeSwitch mode={this.state.mode} onChange={this.changeTheme}/>{role === 'hospital_admin' && <Button onClick={() => go('settings/branding')}>Branding</Button>}<Button onClick={this.signOut}>Sign out</Button></Card></div>; return <div><PageHead title={nav[role].find(n => n[1] === page)?.[0] || 'Section'}/><Card>This section is not available in this version.</Card></div>; }
    render() { const { role, route, hospitals, mode, toast, menu, idle, ownerPreview } = this.state, h = this.hospital(), active = route.split('/')[3]; const demo = <div className="demo-strip"><strong>CareSync demo</strong><span>Fictional data · Switch role:</span>{roles.map(r => <Button key={r} kind={r === role ? 'primary' : ''} onClick={() => this.switchRole(r)}>{labels[r]}</Button>)}<Button onClick={() => { this.setState({ role: null }, () => this.go('staff-login')); }}>Staff login</Button><Button onClick={() => { this.setState({ role: null }, () => this.go('login')); }}>Patient sign in</Button></div>; let content: React.ReactNode; const publicRoute = /^\/h\/[^/]+\/(staff-login|login)$/.test(route); if (publicRoute) {
        const target = hospitals.find(x => x.id === route.split('/')[2]);
        content = target && target.id === 'meher-medical' ? <Login key={route} hospital={target} staff={route.endsWith('staff-login')} onLogin={r => { this.lastActivity = Date.now(); this.setState({ role: r, tenant: target.id }, () => this.go(r === 'patient' ? 'home' : r === 'pharmacist' ? 'pharmacy' : 'dashboard')); }}/> : <Card>This tenant has no clinical demo data. Use Meher Medical Centre for the fictional care workflow.</Card>;
    }
    else if (!role || !routes(role, route) || (role !== 'platform_owner' && route.split('/')[2] !== this.state.tenant)) {
        content = <main className="console-content"><Card className="stack"><h2>You do not have access to this page.</h2><Button onClick={() => role ? this.go(role === 'platform_owner' ? '/console' : role === 'patient' ? 'home' : role === 'pharmacist' ? 'pharmacy' : 'dashboard') : this.go('login')}>Back to your home</Button></Card></main>;
    }
    else if (role === 'platform_owner') {
        content = ownerPreview ? <main className="console-content"><Button icon="ArrowLeft" onClick={() => this.setState({ ownerPreview: null })}>Back to console</Button><PageHead title={ownerPreview.name} subtitle="Viewing as CareSync owner"/><Banner>Patient records are not visible here. Read-only platform demonstration.</Banner><div className="grid4" style={{ marginTop: 16 }}><Card><h2>Doctors</h2><strong>{ownerPreview.doctors}</strong></Card><Card><h2>Appointments today</h2><strong>{ownerPreview.appointments}</strong></Card><Card><h2>Prescriptions today</h2><strong>{ownerPreview.prescriptions}</strong></Card><Card><h2>Plan</h2><strong>{ownerPreview.plan}</strong></Card></div></main> : <div><Console hospitals={hospitals} mode={mode} theme={this.changeTheme} add={() => this.go('/console/hospitals/new')} open={hospital => this.setState({ ownerPreview: hospital })}/>{route.endsWith('/new') && <Branding hospital={newHospital} sheet save={this.saveHospital} onClose={() => this.go('/console')} toast={this.toast}/>}</div>;
    }
    else {
        const roleNav = nav[role];
        content = <div className={role === 'patient' ? 'patient-shell' : ''}><header className="mobile-head"><div className="hospital-brand"><HospitalLogo hospital={h} size={28}/><div>{h.name}<div><CareSyncLogo size={16} variant="powered"/></div></div></div><div className="row"><ThemeSwitch mode={mode} onChange={this.changeTheme}/><Button aria-label="Menu" icon="Menu" onClick={() => this.setState({ menu: !menu })}/></div></header><aside className={'sidebar ' + (menu ? 'open' : '')}><div className="hospital-brand"><HospitalLogo hospital={h}/><span>{h.name}</span></div><div className="separator"/><nav className="nav-list" aria-label="Main navigation">{roleNav.map(([label, path, icon]) => <button aria-label={label} key={path} className={active === path || path === 'appointments' && active === 'book' || path === 'consultations' && active === 'consult' ? 'active' : ''} onClick={() => this.go(path)}><Icon name={icon}/><span>{label}</span></button>)}</nav><div className="sidebar-footer"><div className="separator"/><span className="user-label"><strong>{names[role]}</strong><small style={{ display: 'block' }}>{labels[role]}</small></span><ThemeSwitch mode={mode} onChange={this.changeTheme}/><Button className="signout" icon="LogOut" onClick={this.signOut}><span>Sign out</span></Button><CareSyncLogo size={16} variant="powered"/></div></aside><main className="shell-main"><div className="desktop-only row end" style={{ marginBottom: 12 }}><small>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' })}</small><ThemeSwitch mode={mode} onChange={this.changeTheme}/></div>{this.renderScreen()}</main>{role === 'patient' && <nav className="bottom-nav" aria-label="Patient navigation">{roleNav.slice(0, 4).map(([label, path, icon]) => <button key={path} className={active === path ? 'active' : ''} onClick={() => this.go(path)}><Icon name={icon}/>{label === 'Health Records' ? 'Records' : label}</button>)}</nav>}</div>;
    } return <div>{demo}{content}{toast && <div className="toast" role="status"><Icon name="Check"/>{toast}</div>}{idle && <div className="modal"><Card className="stack"><h2>Session timeout</h2><p>You will be signed out in 60 seconds.</p><Button kind="primary" onClick={() => { this.lastActivity = Date.now(); this.setState({ idle: false }); }}>Stay signed in</Button></Card></div>}</div>; }
}
