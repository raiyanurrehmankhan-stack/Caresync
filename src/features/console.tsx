import React from 'react';
import { CareSyncLogo } from '../components/brand/caresync-logo';
import { Button, Card, Field, HospitalLogo, Icon, SearchBox, Summary, Table, Tag } from '../components/ui/ui';
import { defaults, derive, readLogo, validHex } from '../lib/brand/colour';
import type { Brand, Hospital, Mode } from '../services/types';
export function ThemeSwitch({ mode, onChange }: {
    mode: Mode;
    onChange: (mode: Mode) => void;
}) { return <div className="theme-switch" aria-label="Colour theme">{(['light', 'dark'] as Mode[]).map(m => <button key={m} className={m === mode ? 'active' : ''} aria-pressed={m === mode} aria-label={m + ' theme'} onClick={() => onChange(m)}><Icon name={m === 'light' ? 'Sun' : 'Moon'}/></button>)}</div>; }
export function Console({ hospitals, mode, theme, add, open }: {
    hospitals: Hospital[];
    mode: Mode;
    theme: (m: Mode) => void;
    add: () => void;
    open: (h: Hospital) => void;
}) { return <ConsoleBody hospitals={hospitals} mode={mode} theme={theme} add={add} open={open}/>; }
class ConsoleBody extends React.Component<{
    hospitals: Hospital[];
    mode: Mode;
    theme: (m: Mode) => void;
    add: () => void;
    open: (h: Hospital) => void;
}, {
    query: string;
}> {
    state = { query: '' };
    render() { const { hospitals: h, mode, theme, add, open } = this.props, q = this.state.query.toLowerCase(), rows = h.filter(x => [x.name, x.city, x.plan].join(' ').toLowerCase().includes(q)); return <div><header className="console-head"><CareSyncLogo /><div className="right"><span className="row founder"><Icon name="User"/> Raiyan ur Rehman Khan, Founder</span><ThemeSwitch mode={mode} onChange={theme}/><Button kind="primary" icon="Plus" onClick={add}>Add hospital</Button></div></header><main className="console-content"><div className="grid4"><Summary label="Hospitals connected" value={h.length} note={'Across ' + new Set(h.map(x => x.city)).size + ' cities'}/><Summary label="Doctors" value={h.reduce((a, x) => a + x.doctors, 0)} note="Active practitioners"/><Summary label="Appointments today" value={h.reduce((a, x) => a + x.appointments, 0)} note="Refreshed 2m ago"/><Summary label="Prescriptions today" value={h.reduce((a, x) => a + x.prescriptions, 0)} note="Dispensed and issued"/></div><div className="console-columns"><Card className="table-card"><div className="card-top row between"><div><h2>Connected hospitals</h2><p>{h.length} healthcare facilities active on platform</p></div><SearchBox placeholder="Search hospitals, cities or plans" value={this.state.query} onChange={query => this.setState({ query })}/></div><Table head={['Hospital', 'City', 'Status', 'Doctors', 'Plan', 'Actions']}>{rows.map(x => <tr key={x.id}><td><span className="row nowrap"><HospitalLogo hospital={x}/><strong>{x.name}</strong></span></td><td>{x.city}</td><td><Tag>{x.status}</Tag></td><td className="num">{x.doctors}</td><td>{x.plan}</td><td><Button onClick={() => open(x)}>Open</Button></td></tr>)}</Table>{!rows.length && <div className="card-top muted">No hospital matches your search.</div>}</Card><Card><h2>System health</h2><div className="system-row"><span className="muted">Uptime</span><strong>99.98%</strong></div><div className="system-row"><span className="muted">Last backup</span><span>Today, 02:00 PKT</span></div><div className="system-row"><span className="muted">Status</span><span><i className="status-dot"/>Operational</span></div><div className="separator"/><div className="privacy"><Icon name="Lock"/>Patient data: Not visible here</div></Card></div></main></div>; }
}
export function BrandPreview({ hospital, brand, mode }: {
    hospital: Hospital;
    brand: Brand;
    mode: Mode;
}) { return <div><small>{mode === 'light' ? 'Light preview' : 'Dark preview'}</small><div className="preview" data-theme={mode} style={derive(brand, mode) as React.CSSProperties}><div className="mini-header"><HospitalLogo hospital={{ ...hospital, brand }} size={20}/><strong>{hospital.name || 'Hospital name'}</strong></div><div className="mini-body"><div className="mini-nav"><span>Home</span><span>Appointments</span><span>Reports</span></div><div className="mini-main"><strong>Dashboard</strong><div className="mini-box row between">Appointments <strong>24</strong></div><div className="mini-box row between">Prescriptions <span className="mini-button">View</span></div><span className="mini-button">Book appointment</span></div></div></div></div>; }
export class Branding extends React.Component<{
    hospital: Hospital;
    sheet?: boolean;
    onClose: () => void;
    save: (h: Hospital) => void;
    toast: (s: string) => void;
}, {
    name: string;
    city: string;
    brand: Brand;
    fields: Record<'primary' | 'accent' | 'neutral', string>;
    error: string;
    detected: string;
    symbol: string;
}> {
    constructor(p: Branding['props']) { super(p); const b = p.hospital.brand; this.state = { name: p.hospital.name, city: p.hospital.city, brand: b, fields: { primary: b.primary, accent: b.accent, neutral: b.neutral }, error: '', detected: '', symbol: p.hospital.symbol }; }
    nameInput = React.createRef<HTMLInputElement>();
    dialog = React.createRef<HTMLDivElement>();
    previous: HTMLElement | null = null;
    componentDidMount() { if (this.props.sheet) {
        this.previous = document.activeElement as HTMLElement;
        this.nameInput.current?.focus();
        document.addEventListener('keydown', this.key);
    } }
    componentWillUnmount() { document.removeEventListener('keydown', this.key); this.previous?.focus(); }
    key = (e: KeyboardEvent) => { if (e.key === 'Escape')
        this.props.onClose(); if (e.key === 'Tab') {
        const f = this.dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled)');
        if (!f?.length)
            return;
        const a = f[0], b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
            e.preventDefault();
            b.focus();
        }
        else if (!e.shiftKey && document.activeElement === b) {
            e.preventDefault();
            a.focus();
        }
    } };
    setBrand = (brand: Brand) => this.setState({ brand, fields: { primary: brand.primary, accent: brand.accent, neutral: brand.neutral } });
    upload = async (file?: File) => { if (!file)
        return; try {
        const { logo, colours } = await readLogo(file);
        this.setBrand({ ...((colours || defaults)), logo, file: file.name, size: file.size });
        this.setState({ error: '', detected: colours ? 'Colours detected from your hospital logo.' : 'No strong colour found. Type a hex colour.' });
    }
    catch (e) {
        this.setState({ error: e instanceof Error ? e.message : 'Use a PNG, JPG, SVG or WebP file under 2 MB.' });
    } };
    reset = () => { const { logo, file, size, greeting } = this.state.brand; this.setBrand({ ...defaults, logo, file, size, greeting }); this.setState({ detected: 'Default CareSync colours restored.', error: '' }); };
    save = () => { if (!this.state.name.trim()) {
        this.props.toast('Enter the hospital name first');
        this.nameInput.current?.focus();
        return;
    } if (Object.values(this.state.fields).some(x => !validHex(x))) {
        this.setState({ error: 'Enter a 6-digit hex colour' });
        return;
    } this.props.save({ ...this.props.hospital, name: this.state.name.trim(), city: this.state.city, brand: this.state.brand, symbol: this.state.symbol }); };
    render() { const { sheet, onClose } = this.props, { name, city, brand, fields, error, detected, symbol } = this.state, h = { ...this.props.hospital, name, city, brand, symbol }; const content = <div className="stack">{sheet && <div className="stack"><Field label="Hospital name"><input ref={el => { this.nameInput.current = el; }} placeholder="Enter hospital name" value={name} onChange={e => this.setState({ name: e.target.value })}/></Field><Field label="City"><select value={city} onChange={e => this.setState({ city: e.target.value })}>{['Karachi', 'Lahore', 'Islamabad', 'Multan', 'Peshawar', 'Quetta', 'Rawalpindi', 'Faisalabad', 'Other'].map(c => <option key={c}>{c}</option>)}</select></Field></div>}<Card><h2>Hospital logo</h2>{brand.logo || (!sheet && symbol !== 'initial') ? <div className="row between"><div className="row"><HospitalLogo hospital={h} size={48}/><div><strong>{name}</strong><small style={{ display: 'block' }}>{brand.file || 'meher_logo.svg'} ({brand.size ? Math.ceil(brand.size / 1024) : 24} KB)</small></div></div><Button onClick={() => { this.setBrand({ ...brand, logo: undefined, file: undefined, size: undefined }); this.setState({ symbol: 'initial' }); }}>Remove</Button></div> : null}<label className="upload" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); this.upload(e.dataTransfer.files[0]); }}><Icon name="Upload"/><strong>{brand.logo || !sheet ? 'Change logo' : 'Upload hospital logo'}</strong><small>PNG, JPG, SVG or WebP. Maximum 2 MB</small><input aria-label="Upload hospital logo" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={e => this.upload(e.target.files?.[0])}/></label><small>Recommended: SVG or transparent PNG, at least 256 by 256 pixels.</small>{error && <p role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}</Card><Card><h2>Detected colour swatches</h2><p>{detected || (sheet ? 'Default CareSync colours are used until a logo is added.' : 'Extracted from your hospital logo. These set your accent and navigation colours.')}</p><div className="swatches">{(['primary', 'accent', 'neutral'] as const).map((key, i) => <div className="swatch" key={key}><strong>{key[0].toUpperCase() + key.slice(1)}</strong><span className="colour-chip" style={{ background: brand[key] }}/><input aria-label={key + ' hex colour'} value={fields[key]} onChange={e => { const value = e.target.value; this.setState(s => ({ fields: { ...s.fields, [key]: value }, brand: validHex(value) ? { ...s.brand, [key]: value, default: false } : s.brand })); }}/>{!validHex(fields[key]) ? <small style={{ color: 'var(--danger)' }}>Enter a 6-digit hex colour</small> : <small>{['Dominant', 'Buttons and interactive', 'Text and borders'][i]}</small>}{!brand.default && key !== 'neutral' && derive(brand, key === 'primary' ? 'light' : 'dark')['--accent']?.toLowerCase() !== brand[key].toLowerCase() && <small>Adjusted for readability</small>}</div>)}</div><small>Change a hex value to override it. Colours are adjusted automatically to stay readable.</small></Card><Card><h2>{sheet ? 'Preview' : 'Theme previews in detected colours'}</h2><div className="grid2"><BrandPreview hospital={h} brand={brand} mode="light"/><BrandPreview hospital={h} brand={brand} mode="dark"/></div></Card>{!sheet && <Card><Field label="Greeting"><select value={brand.greeting || 'Time of day'} onChange={e => this.setBrand({ ...brand, greeting: e.target.value })}><option>Time of day</option><option>Assalam-o-Alaikum</option></select></Field></Card>}</div>; const actions = <div className="row end">{sheet && <Button onClick={onClose}>Cancel</Button>}<Button onClick={this.reset}>Reset to default</Button><Button kind="primary" onClick={this.save}>{sheet ? 'Finalize and add' : 'Save theme'}</Button></div>; return sheet ? <div className="sheet-overlay" onClick={onClose}><div role="dialog" aria-modal="true" aria-label="Add a hospital" className="sheet" ref={el => { this.dialog.current = el; }} onClick={e => e.stopPropagation()}><div className="sheet-head row between"><div><h1>Add a hospital</h1><p>Set up a new hospital and its identity</p></div><Button aria-label="Close" icon="X" onClick={onClose}/></div><div className="sheet-body">{content}</div><div className="sheet-foot">{actions}</div></div></div> : <div><p className="small">Settings / Branding</p><div className="page-head"><div><h1>Hospital branding and identity</h1><p>Set the logo and colours used across the patient, doctor and pharmacy portals.</p></div></div>{content}<div className="sticky"><small>Last saved: 12 Dec 2026, 11:20 PKT by Admin</small>{actions}</div></div>; }
}
