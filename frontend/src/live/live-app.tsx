'use client';
import React from 'react';
import { CareSyncLogo } from '../components/brand/caresync-logo';
import { Banner, Button, Card, Field, HospitalLogo, Icon, PageHead, SearchBox, Summary, Table, Tag } from '../components/ui/ui';
import type { IconName } from '../components/ui/ui';
import { ThemeSwitch } from '../features/console';
import { defaults, derive } from '../lib/brand/colour';
import type { Hospital as LogoHospital, Mode } from '../services/types';
import { api, ApiError, setUnauthenticatedHandler } from './api';
import type { HospitalRow, Role, Session, Theme } from './api';
import { Empty, ErrorCard, Loaded, Loading, ToastContext, errorText, fmtDate, label, useLoad } from './common';
import type { Go } from './common';
import { AdminAppointments, AdminDashboard, AdminDoctors, AuditLog, BrandingSettings, HospitalSettings, Reports, StaffInvite } from './live-ops';
import { Dispensing, Inventory } from './live-pharmacy';
import { Booking, CallRoom, Consultation, DoctorAppointments, DoctorDashboard, DoctorPatients, PatientAppointments, PatientHome, PrescriptionDetail, PrescriptionList } from './live-care';

const nav: Record<Exclude<Role, 'platform_owner'>, [string, string, IconName][]> = {
  patient: [['Home', 'home', 'Home'], ['Appointments', 'appointments', 'Calendar'], ['Prescriptions', 'prescriptions', 'FileText'], ['Health Records', 'health-records', 'ClipboardList'], ['Messages', 'messages', 'MessageSquare'], ['Settings', 'settings', 'Settings']],
  doctor: [['Dashboard', 'dashboard', 'Home'], ['Patients', 'patients', 'Users'], ['Prescriptions', 'prescriptions', 'FileText'], ['Consultations', 'consultations', 'Stethoscope'], ['Lab Results', 'lab-results', 'FlaskConical'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']],
  pharmacist: [['Dispensing', 'pharmacy', 'Package'], ['Inventory', 'inventory', 'ClipboardList'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']],
  hospital_admin: [['Dashboard', 'dashboard', 'Home'], ['Doctors', 'doctors', 'Stethoscope'], ['Appointments', 'appointments', 'Calendar'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']],
};
const roleLabel: Record<Role, string> = { platform_owner: 'Platform owner', hospital_admin: 'Hospital admin', doctor: 'Doctor', pharmacist: 'Pharmacist', patient: 'Patient' };
const home = (r: Role) => r === 'platform_owner' ? '/console' : r === 'patient' ? 'home' : r === 'pharmacist' ? 'pharmacy' : 'dashboard';
const placeholders = ['health-records', 'messages', 'lab-results'];
/** Which hospital pages each role may open (spec section 5). */
function allowed(role: Role, page: string): boolean {
  if (role === 'platform_owner') return false;
  if (/^appointments\/[^/]+\/call$/.test(page)) return role === 'patient' || role === 'doctor';
  if (/^prescriptions\/[^/]+$/.test(page)) return role === 'patient' || role === 'doctor';
  if (/^consult\/[^/]+$/.test(page)) return role === 'doctor';
  if (page === 'book') return role === 'patient';
  if (page === 'settings/branding') return role === 'hospital_admin';
  return nav[role].some(n => n[1] === page);
}
const slugKey = (userId: string) => 'caresync-slug:' + userId;
const logoHospital = (name: string, t?: Theme | null): LogoHospital => ({ id: '', name, city: '', status: '', doctors: 0, plan: '', symbol: 'initial', appointments: 0, prescriptions: 0,
  brand: { ...defaults, primary: t?.primary ?? defaults.primary, accent: t?.accent ?? defaults.accent, neutral: t?.neutral ?? defaults.neutral } });

export default function LiveApp({ initialPath }: { initialPath: string }) {
  const [route, setRoute] = React.useState(initialPath);
  const [session, setSession] = React.useState<Session | null | undefined>(undefined);
  const [mode, setMode] = React.useState<Mode>('light');
  const [toast, setToast] = React.useState('');
  const [menu, setMenu] = React.useState(false);
  const [theme, setTheme] = React.useState<Theme | null>(null);
  const toastTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastPing = React.useRef(0);
  const slug = route.startsWith('/h/') ? route.split('/')[2] : '';

  const go: Go = React.useCallback((path: string) => {
    const next = path.startsWith('/') ? path : '/h/' + (slug || '') + '/' + path;
    history.pushState({}, '', next); setRoute(next); setMenu(false); window.scrollTo(0, 0);
  }, [slug]);
  const showToast = React.useCallback((m: string) => { clearTimeout(toastTimer.current); setToast(m); toastTimer.current = setTimeout(() => setToast(''), 2400); }, []);

  React.useEffect(() => {
    let m: Mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try { m = (localStorage.getItem('caresync-theme') as Mode) || m; } catch { /* storage unavailable */ }
    setMode(m);
    const pop = () => setRoute(location.pathname);
    window.addEventListener('popstate', pop);
    setUnauthenticatedHandler(() => setSession(null));
    api.get<Session>('/auth/me').then(s => setSession(s.verified ? s : null), () => setSession(null));
    return () => window.removeEventListener('popstate', pop);
  }, []);
  React.useEffect(() => {
    if (!slug) { setTheme(null); return; }
    api.get<Theme>('/public/hospitals/' + slug + '/theme').then(setTheme, () => setTheme(null));
  }, [slug]);
  React.useEffect(() => {
    document.documentElement.dataset.theme = mode;
    const style = slug && theme ? derive({ primary: theme.primary ?? defaults.primary, accent: theme.accent ?? defaults.accent, neutral: theme.neutral ?? defaults.neutral }, mode) : {};
    for (const k of ['--accent', '--ink', '--bg', '--panel', '--border', '--text', '--muted']) {
      document.documentElement.style.removeProperty(k); if (style[k]) document.documentElement.style.setProperty(k, style[k]);
    }
  }, [mode, theme, slug]);
  // Keep the server-side idle timer alive while the user is active (15 min staff / 30 min patients).
  React.useEffect(() => {
    if (!session) return;
    const ping = () => { if (Date.now() - lastPing.current > 60000) { lastPing.current = Date.now(); api.post('/auth/activity').catch(() => undefined); } };
    ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, ping));
    return () => ['pointerdown', 'keydown'].forEach(e => document.removeEventListener(e, ping));
  }, [session]);

  const changeMode = (m: Mode) => { try { localStorage.setItem('caresync-theme', m); } catch { /* no storage */ } setMode(m); };
  const signedIn = (s: Session, viaSlug: string | null) => {
    if (viaSlug) try { localStorage.setItem(slugKey(s.userId), viaSlug); } catch { /* no storage */ }
    setSession(s); go(s.role === 'platform_owner' ? '/console' : '/h/' + viaSlug + '/' + home(s.role));
  };
  const signOut = async () => {
    const r = session?.role; await api.post('/auth/logout').catch(() => undefined); setSession(null);
    go(r === 'platform_owner' || !slug ? '/login' : '/h/' + slug + (r === 'patient' ? '/login' : '/staff-login'));
  };

  let content: React.ReactNode;
  const authRoute = route === '/' || route === '/login' || /^\/h\/[^/]+\/(login|staff-login)$/.test(route);
  if (session === undefined) content = <main className="console-content"><Loading/></main>;
  else if (!session || authRoute) {
    if (session && authRoute) { const s = session; setTimeout(() => go(s.role === 'platform_owner' ? '/console' : '/h/' + (storedSlug(s) || slug) + '/' + home(s.role)), 0); content = <Loading/>; }
    else if (!authRoute) { setTimeout(() => go(slug ? '/h/' + slug + '/login' : '/login'), 0); content = <Loading/>; }
    else content = <Login key={route} kind={route.endsWith('staff-login') ? 'staff' : slug ? 'patient' : 'founder'} slug={slug || null} theme={theme} onSignedIn={signedIn}/>;
  } else if (session.role === 'platform_owner') {
    content = route.startsWith('/console') ? <FounderConsole session={session} mode={mode} setMode={changeMode} go={go} signOut={signOut} adding={route === '/console/hospitals/new'}/> : <NoAccess go={() => go('/console')}/>;
  } else {
    const page = route.split('/').slice(3).join('/');
    const mySlug = storedSlug(session);
    if (!slug || (mySlug && mySlug !== slug) || !allowed(session.role, page)) content = <NoAccess go={() => go('/h/' + (mySlug || slug) + '/' + home(session.role))}/>;
    else content = <Shell session={session} theme={theme} page={page} mode={mode} setMode={changeMode} menu={menu} setMenu={setMenu} go={go} signOut={signOut}/>;
  }
  return <ToastContext.Provider value={showToast}>{content}{toast && <div className="toast" role="status"><Icon name="Check"/>{toast}</div>}</ToastContext.Provider>;
}
function storedSlug(s: Session): string | null { try { return localStorage.getItem(slugKey(s.userId)); } catch { return null; } }

function NoAccess({ go }: { go: () => void }) {
  return <main className="console-content"><Card className="stack"><h2>You do not have access to this page.</h2><Button onClick={go}>Back to your home</Button></Card></main>;
}

// ---------------------------------------------------------------- Sign in, registration and verification
type LoginKind = 'founder' | 'patient' | 'staff';
type Step = 'signin' | 'signup' | 'forgot' | 'mfa' | 'code';
function Login({ kind, slug, theme, onSignedIn }: { kind: LoginKind; slug: string | null; theme: Theme | null; onSignedIn: (s: Session, slug: string | null) => void }) {
  const [step, setStep] = React.useState<Step>('signin');
  const [form, setForm] = React.useState({ email: '', password: '', name: '', code: '' });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [mfa, setMfa] = React.useState<{ factorId: string; qr?: string; secret?: string } | null>(null);
  const [challenge, setChallenge] = React.useState('');
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  const run = async (fn: () => Promise<void>) => { setBusy(true); setError(''); try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); } };

  const afterPassword = async () => {
    const me = await api.get<Session>('/auth/me');
    if (me.verified) return onSignedIn(me, slug);
    if (kind !== 'founder' && me.role === 'platform_owner') throw new ApiError(403, 'FORBIDDEN', 'Use the CareSync platform sign-in page.');
    if (kind === 'patient' && me.role !== 'patient') throw new ApiError(403, 'FORBIDDEN', 'Staff members sign in on the staff page.');
    if (me.role === 'patient') {
      const sent = await api.post<{ challengeId: string }>('/auth/patient-code/send'); setChallenge(sent.challengeId); setStep('code');
      setNotice('We sent a six-digit code to your email address.'); return;
    }
    const factors = await api.get<{ id: string; status: string }[]>('/auth/mfa/factors');
    const verified = factors.find(f => f.status === 'verified');
    if (verified) { const c = await api.post<{ challengeId: string }>('/auth/mfa/challenge', { factorId: verified.id }); setMfa({ factorId: verified.id }); setChallenge(c.challengeId); }
    else {
      const e = await api.post<{ factorId: string; totp: { qr_code: string; secret: string } }>('/auth/mfa/enrol');
      const c = await api.post<{ challengeId: string }>('/auth/mfa/challenge', { factorId: e.factorId });
      setMfa({ factorId: e.factorId, qr: e.totp.qr_code, secret: e.totp.secret }); setChallenge(c.challengeId);
    }
    setStep('mfa');
  };
  const signIn = () => run(async () => { await api.post('/auth/login', slug ? { email: form.email, password: form.password, hospitalSlug: slug } : { email: form.email, password: form.password }); await afterPassword(); });
  const signUp = () => run(async () => {
    const r = await api.post<{ message: string }>('/auth/signup', { email: form.email, password: form.password, hospitalSlug: slug, displayName: form.name, signupKind: kind === 'patient' ? 'patient' : 'invited' });
    setNotice(r.message + ' Then sign in below.'); setStep('signin');
  });
  const forgot = () => run(async () => { const r = await api.post<{ message: string }>('/auth/password/forgot', { email: form.email }); setNotice(r.message); setStep('signin'); });
  const verify = () => run(async () => {
    const code = form.code.replace(/\D/g, '');
    const s = step === 'mfa' ? await api.post<Session>('/auth/mfa/verify', { factorId: mfa?.factorId, challengeId: challenge, code })
      : await api.post<Session>('/auth/patient-code/verify', { challengeId: challenge, code });
    onSignedIn(s, slug);
  });
  const resend = () => run(async () => { const sent = await api.post<{ challengeId: string }>('/auth/patient-code/send'); setChallenge(sent.challengeId); setNotice('A new code was sent.'); });

  const title = kind === 'founder' ? 'CareSync' : theme?.name ?? 'Hospital';
  const pw = <Field label="Password"><input required type="password" minLength={step === 'signup' ? 12 : 1} autoComplete={step === 'signup' ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')}/></Field>;
  const email = <Field label="Email address"><input required type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="name@example.com"/></Field>;
  return <div className="auth-page"><div><Card className="auth-card">
    <div className="auth-brand">{kind === 'founder' ? <CareSyncLogo size={40}/> : <><HospitalLogo hospital={logoHospital(title, theme)} size={64}/><h1>{title}</h1><p>{kind === 'staff' ? 'Staff sign in' : 'Patient portal'}</p></>}</div>
    <div className="separator"/>
    {slug && !theme && <Banner tone="warn">This hospital address was not found or is not active.</Banner>}
    {notice && <Banner>{notice}</Banner>}
    {error && <Banner tone="danger"><span role="alert">{error}</span></Banner>}
    {step === 'signin' && <form className="stack" onSubmit={e => { e.preventDefault(); signIn(); }}>
      <h2>{kind === 'founder' ? 'Platform owner sign in' : 'Sign in to your account'}</h2>{email}{pw}
      <Button kind="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      <button type="button" className="link" onClick={() => { setStep('forgot'); setNotice(''); }}>Forgot password?</button>
      {kind !== 'founder' && slug && theme && <button type="button" className="link" onClick={() => { setStep('signup'); setNotice(''); }}>{kind === 'patient' ? 'New patient? Create an account' : 'Invited by your hospital? Create your account'}</button>}
    </form>}
    {step === 'signup' && <form className="stack" onSubmit={e => { e.preventDefault(); signUp(); }}>
      <h2>{kind === 'patient' ? 'Create a patient account' : 'Accept your staff invitation'}</h2>
      <Field label="Full name"><input required maxLength={100} value={form.name} onChange={set('name')} autoComplete="name"/></Field>{email}{pw}
      <small className="muted">At least 12 characters.</small>
      <Button kind="primary" disabled={busy}>Create account</Button><button type="button" className="link" onClick={() => setStep('signin')}>Back to sign in</button>
    </form>}
    {step === 'forgot' && <form className="stack" onSubmit={e => { e.preventDefault(); forgot(); }}>
      <h2>Reset your password</h2>{email}<Button kind="primary" disabled={busy}>Send instructions</Button><button type="button" className="link" onClick={() => setStep('signin')}>Back to sign in</button>
    </form>}
    {(step === 'mfa' || step === 'code') && <form className="stack" onSubmit={e => { e.preventDefault(); verify(); }}>
      <h2>{step === 'mfa' ? 'Two-factor verification' : 'Check your email'}</h2>
      {step === 'mfa' && mfa?.qr && <><p>Scan this code with an authenticator app, then enter the six-digit code it shows.</p><img src={mfa.qr} alt="Authenticator setup code" width={180} height={180}/><small className="mono">{mfa.secret}</small></>}
      {step === 'mfa' && !mfa?.qr && <p>Enter the six-digit code from your authenticator app.</p>}
      <Field label="Six-digit code"><input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="mono" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.replace(/\D/g, '').slice(0, 6) })}/></Field>
      <Button kind="primary" disabled={busy || form.code.length !== 6}>Verify</Button>
      {step === 'code' && <button type="button" className="link" onClick={resend}>Send a new code</button>}
    </form>}
    <div className="auth-footer"><CareSyncLogo size={16} variant="powered"/></div>
  </Card></div></div>;
}

// ---------------------------------------------------------------- Hospital shell
function Shell({ session, theme, page, mode, setMode, menu, setMenu, go, signOut }: { session: Session; theme: Theme | null; page: string; mode: Mode; setMode: (m: Mode) => void; menu: boolean; setMenu: (b: boolean) => void; go: Go; signOut: () => void }) {
  const role = session.role as Exclude<Role, 'platform_owner'>, h = logoHospital(theme?.name ?? 'Hospital', theme), roleNav = nav[role], active = page.split('/')[0];
  return <div className={role === 'patient' ? 'patient-shell' : ''}>
    <header className="mobile-head"><div className="hospital-brand"><HospitalLogo hospital={h} size={28}/><div>{h.name}<div><CareSyncLogo size={16} variant="powered"/></div></div></div><div className="row"><ThemeSwitch mode={mode} onChange={setMode}/><Button aria-label="Menu" icon="Menu" onClick={() => setMenu(!menu)}/></div></header>
    <aside className={'sidebar ' + (menu ? 'open' : '')}><div className="hospital-brand"><HospitalLogo hospital={h}/><span>{h.name}</span></div><div className="separator"/>
      <nav className="nav-list" aria-label="Main navigation">{roleNav.map(([text, path, icon]) => <button aria-label={text} key={path} className={active === path || (path === 'appointments' && active === 'book') || (path === 'consultations' && active === 'consult') ? 'active' : ''} onClick={() => go(path)}><Icon name={icon}/><span>{text}</span></button>)}</nav>
      <div className="sidebar-footer"><div className="separator"/><span className="user-label"><strong>{session.displayName}</strong><small style={{ display: 'block' }}>{roleLabel[role]}</small></span><ThemeSwitch mode={mode} onChange={setMode}/><Button className="signout" icon="LogOut" onClick={signOut}><span>Sign out</span></Button><CareSyncLogo size={16} variant="powered"/></div>
    </aside>
    <main className="shell-main"><div className="desktop-only row end" style={{ marginBottom: 12 }}><small>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' })}</small><ThemeSwitch mode={mode} onChange={setMode}/></div>
      <Screen session={session} page={page} go={go} mode={mode} setMode={setMode} signOut={signOut}/></main>
    {role === 'patient' && <nav className="bottom-nav" aria-label="Patient navigation">{roleNav.slice(0, 4).map(([text, path, icon]) => <button key={path} className={active === path ? 'active' : ''} onClick={() => go(path)}><Icon name={icon}/>{text === 'Health Records' ? 'Records' : text}</button>)}</nav>}
  </div>;
}

function Screen({ session, page, go, mode, setMode, signOut }: { session: Session; page: string; go: Go; mode: Mode; setMode: (m: Mode) => void; signOut: () => void }) {
  const role = session.role, [first, id] = page.split('/');
  if (placeholders.includes(page)) return <div><PageHead title={nav[role as 'patient'].concat(nav.doctor).find(n => n[1] === page)?.[0] ?? 'Section'}/><Card>This section is not available in this version.</Card></div>;
  if (page === 'settings/branding') return <BrandingSettings go={go}/>;
  if (page === 'settings') return <SettingsPage session={session} mode={mode} setMode={setMode} signOut={signOut} go={go}/>;
  if (page === 'reports') return <Reports role={role} session={session}/>;
  if (role === 'patient') {
    if (page === 'home') return <PatientHome session={session} go={go}/>;
    if (page === 'book') return <Booking go={go}/>;
    if (page === 'appointments') return <PatientAppointments go={go}/>;
    if (page === 'prescriptions') return <PrescriptionList role={role} go={go}/>;
  }
  if (role === 'doctor') {
    if (page === 'dashboard' || page === 'consultations') return page === 'dashboard' ? <DoctorDashboard go={go}/> : <DoctorAppointments go={go}/>;
    if (page === 'patients') return <DoctorPatients/>;
    if (page === 'prescriptions') return <PrescriptionList role={role} go={go}/>;
    if (first === 'consult') return <Consultation appointmentId={id} go={go}/>;
  }
  if (first === 'prescriptions' && id) return <PrescriptionDetail id={id} go={go}/>;
  if (first === 'appointments' && page.endsWith('/call')) return <CallRoom appointmentId={id} go={go} role={role}/>;
  if (role === 'pharmacist') { if (page === 'pharmacy') return <Dispensing/>; if (page === 'inventory') return <Inventory/>; }
  if (role === 'hospital_admin') {
    if (page === 'dashboard') return <AdminDashboard go={go}/>;
    if (page === 'doctors') return <><AdminDoctors/><StaffInvite/></>;
    if (page === 'appointments') return <AdminAppointments/>;
  }
  return <Card>This section is not available in this version.</Card>;
}

function SettingsPage({ session, mode, setMode, signOut, go }: { session: Session; mode: Mode; setMode: (m: Mode) => void; signOut: () => void; go: Go }) {
  const staff = session.role !== 'patient';
  const factors = useLoad(() => staff ? api.get<{ id: string; status: string; friendlyName: string }[]>('/auth/mfa/factors') : Promise.resolve([]), [staff]);
  return <div className="stack"><PageHead title="Settings"/>
    <Card className="stack"><h2>Appearance</h2><ThemeSwitch mode={mode} onChange={setMode}/></Card>
    {staff && <Card className="stack"><h2>Two-factor authentication</h2><Loaded state={factors}>{f => f.length ? <p>{f.map(x => <Tag key={x.id}>{x.friendlyName}: {x.status}</Tag>)}</p> : <p className="muted">No authenticator registered.</p>}</Loaded></Card>}
    {session.role === 'hospital_admin' && <><HospitalSettings/><Card className="stack"><h2>Branding</h2><Button onClick={() => go('settings/branding')}>Branding</Button></Card><AuditLog/></>}
    <Card className="stack"><h2>Account</h2><p>{session.displayName} · {roleLabel[session.role]}</p><Button onClick={signOut}>Sign out</Button></Card>
  </div>;
}

// ---------------------------------------------------------------- Platform owner console (S1/S2)
function FounderConsole({ session, mode, setMode, go, signOut, adding }: { session: Session; mode: Mode; setMode: (m: Mode) => void; go: Go; signOut: () => void; adding: boolean }) {
  const [search, setSearch] = React.useState('');
  const summary = useLoad(() => api.get<{ active: number; paused: number; hospitals: number }>('/platform/summary'));
  const hospitals = useLoad(() => api.get<HospitalRow[]>('/platform/hospitals?search=' + encodeURIComponent(search)), [search]);
  const toast = React.useContext(ToastContext);
  const reload = () => { summary.reload(); hospitals.reload(); };
  const setStatus = async (h: HospitalRow, status: 'active' | 'paused') => {
    try { await api.patch('/platform/hospitals/' + h.id, { status }); toast(status === 'paused' ? 'Hospital paused' : 'Hospital activated'); reload(); } catch (e) { toast(errorText(e)); }
  };
  return <div><header className="console-head"><div className="row founder"><CareSyncLogo size={40}/></div><div className="row"><span className="row"><Icon name="User"/>{session.displayName}, Platform owner</span><ThemeSwitch mode={mode} onChange={setMode}/><Button kind="primary" icon="Plus" onClick={() => go('/console/hospitals/new')}>Add hospital</Button><Button icon="LogOut" onClick={signOut}>Sign out</Button></div></header>
    <main className="console-content stack">
      <div className="grid4"><Loaded state={summary}>{s => <><Summary label="Hospitals connected" value={s.hospitals} note={`${s.active} active`}/><Summary label="Active" value={s.active} note="Hospitals live"/><Summary label="Paused" value={s.paused} note="Access suspended"/><Summary label="Patient data" value="Not visible" note="Counts and settings only"/></>}</Loaded></div>
      {adding && <AddHospital onDone={() => { go('/console'); reload(); }}/>}
      <Card className="stack"><div className="row between"><div><h2>Connected hospitals</h2></div><SearchBox placeholder="Search hospitals, cities or plans" value={search} onChange={setSearch}/></div>
        <Loaded state={hospitals}>{list => list.length === 0 ? <Empty title={search ? 'No matching hospitals' : 'No hospitals yet'} text={search ? 'Try a different search.' : 'Add your first hospital to get started.'}>{!search && <Button kind="primary" icon="Plus" onClick={() => go('/console/hospitals/new')}>Add hospital</Button>}</Empty> :
          <Table head={['Hospital', 'City', 'Status', 'Plan', 'Address', 'Added', 'Actions']}>{list.map(h => <tr key={h.id}><td><strong>{h.name}</strong></td><td>{h.city}</td><td><Tag>{label(h.status)}</Tag></td><td>{label(h.plan)}</td><td className="mono">/h/{h.slug}</td><td>{fmtDate(h.created_at)}</td>
            <td>{h.status === 'active' ? <Button onClick={() => setStatus(h, 'paused')}>Pause</Button> : <Button onClick={() => setStatus(h, 'active')}>Activate</Button>}</td></tr>)}</Table>}</Loaded>
      </Card></main></div>;
}

function AddHospital({ onDone }: { onDone: () => void }) {
  const [f, setF] = React.useState({ name: '', slug: '', city: '', plan: 'starter', adminEmail: '', adminName: '' });
  const [busy, setBusy] = React.useState(false); const [error, setError] = React.useState('');
  const toast = React.useContext(ToastContext);
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const submit = async () => { setBusy(true); setError(''); try { await api.post('/platform/hospitals', f); toast('Hospital added'); onDone(); } catch (e) { setError(e instanceof ApiError && e.status === 409 ? 'That hospital address is already in use.' : errorText(e)); } finally { setBusy(false); } };
  return <Card className="stack"><div className="row between"><h2>Add hospital</h2><Button aria-label="Close" icon="X" onClick={onDone}/></div>
    {error && <Banner tone="danger">{error}</Banner>}
    <form className="stack" onSubmit={e => { e.preventDefault(); submit(); }}><div className="grid2">
      <Field label="Hospital name"><input required maxLength={200} value={f.name} onChange={e => setF({ ...f, name: e.target.value, slug: f.slug && f.slug !== slugify(f.name) ? f.slug : slugify(e.target.value) })}/></Field>
      <Field label="Web address (slug)"><input required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} className="mono" value={f.slug} onChange={e => setF({ ...f, slug: e.target.value })}/></Field>
      <Field label="City"><input required maxLength={100} value={f.city} onChange={e => setF({ ...f, city: e.target.value })}/></Field>
      <Field label="Plan"><select value={f.plan} onChange={e => setF({ ...f, plan: e.target.value })}><option value="starter">Starter</option><option value="standard">Standard</option><option value="enterprise">Enterprise</option></select></Field>
      <Field label="Hospital admin name"><input required maxLength={100} value={f.adminName} onChange={e => setF({ ...f, adminName: e.target.value })}/></Field>
      <Field label="Hospital admin email"><input required type="email" value={f.adminEmail} onChange={e => setF({ ...f, adminEmail: e.target.value })}/></Field>
    </div><p className="muted">The admin creates their account at /h/{f.slug || 'address'}/staff-login using this email. The invitation is valid for 7 days.</p>
    <div className="row end"><Button type="button" onClick={onDone}>Cancel</Button><Button kind="primary" disabled={busy}>{busy ? 'Adding…' : 'Add hospital'}</Button></div></form></Card>;
}
export { ErrorCard };
