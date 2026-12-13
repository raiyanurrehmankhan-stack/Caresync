(function(){const R=window.React;R.createRef=()=>({current:null});const icons={"Activity":"M3 12h4l3-8 4 16 3-8h4","AlertCircle":"M12 8v4m0 4h.01","ArrowLeft":"M19 12H5m7 7-7-7 7-7","Calendar":"M4 7h16v13H4zM4 10h16M8 4v5M16 4v5","Check":"m5 12 4 4L19 6","ChevronLeft":"m15 18-6-6 6-6","ChevronRight":"m9 18 6-6-6-6","Clock":"M12 6v6l4 2","Download":"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4","FileText":"M6 3h8l4 4v14H6zM10 12h4m-4 4h4","Heart":"M12 20 4 12C-1 5 8 1 12 7c4-6 13-2 8 5z","Home":"m3 11 9-8 9 8v10h-6v-7H9v7H3z","Lock":"M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4","Menu":"M4 6h16M4 12h16M4 18h16","MessageSquare":"M4 4h16v13H9l-5 4z","Mic":"M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3","MicOff":"M3 3l18 18M9 4a3 3 0 0 1 6 0v6M5 10v2a7 7 0 0 0 12 5M12 19v3","Moon":"M20 15a9 9 0 0 1-11-11A9 9 0 1 0 20 15z","Package":"M4 6l8-4 8 4v12l-8 4-8-4zM4 6l8 4 8-4M12 10v12","Plus":"M12 5v14M5 12h14","Search":"M10 3a7 7 0 1 0 .01 0M15 15l5 5","Settings":"M12 8a4 4 0 1 0 .01 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2m10-10 2-2","Sun":"M12 7a5 5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2m10-10 2-2","User":"M12 3a4 4 0 1 0 .01 0M4 21v-3a8 8 0 0 1 16 0v3","Users":"M9 3a4 4 0 1 0 .01 0M2 21v-3a7 7 0 0 1 14 0v3M17 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5","Video":"M3 5h12v14H3zM15 10l6-4v12l-6-4","VideoOff":"M3 3l18 18M3 6h12v13H3z","Upload":"M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4","X":"M6 6l12 12M18 6 6 18","ShieldCheck":"M12 2l8 4v7c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6","LogOut":"M10 4H4v16h6m5-12 4 4-4 4m-6-4h10","Monitor":"M3 4h18v13H3zM12 17v4m-5 0h10","Send":"M3 3l19 9-19 9 4-9-4-9zm4 9h15","PhoneOff":"M3 15c1-8 17-8 18 0l-4 3-3-4h-4l-3 4z","Bell":"M5 17h14l-2-4V8a5 5 0 0 0-10 0v5zM10 21h4","Eye":"M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 .01 0","EyeOff":"M2 3l20 18M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z","Stethoscope":"M4 3v6a5 5 0 0 0 10 0V3M4 3h2m6 0h2M9 14v3a5 5 0 0 0 10 0v-3M19 10a2 2 0 1 0 .01 0","ClipboardList":"M5 4h14v18H5zM9 4V2h6v4H9zM8 11h8m-8 4h8","BarChart3":"M4 3v17h16M8 17v-5m4 5V7m4 10V4","Share2":"M6 12a3 3 0 1 0 .01 0M18 5a3 3 0 1 0 .01 0M18 19a3 3 0 1 0 .01 0M8 10l7-4M8 14l7 4","Hospital":"M4 22V6h16v16M10 22v-5h4v5M9 10h6m-3-3v6","FlaskConical":"M9 3h6m-5 0v7l-6 9 1 2h14l1-2-6-9V3M7 15h10"};const lucide={};for(const key in icons){lucide[key]=p=>R.createElement('svg',{width:p.size||18,height:p.size||18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:p.strokeWidth||1.5,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},key==='Clock'||key==='AlertCircle'?R.createElement('circle',{cx:12,cy:12,r:9}):null,R.createElement('path',{d:icons[key]}))}const mods={"src/components/brand/caresync-logo":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CareSyncLogo = CareSyncLogo;
const react_1 = __importDefault(require("react"));
function CareSyncLogo({ size = 40, variant = 'lockup' }) { return react_1.default.createElement("span", { className: 'caresync-logo ' + variant },
    react_1.default.createElement("svg", { width: size, height: size, viewBox: "0 0 40 40", fill: "none", stroke: "currentColor", strokeWidth: "3.2", strokeLinejoin: "round", "aria-hidden": "true" },
        react_1.default.createElement("path", { d: "M14 4h12v10h10v12H26v10H14V26H4V14h10z" })),
    variant !== 'mark' && react_1.default.createElement("span", null, variant === 'powered' ? react_1.default.createElement("small", null, "Powered by CareSync") : react_1.default.createElement("span", { className: "wordmark" },
        "CareSync",
        react_1.default.createElement("small", null, "One platform, many hospitals")))); }

},
"src/components/ui/ui":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Icon = Icon;
exports.Button = Button;
exports.Card = Card;
exports.Tag = Tag;
exports.Banner = Banner;
exports.SearchBox = SearchBox;
exports.HospitalLogo = HospitalLogo;
exports.PageHead = PageHead;
exports.Summary = Summary;
exports.Table = Table;
exports.Field = Field;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const icons = { Activity: lucide_react_1.Activity, AlertCircle: lucide_react_1.AlertCircle, ArrowLeft: lucide_react_1.ArrowLeft, Calendar: lucide_react_1.Calendar, Check: lucide_react_1.Check, ChevronLeft: lucide_react_1.ChevronLeft, ChevronRight: lucide_react_1.ChevronRight, Clock: lucide_react_1.Clock, Download: lucide_react_1.Download, FileText: lucide_react_1.FileText, Heart: lucide_react_1.Heart, Home: lucide_react_1.Home, Lock: lucide_react_1.Lock, Menu: lucide_react_1.Menu, MessageSquare: lucide_react_1.MessageSquare, Mic: lucide_react_1.Mic, MicOff: lucide_react_1.MicOff, Moon: lucide_react_1.Moon, Package: lucide_react_1.Package, Plus: lucide_react_1.Plus, Search: lucide_react_1.Search, Settings: lucide_react_1.Settings, Sun: lucide_react_1.Sun, User: lucide_react_1.User, Users: lucide_react_1.Users, Video: lucide_react_1.Video, VideoOff: lucide_react_1.VideoOff, Upload: lucide_react_1.Upload, X: lucide_react_1.X, ShieldCheck: lucide_react_1.ShieldCheck, LogOut: lucide_react_1.LogOut, Monitor: lucide_react_1.Monitor, Send: lucide_react_1.Send, PhoneOff: lucide_react_1.PhoneOff, Bell: lucide_react_1.Bell, Eye: lucide_react_1.Eye, EyeOff: lucide_react_1.EyeOff, Stethoscope: lucide_react_1.Stethoscope, ClipboardList: lucide_react_1.ClipboardList, BarChart3: lucide_react_1.BarChart3, Share2: lucide_react_1.Share2, Hospital: lucide_react_1.Hospital, FlaskConical: lucide_react_1.FlaskConical };
function Icon({ name, size = 18 }) { const C = icons[name]; return react_1.default.createElement(C, { size: size, strokeWidth: 1.5, "aria-hidden": "true" }); }
function Button({ children, icon, kind = '', ...props }) { return react_1.default.createElement("button", { ...props, className: 'btn ' + kind + ' ' + (props.className || '') },
    icon && react_1.default.createElement(Icon, { name: icon }),
    " ",
    children); }
function Card({ children, className = '' }) { return react_1.default.createElement("section", { className: 'card ' + className }, children); }
function Tag({ children, tone }) { const s = String(children).toLowerCase(); return react_1.default.createElement("span", { className: 'tag ' + (tone || (s.includes('expired') || s.includes('blocked') ? 'danger' : s.includes('paused') || s.includes('booked') ? 'pause' : s.includes('pending') || s.includes('setting') || s.includes('awaiting') || s.includes('soon') ? 'warn' : 'ok')) }, children); }
function Banner({ children, tone = 'ok' }) { return react_1.default.createElement("div", { className: 'banner ' + tone },
    react_1.default.createElement(Icon, { name: tone === 'ok' ? 'Check' : 'AlertCircle' }),
    react_1.default.createElement("span", null, children)); }
function SearchBox({ placeholder, value, onChange }) { return react_1.default.createElement("div", { className: "search" },
    react_1.default.createElement(Icon, { name: "Search" }),
    react_1.default.createElement("input", { "aria-label": placeholder, placeholder: placeholder, value: value, onChange: e => onChange(e.target.value) })); }
function HospitalLogo({ hospital, size = 36 }) { const { symbol, brand } = hospital; const color = symbol === 'disc' ? '#D4A359' : symbol === 'star' ? '#477FA3' : symbol === 'hexagon' ? '#C87C43' : symbol === 'square' ? '#23755F' : symbol === 'triangle' ? '#399AA3' : 'var(--accent)'; return brand.logo ? react_1.default.createElement("img", { className: "hospital-logo", src: brand.logo, alt: "", width: size, height: size }) : react_1.default.createElement("span", { className: "hospital-logo", style: { width: size, height: size, color } }, symbol === 'initial' ? hospital.name.slice(0, 1) : react_1.default.createElement("svg", { width: size - 4, height: size - 4, viewBox: "0 0 40 40", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinejoin: "round", "aria-hidden": "true" }, symbol === 'quatrefoil' ? react_1.default.createElement("path", { d: "M20 7C11 -2 2 11 10 20C2 29 11 42 20 33C29 42 42 29 30 20C42 11 29 -2 20 7Z M20 7L30 20 20 33 10 20Z" }) : symbol === 'disc' ? react_1.default.createElement("circle", { cx: "20", cy: "20", r: "15", fill: "currentColor" }) : symbol === 'star' ? react_1.default.createElement("path", { d: "M20 3L24 13 34 6 27 16 37 20 27 24 34 34 24 27 20 37 16 27 6 34 13 24 3 20 13 16 6 6 16 13Z" }) : symbol === 'hexagon' ? react_1.default.createElement("path", { d: "M20 3L35 12V28L20 37 5 28V12Z", fill: "currentColor" }) : symbol === 'square' ? react_1.default.createElement("rect", { x: "5", y: "5", width: "30", height: "30", rx: "3", fill: "currentColor" }) : react_1.default.createElement("path", { d: "M20 4L37 35H3Z", fill: "currentColor" }))); }
function PageHead({ title, subtitle, children }) { return react_1.default.createElement("header", { className: "page-head" },
    react_1.default.createElement("div", null,
        react_1.default.createElement("h1", null, title),
        subtitle && react_1.default.createElement("p", null, subtitle)),
    react_1.default.createElement("div", { className: "head-actions" }, children)); }
function Summary({ label, value, note }) { return react_1.default.createElement(Card, { className: "summary" },
    react_1.default.createElement("div", null, label),
    react_1.default.createElement("strong", null, value),
    react_1.default.createElement("small", null, note)); }
function Table({ head, children }) { return react_1.default.createElement("div", { className: "table-wrap" },
    react_1.default.createElement("table", null,
        react_1.default.createElement("thead", null,
            react_1.default.createElement("tr", null, head.map((s, i) => react_1.default.createElement("th", { key: i }, s)))),
        react_1.default.createElement("tbody", null, children))); }
function Field({ label, children }) { return react_1.default.createElement("label", { className: "field" },
    react_1.default.createElement("span", null, label),
    children); }

},
"src/features/app":function(module,exports,require){
'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const caresync_logo_1 = require("../components/brand/caresync-logo");
const ui_1 = require("../components/ui/ui");
const console_1 = require("./console");
const patient_1 = require("./patient");
const clinical_1 = require("./clinical");
const other_1 = require("./other");
const colour_1 = require("../lib/brand/colour");
const services_1 = require("../mock/services");
const seed_1 = require("../mock/seed");
const nav = { platform_owner: [], patient: [['Home', 'home', 'Home'], ['Appointments', 'appointments', 'Calendar'], ['Prescriptions', 'prescriptions', 'FileText'], ['Health Records', 'health-records', 'ClipboardList'], ['Messages', 'messages', 'MessageSquare'], ['Settings', 'settings', 'Settings']], doctor: [['Dashboard', 'dashboard', 'Home'], ['Patients', 'patients', 'Users'], ['Prescriptions', 'prescriptions', 'FileText'], ['Consultations', 'consultations', 'Stethoscope'], ['Lab Results', 'lab-results', 'FlaskConical'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']], pharmacist: [['Dispensing', 'pharmacy', 'Package'], ['Inventory', 'inventory', 'ClipboardList'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']], hospital_admin: [['Dashboard', 'dashboard', 'Home'], ['Doctors', 'doctors', 'Stethoscope'], ['Appointments', 'appointments', 'Calendar'], ['Reports', 'reports', 'BarChart3'], ['Settings', 'settings', 'Settings']] };
const roles = ['platform_owner', 'patient', 'doctor', 'pharmacist', 'hospital_admin'];
const labels = { platform_owner: 'Platform owner', patient: 'Patient', doctor: 'Doctor', pharmacist: 'Pharmacist', hospital_admin: 'Hospital admin' };
const names = { platform_owner: 'Raiyan ur Rehman Khan', patient: 'Zainab Bibi', doctor: 'Dr. Asim Qureshi', pharmacist: 'Ayesha Rehman', hospital_admin: 'Admin' };
const start = (r) => r === 'platform_owner' ? '/console' : '/h/meher-medical/' + (r === 'patient' ? 'home' : r === 'pharmacist' ? 'pharmacy' : 'dashboard');
const routes = (role, path) => {
    if (role === 'platform_owner')
        return path === '/console' || path === '/console/hospitals/new';
    const page = path.split('/').slice(3).join('/');
    if (/^appointments\/[^/]+\/call$/.test(page))
        return role === 'patient' || role === 'doctor';
    if (/^prescriptions\/[^/]+$/.test(page))
        return ['patient', 'doctor', 'pharmacist'].includes(role);
    if (/^consult\/[^/]+$/.test(page))
        return role === 'doctor';
    if (page === 'settings/branding')
        return role === 'hospital_admin';
    if (page === 'book')
        return role === 'patient';
    return nav[role].some(n => n[1] === page);
};
const newHospital = { id: '', name: '', city: 'Karachi', status: 'Setting up', doctors: 0, plan: 'Starter', symbol: 'initial', brand: { ...colour_1.defaults }, appointments: 0, prescriptions: 0 };
class App extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { role: 'platform_owner', route: this.props.initialPath || '/console', mode: 'light', hospitals: services_1.hospitalService.list(), rx: services_1.prescriptionService.get(), appointment: { id: 'appt-demo', doctor: 'Dr. Asim Qureshi', date: 'Today', time: '16:30', location: 'OPD Wing B' }, toast: '', menu: false, idle: false, ownerPreview: null, tenant: 'meher-medical' };
        this.lastActivity = Date.now();
        this.activity = () => {
            if (!this.state.idle)
                this.lastActivity = Date.now();
        };
        this.pop = () => { const route = this.props.preview ? location.hash.slice(1) : location.pathname; this.setState({ route: route || '/console', menu: false, ownerPreview: null }, () => this.applyTheme()); };
        this.applyTheme = () => {
            document.documentElement.dataset.theme = this.state.mode;
            const h = this.state.hospitals.find(x => x.id === this.state.tenant);
            const style = this.state.role === 'platform_owner' || !h ? {} : (0, colour_1.derive)(h.brand, this.state.mode);
            for (const k of ['--accent', '--ink', '--bg', '--panel', '--border', '--text', '--muted']) {
                document.documentElement.style.removeProperty(k);
                if (style[k])
                    document.documentElement.style.setProperty(k, style[k]);
            }
        };
        this.changeTheme = (mode) => {
            try {
                localStorage.setItem('caresync-theme', mode);
            }
            catch { /* no storage */ }
            this.setState({ mode }, this.applyTheme);
        };
        this.go = (path) => {
            const route = path.startsWith('/') ? path : '/h/' + this.state.tenant + '/' + path;
            this.setState({ route, menu: false, ownerPreview: null }, () => {
                this.applyTheme();
                const page = route.split('/')[3];
                if (this.state.role && this.state.role !== 'platform_owner' && ['home', 'prescriptions', 'consult', 'pharmacy', 'appointments'].includes(page))
                    services_1.audit.record(this.state.role, 'view', page === 'consult' ? 'appt-demo' : 'rx-demo', new Date().toISOString());
                try {
                    history.pushState({}, '', this.props.preview ? '#' + route : route);
                }
                catch { /* file preview */ }
                window.scrollTo(0, 0);
            });
        };
        this.switchRole = (role) => { this.lastActivity = Date.now(); this.setState({ role, tenant: 'meher-medical', idle: false, ownerPreview: null }, () => this.go(start(role))); };
        this.signOut = () => { const page = this.state.role === 'patient' ? 'login' : 'staff-login'; this.setState({ role: null, idle: false }, () => this.go(page)); };
        this.toast = (message) => { clearTimeout(this.toastTimer); this.setState({ toast: message }); this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 2400); };
        this.saveHospital = (h) => {
            if (!h.id) {
                const base = h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hospital';
                let id = base, i = 2;
                while (this.state.hospitals.some(x => x.id === id))
                    id = base + '-' + i++;
                services_1.hospitalService.add({ ...h, id });
                this.setState({ hospitals: services_1.hospitalService.list() }, () => { this.go('/console'); this.toast('Hospital added'); });
            }
            else {
                services_1.hospitalService.saveBrand(h.id, h.brand);
                this.setState(s => ({ hospitals: services_1.hospitalService.list().map(x => x.id === h.id ? h : x) }), () => { this.applyTheme(); this.toast('Theme saved'); });
            }
        };
        this.updateRx = (rx) => {
            services_1.prescriptionService.issue(rx);
            this.setState({ rx });
            if (this.state.role)
                services_1.audit.record(this.state.role, 'update', rx.id, new Date().toISOString());
        };
        this.dispense = (rx, code) => {
            if (!services_1.pharmacyService.dispense(this.state.rx, code))
                return false;
            this.updateRx(rx);
            return true;
        };
        this.downloadRx = () => { const rx = this.state.rx; services_1.report.download('prescription.pdf', 'Digital prescription', [this.hospital().name, rx.code, `Issued ${rx.issued} | Valid until ${rx.validUntil}`, 'Doctor: Dr. Asim Qureshi, MBBS, FCPS', 'Patient: Zainab Bibi | MRN 482-1093', ...rx.medicines.map(m => `${m.name} | ${m.dose} | ${m.frequency} | ${m.qty} | ${m.duration}`), 'Allergy: Penicillin sensitive', rx.note, `Generated: ${new Date().toISOString()}`]); };
        this.shareRx = async () => {
            const url = location.origin === 'null' ? location.href : location.origin + '/h/' + this.state.tenant + '/prescriptions/' + this.state.rx.id;
            try {
                await navigator.clipboard.writeText(url);
                this.toast('Link copied');
            }
            catch {
                this.toast('Copy the prescription page address from your browser');
            }
        };
        this.hospital = () => this.state.hospitals.find(h => h.id === this.state.tenant) || this.state.hospitals[0];
    }
    componentDidMount() {
        const path = this.props.preview ? location.hash.slice(1) : location.pathname;
        let mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        try {
            mode = localStorage.getItem('caresync-theme') || mode;
        }
        catch { /* theme storage unavailable */ }
        if (path && path !== '/')
            this.setState({ route: path, mode, role: /\/(staff-login|login)$/.test(path) ? null : 'platform_owner' }, () => this.applyTheme());
        else
            this.setState({ mode }, () => this.applyTheme());
        window.addEventListener('popstate', this.pop);
        if (this.props.preview)
            window.addEventListener('hashchange', this.pop);
        ['pointerdown', 'keydown'].forEach(x => document.addEventListener(x, this.activity));
        this.idleTimer = setInterval(() => {
            const { role, idle } = this.state;
            if (!role || role === 'platform_owner')
                return;
            const max = (role === 'patient' ? 30 : 15) * 60000, elapsed = Date.now() - this.lastActivity;
            if (elapsed >= max) {
                this.signOut();
            }
            else if (elapsed >= max - 60000 && !idle)
                this.setState({ idle: true });
        }, 1000);
    }
    componentWillUnmount() { clearInterval(this.idleTimer); clearTimeout(this.toastTimer); window.removeEventListener('popstate', this.pop); window.removeEventListener('hashchange', this.pop); ['pointerdown', 'keydown'].forEach(x => document.removeEventListener(x, this.activity)); }
    renderScreen() {
        const { route, role, rx, appointment } = this.state, hospital = this.hospital(), page = route.split('/').slice(3).join('/');
        if (!role)
            return null;
        const go = this.go;
        if (page === 'home')
            return react_1.default.createElement(patient_1.PatientHome, { hospital: hospital, rx: rx, appointment: appointment, go: go });
        if (page === 'book')
            return react_1.default.createElement(patient_1.Booking, { hospital: hospital, book: a => {
                    if (!services_1.appointmentService.book(a)) {
                        this.toast('That slot was just booked. Choose another time.');
                        return;
                    }
                    this.setState({ appointment: a }, () => { go('home'); this.toast('Appointment booked'); });
                } });
        if (page.startsWith('prescriptions/'))
            return page === 'prescriptions/' + rx.id ? react_1.default.createElement(patient_1.PrescriptionDetail, { hospital: hospital, rx: rx, go: go, download: this.downloadRx, share: this.shareRx, pharmacist: role === 'pharmacist' }) : react_1.default.createElement(ui_1.Card, null, "Prescription not found.");
        if (page.startsWith('consult/'))
            return react_1.default.createElement(clinical_1.Consultation, { issue: this.updateRx });
        if (page === 'pharmacy')
            return react_1.default.createElement(clinical_1.Pharmacy, { rx: rx, update: this.updateRx, onDispense: this.dispense, toast: this.toast });
        if (page === 'reports')
            return react_1.default.createElement(other_1.Reports, { hospital: hospital, role: role, rx: rx });
        if (page === 'settings/branding')
            return react_1.default.createElement(console_1.Branding, { hospital: hospital, save: this.saveHospital, onClose: () => go('settings'), toast: this.toast });
        if (page.endsWith('/call'))
            return react_1.default.createElement(other_1.VideoRoom, { go: p => go(role === 'doctor' && p === 'home' ? 'dashboard' : p), toast: this.toast });
        if (page === 'dashboard')
            return react_1.default.createElement(clinical_1.Dashboard, { role: role, go: go });
        if (page === 'prescriptions')
            return react_1.default.createElement("div", null,
                react_1.default.createElement(ui_1.PageHead, { title: "Prescriptions" }),
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement(ui_1.Table, { head: ['Prescription', 'Issued', 'Status', 'Action'] },
                        react_1.default.createElement("tr", null,
                            react_1.default.createElement("td", { className: "mono" }, rx.code),
                            react_1.default.createElement("td", null, rx.issued),
                            react_1.default.createElement("td", null,
                                react_1.default.createElement(ui_1.Tag, null, rx.status)),
                            react_1.default.createElement("td", null,
                                react_1.default.createElement(ui_1.Button, { onClick: () => go('prescriptions/' + rx.id) }, "View digital prescription"))))));
        if (page === 'appointments')
            return react_1.default.createElement("div", { className: "stack" },
                react_1.default.createElement(ui_1.PageHead, { title: "Appointments" }, role === 'patient' && react_1.default.createElement(ui_1.Button, { kind: "primary", icon: "Plus", onClick: () => go('book') }, "Book an appointment")),
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("h2", null, "Upcoming appointments"),
                    role === 'hospital_admin' ? react_1.default.createElement("p", null, "152 appointments today. Patient records are not visible here.") : react_1.default.createElement("div", { className: "row between" },
                        react_1.default.createElement("span", null,
                            appointment.doctor,
                            " \u00B7 ",
                            appointment.date,
                            ", ",
                            appointment.time),
                        react_1.default.createElement(ui_1.Button, { onClick: () => go('appointments/appt-demo/call') }, "Join video call"))),
                role === 'patient' && react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("h2", null, "Past visits"),
                    react_1.default.createElement(ui_1.Table, { head: ['Date', 'Doctor', 'Condition'] }, seed_1.visits.map(v => react_1.default.createElement("tr", { key: v[0] },
                        react_1.default.createElement("td", null, v[0]),
                        react_1.default.createElement("td", null, v[1]),
                        react_1.default.createElement("td", null, v[3]))))));
        if (page === 'consultations')
            return react_1.default.createElement(clinical_1.Dashboard, { role: role, go: go });
        if (page === 'settings')
            return react_1.default.createElement("div", { className: "stack" },
                react_1.default.createElement(ui_1.PageHead, { title: "Settings" }),
                react_1.default.createElement(ui_1.Card, { className: "stack" },
                    react_1.default.createElement("h2", null, "Appearance"),
                    react_1.default.createElement(console_1.ThemeSwitch, { mode: this.state.mode, onChange: this.changeTheme }),
                    role === 'hospital_admin' && react_1.default.createElement(ui_1.Button, { onClick: () => go('settings/branding') }, "Branding"),
                    react_1.default.createElement(ui_1.Button, { onClick: this.signOut }, "Sign out")));
        return react_1.default.createElement("div", null,
            react_1.default.createElement(ui_1.PageHead, { title: nav[role].find(n => n[1] === page)?.[0] || 'Section' }),
            react_1.default.createElement(ui_1.Card, null, "This section is not available in this version."));
    }
    render() {
        const { role, route, hospitals, mode, toast, menu, idle, ownerPreview } = this.state, h = this.hospital(), active = route.split('/')[3];
        const demo = react_1.default.createElement("div", { className: "demo-strip" },
            react_1.default.createElement("strong", null, "CareSync demo"),
            react_1.default.createElement("span", null, "Fictional data \u00B7 Switch role:"),
            roles.map(r => react_1.default.createElement(ui_1.Button, { key: r, kind: r === role ? 'primary' : '', onClick: () => this.switchRole(r) }, labels[r])),
            react_1.default.createElement(ui_1.Button, { onClick: () => { this.setState({ role: null }, () => this.go('staff-login')); } }, "Staff login"),
            react_1.default.createElement(ui_1.Button, { onClick: () => { this.setState({ role: null }, () => this.go('login')); } }, "Patient sign in"));
        let content;
        const publicRoute = /^\/h\/[^/]+\/(staff-login|login)$/.test(route);
        if (publicRoute) {
            const target = hospitals.find(x => x.id === route.split('/')[2]);
            content = target && target.id === 'meher-medical' ? react_1.default.createElement(other_1.Login, { key: route, hospital: target, staff: route.endsWith('staff-login'), onLogin: r => { this.lastActivity = Date.now(); this.setState({ role: r, tenant: target.id }, () => this.go(r === 'patient' ? 'home' : r === 'pharmacist' ? 'pharmacy' : 'dashboard')); } }) : react_1.default.createElement(ui_1.Card, null, "This tenant has no clinical demo data. Use Meher Medical Centre for the fictional care workflow.");
        }
        else if (!role || !routes(role, route) || (role !== 'platform_owner' && route.split('/')[2] !== this.state.tenant)) {
            content = react_1.default.createElement("main", { className: "console-content" },
                react_1.default.createElement(ui_1.Card, { className: "stack" },
                    react_1.default.createElement("h2", null, "You do not have access to this page."),
                    react_1.default.createElement(ui_1.Button, { onClick: () => role ? this.go(role === 'platform_owner' ? '/console' : role === 'patient' ? 'home' : role === 'pharmacist' ? 'pharmacy' : 'dashboard') : this.go('login') }, "Back to your home")));
        }
        else if (role === 'platform_owner') {
            content = ownerPreview ? react_1.default.createElement("main", { className: "console-content" },
                react_1.default.createElement(ui_1.Button, { icon: "ArrowLeft", onClick: () => this.setState({ ownerPreview: null }) }, "Back to console"),
                react_1.default.createElement(ui_1.PageHead, { title: ownerPreview.name, subtitle: "Viewing as CareSync owner" }),
                react_1.default.createElement(ui_1.Banner, null, "Patient records are not visible here. Read-only platform demonstration."),
                react_1.default.createElement("div", { className: "grid4", style: { marginTop: 16 } },
                    react_1.default.createElement(ui_1.Card, null,
                        react_1.default.createElement("h2", null, "Doctors"),
                        react_1.default.createElement("strong", null, ownerPreview.doctors)),
                    react_1.default.createElement(ui_1.Card, null,
                        react_1.default.createElement("h2", null, "Appointments today"),
                        react_1.default.createElement("strong", null, ownerPreview.appointments)),
                    react_1.default.createElement(ui_1.Card, null,
                        react_1.default.createElement("h2", null, "Prescriptions today"),
                        react_1.default.createElement("strong", null, ownerPreview.prescriptions)),
                    react_1.default.createElement(ui_1.Card, null,
                        react_1.default.createElement("h2", null, "Plan"),
                        react_1.default.createElement("strong", null, ownerPreview.plan)))) : react_1.default.createElement("div", null,
                react_1.default.createElement(console_1.Console, { hospitals: hospitals, mode: mode, theme: this.changeTheme, add: () => this.go('/console/hospitals/new'), open: hospital => this.setState({ ownerPreview: hospital }) }),
                route.endsWith('/new') && react_1.default.createElement(console_1.Branding, { hospital: newHospital, sheet: true, save: this.saveHospital, onClose: () => this.go('/console'), toast: this.toast }));
        }
        else {
            const roleNav = nav[role];
            content = react_1.default.createElement("div", { className: role === 'patient' ? 'patient-shell' : '' },
                react_1.default.createElement("header", { className: "mobile-head" },
                    react_1.default.createElement("div", { className: "hospital-brand" },
                        react_1.default.createElement(ui_1.HospitalLogo, { hospital: h, size: 28 }),
                        react_1.default.createElement("div", null,
                            h.name,
                            react_1.default.createElement("div", null,
                                react_1.default.createElement(caresync_logo_1.CareSyncLogo, { size: 16, variant: "powered" })))),
                    react_1.default.createElement("div", { className: "row" },
                        react_1.default.createElement(console_1.ThemeSwitch, { mode: mode, onChange: this.changeTheme }),
                        react_1.default.createElement(ui_1.Button, { "aria-label": "Menu", icon: "Menu", onClick: () => this.setState({ menu: !menu }) }))),
                react_1.default.createElement("aside", { className: 'sidebar ' + (menu ? 'open' : '') },
                    react_1.default.createElement("div", { className: "hospital-brand" },
                        react_1.default.createElement(ui_1.HospitalLogo, { hospital: h }),
                        react_1.default.createElement("span", null, h.name)),
                    react_1.default.createElement("div", { className: "separator" }),
                    react_1.default.createElement("nav", { className: "nav-list", "aria-label": "Main navigation" }, roleNav.map(([label, path, icon]) => react_1.default.createElement("button", { "aria-label": label, key: path, className: active === path || path === 'appointments' && active === 'book' || path === 'consultations' && active === 'consult' ? 'active' : '', onClick: () => this.go(path) },
                        react_1.default.createElement(ui_1.Icon, { name: icon }),
                        react_1.default.createElement("span", null, label)))),
                    react_1.default.createElement("div", { className: "sidebar-footer" },
                        react_1.default.createElement("div", { className: "separator" }),
                        react_1.default.createElement("span", { className: "user-label" },
                            react_1.default.createElement("strong", null, names[role]),
                            react_1.default.createElement("small", { style: { display: 'block' } }, labels[role])),
                        react_1.default.createElement(console_1.ThemeSwitch, { mode: mode, onChange: this.changeTheme }),
                        react_1.default.createElement(ui_1.Button, { className: "signout", icon: "LogOut", onClick: this.signOut },
                            react_1.default.createElement("span", null, "Sign out")),
                        react_1.default.createElement(caresync_logo_1.CareSyncLogo, { size: 16, variant: "powered" }))),
                react_1.default.createElement("main", { className: "shell-main" },
                    react_1.default.createElement("div", { className: "desktop-only row end", style: { marginBottom: 12 } },
                        react_1.default.createElement("small", null, new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' })),
                        react_1.default.createElement(console_1.ThemeSwitch, { mode: mode, onChange: this.changeTheme })),
                    this.renderScreen()),
                role === 'patient' && react_1.default.createElement("nav", { className: "bottom-nav", "aria-label": "Patient navigation" }, roleNav.slice(0, 4).map(([label, path, icon]) => react_1.default.createElement("button", { key: path, className: active === path ? 'active' : '', onClick: () => this.go(path) },
                    react_1.default.createElement(ui_1.Icon, { name: icon }),
                    label === 'Health Records' ? 'Records' : label))));
        }
        return react_1.default.createElement("div", null,
            demo,
            content,
            toast && react_1.default.createElement("div", { className: "toast", role: "status" },
                react_1.default.createElement(ui_1.Icon, { name: "Check" }),
                toast),
            idle && react_1.default.createElement("div", { className: "modal" },
                react_1.default.createElement(ui_1.Card, { className: "stack" },
                    react_1.default.createElement("h2", null, "Session timeout"),
                    react_1.default.createElement("p", null, "You will be signed out in 60 seconds."),
                    react_1.default.createElement(ui_1.Button, { kind: "primary", onClick: () => { this.lastActivity = Date.now(); this.setState({ idle: false }); } }, "Stay signed in"))));
    }
}
exports.default = App;

},
"src/features/clinical":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Pharmacy = exports.Consultation = void 0;
exports.Dashboard = Dashboard;
const react_1 = __importDefault(require("react"));
const ui_1 = require("../components/ui/ui");
const seed_1 = require("../mock/seed");
const rules_1 = require("../lib/pharmacy/rules");
class Consultation extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { code: (0, rules_1.prescriptionCode)(), lines: seed_1.medicines.map(m => ({ ...m })), note: '', reason: '', override: false, issued: false };
        this.edit = (i, k, v) => this.setState(s => ({ lines: s.lines.map((m, j) => j === i ? { ...m, [k]: v } : m) }));
    }
    render() { const { code, lines, note, reason, override, issued } = this.state; const names = lines.map(m => (m.name + ' ' + m.generic).toLowerCase()).join(' '), allergy = /amoxicillin|penicillin/.test(names), interaction = names.includes('warfarin') && names.includes('aspirin'), canIssue = lines.length > 0 && lines.every(m => m.name.trim() && m.dose.trim() && m.duration.trim()) && (!allergy || (override && reason.trim())) && !issued; return react_1.default.createElement("div", { className: "stack" },
        react_1.default.createElement(ui_1.PageHead, { title: "Consultation desk: Dr. Asim Qureshi", subtitle: "Cardiology OPD. Active session" }),
        react_1.default.createElement(ui_1.Card, { className: "row" },
            react_1.default.createElement(ui_1.Icon, { name: "User" }),
            react_1.default.createElement("strong", null, "Current patient: Zainab Bibi."),
            " 48 years, female. MRN 482-1093"),
        react_1.default.createElement("div", { className: "split" },
            react_1.default.createElement("div", { className: "stack" },
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("h2", null, "Patient summary"),
                    react_1.default.createElement("h3", null, "Zainab Bibi"),
                    react_1.default.createElement("p", null, "48 years, female \u00B7 MRN 482-1093"),
                    react_1.default.createElement("h3", null, "Primary diagnosis"),
                    react_1.default.createElement("p", null, "Hypertension, Post-MI follow-up"),
                    react_1.default.createElement("h3", null, "Vitals"),
                    react_1.default.createElement("p", null, "BP 138/86 mmHg, HR 72 bpm, Weight 64 kg"),
                    react_1.default.createElement(ui_1.Banner, { tone: "warn" }, "Allergy alert: Penicillin sensitive. Severe urticaria reported, record 04.")),
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("h2", null, "Past visits"),
                    seed_1.visits.map(v => react_1.default.createElement("div", { key: v[0] },
                        react_1.default.createElement("div", { className: "separator" }),
                        react_1.default.createElement("small", null,
                            v[0],
                            " \u00B7 ",
                            v[2]),
                        react_1.default.createElement("h3", null, v[1]),
                        react_1.default.createElement("p", null, v[3]))))),
            react_1.default.createElement(ui_1.Card, { className: "stack" },
                react_1.default.createElement("div", { className: "row between" },
                    react_1.default.createElement("h2", null, "New digital prescription"),
                    react_1.default.createElement(ui_1.Tag, null,
                        react_1.default.createElement("span", { className: "mono" }, code))),
                react_1.default.createElement("div", { className: "consult-table" },
                    react_1.default.createElement(ui_1.Table, { head: ['Medicine name', 'Dose', 'Frequency', 'Duration', 'Remove'] }, lines.map((m, i) => react_1.default.createElement("tr", { key: i },
                        react_1.default.createElement("td", null,
                            react_1.default.createElement("input", { className: "input", "aria-label": `Medicine ${i + 1}`, value: m.name, onChange: e => this.edit(i, 'name', e.target.value), disabled: issued }),
                            react_1.default.createElement("small", null, m.generic)),
                        react_1.default.createElement("td", null,
                            react_1.default.createElement("input", { className: "input", "aria-label": `Dose ${i + 1}`, value: m.dose, onChange: e => this.edit(i, 'dose', e.target.value), disabled: issued })),
                        react_1.default.createElement("td", null,
                            react_1.default.createElement("select", { "aria-label": `Frequency ${i + 1}`, value: m.frequency, onChange: e => this.edit(i, 'frequency', e.target.value), disabled: issued }, [...new Set([m.frequency, '1 tab daily, morning (OD)', 'Twice daily (BD)', '1 tab at night (HS)', 'As needed (PRN)'])].map(f => react_1.default.createElement("option", { key: f }, f)))),
                        react_1.default.createElement("td", null,
                            react_1.default.createElement("input", { className: "input", "aria-label": `Duration ${i + 1}`, value: m.duration, onChange: e => this.edit(i, 'duration', e.target.value), disabled: issued })),
                        react_1.default.createElement("td", null,
                            react_1.default.createElement(ui_1.Button, { icon: "X", "aria-label": `Remove medication ${i + 1}`, disabled: issued, onClick: () => this.setState({ lines: lines.filter((_, j) => j !== i) }) })))))),
                react_1.default.createElement("button", { className: "link row", disabled: issued, onClick: () => this.setState({ lines: [...lines, { name: '', generic: '', dose: '', frequency: '1 tab daily, morning (OD)', duration: '30 days', batch: '', expiry: '2028-06', qty: '', shelf: '', total: 0 }] }) },
                    react_1.default.createElement(ui_1.Icon, { name: "Plus" }),
                    "Add medication row"),
                react_1.default.createElement(ui_1.Banner, { tone: interaction ? 'danger' : 'ok' }, interaction ? 'Possible interaction: warfarin and aspirin' : 'No interactions found for these medicines (mock check)'),
                allergy && react_1.default.createElement("div", { className: "stack" },
                    react_1.default.createElement(ui_1.Banner, { tone: "danger" }, "Allergy conflict: penicillin sensitivity. Issuing is blocked."),
                    react_1.default.createElement("label", null,
                        react_1.default.createElement("input", { type: "checkbox", checked: override, onChange: e => this.setState({ override: e.target.checked }) }),
                        " Override with reason"),
                    override && react_1.default.createElement(ui_1.Field, { label: "Reason" },
                        react_1.default.createElement("textarea", { value: reason, onChange: e => this.setState({ reason: e.target.value }) }))),
                react_1.default.createElement(ui_1.Field, { label: "Prescription note" },
                    react_1.default.createElement("textarea", { value: note, onChange: e => this.setState({ note: e.target.value }), disabled: issued })),
                react_1.default.createElement("div", { className: "row between" },
                    react_1.default.createElement("small", null, "Digital signature: Dr. Asim Qureshi (PMDC #48192-S)"),
                    react_1.default.createElement(ui_1.Button, { kind: "primary", disabled: !canIssue, onClick: () => { const now = new Date(), until = new Date(now.getTime() + 90 * 86400000); this.props.issue({ id: 'rx-demo', code, status: 'Issued', medicines: lines, note: note + (reason ? ' Override reason: ' + reason : ''), issued: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }) + ', ' + now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' }) + ' PKT', validUntil: until.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }) }); this.setState({ issued: true }); } }, "Issue prescription")),
                issued && react_1.default.createElement(ui_1.Banner, null,
                    "Prescription ",
                    code,
                    " issued. Sent to the patient and the pharmacy.")))); }
}
exports.Consultation = Consultation;
const queue = [['T-041', 'Zainab Bibi', '48', '482-1093', 'Dr. Asim Qureshi', 'Ready to dispense'], ['T-042', 'Muhammad Farhan', '35', '482-0221', 'Dr. Kamran Siddiqui', 'Pending verification'], ['T-043', 'Amna Sheikh', '29', '482-0108', 'Dr. Sara Khan', 'Awaiting payment'], ['T-044', 'Hamza Tariq', '11', '482-0324', 'Dr. Bilal Ahmed', 'Ready to dispense'], ['T-045', 'Fatima Jamil', '42', '482-0705', 'Dr. Farah Jamil', 'Completed']];
class Pharmacy extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { scan: '', message: 'Enter or scan a batch code to verify expiry and stock.', scanError: false, otp: '', filter: 'All', priority: false, held: false, lookup: '' };
        this.scanRef = react_1.default.createRef();
        this.replace = (i) => {
            const rx = this.props.rx;
            if (this.props.readOnly || rx.status === 'Dispensed' || !rx.medicines[i].name.toLowerCase().includes('risek'))
                return;
            this.props.update({ ...rx, medicines: rx.medicines.map((m, j) => i === j ? { ...m, batch: 'B3310', expiry: '2028-06', scanned: true } : m) });
            this.props.toast('Batch replaced');
            this.setState({ message: 'Batch B3310 is valid. Expires Jun 2028.', scanError: false });
        };
        this.check = () => {
            const rx = this.props.rx, code = this.state.scan.trim().toUpperCase();
            if (!code)
                return;
            let message = '', scanError = false;
            const index = rx.medicines.findIndex(m => m.batch === code);
            if (index >= 0) {
                const m = rx.medicines[index];
                scanError = (0, rules_1.expired)(m.expiry);
                message = scanError ? `Batch ${code} expired ${(0, rules_1.expiryLabel)(m.expiry)}. Payment is blocked.` : `Batch ${code} is valid. Expires ${(0, rules_1.expiryLabel)(m.expiry)}.`;
                if (!scanError)
                    this.props.update({ ...rx, medicines: rx.medicines.map((m, i) => i === index ? { ...m, scanned: true } : m) });
            }
            else if (code === 'B3310' && rx.medicines.some(m => m.name.includes('Risek'))) {
                this.replace(rx.medicines.findIndex(m => m.name.includes('Risek')));
                message = 'Batch B3310 is valid. Expires Jun 2028.';
            }
            else if (code === 'B3310') {
                message = 'This batch is not on this prescription.';
                scanError = true;
            }
            else {
                message = `Batch ${code} was not found in stock or on this prescription.`;
                scanError = true;
            }
            this.setState({ scan: '', message, scanError });
            this.scanRef.current?.focus();
        };
    }
    render() {
        const { rx, readOnly } = this.props, { scan, message, scanError, otp, filter, priority, held, lookup } = this.state, blocked = rx.medicines.some(m => (0, rules_1.expired)(m.expiry)), done = rx.status === 'Dispensed', stale = Date.parse(rx.validUntil) < Date.parse((0, rules_1.localDate)()), disabled = !!readOnly || blocked || done || stale || held, amount = (0, rules_1.totals)(rx.medicines), status = done ? 'Dispensed' : blocked ? 'Blocked: expired batch' : held ? 'On hold' : 'Ready to dispense';
        return react_1.default.createElement("div", null,
            react_1.default.createElement(ui_1.PageHead, { title: "Pharmacy dispensing", subtitle: "Verify prescriptions, scan batches and dispense medicines safely." }),
            readOnly && react_1.default.createElement(ui_1.Banner, null, "Viewing as CareSync owner. Synthetic demonstration only; patient details hidden."),
            react_1.default.createElement("div", { className: "filters" },
                ['All', 'Pending verification', 'Ready to dispense', 'Awaiting payment', 'Completed'].map(f => react_1.default.createElement(ui_1.Button, { key: f, className: f === filter ? 'active' : '', onClick: () => this.setState({ filter: f }) }, f)),
                react_1.default.createElement("label", { className: "row" },
                    react_1.default.createElement("input", { type: "checkbox", checked: priority, onChange: e => this.setState({ priority: e.target.checked }) }),
                    "Priority orders only")),
            react_1.default.createElement("div", { className: "split pharmacy-split" },
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("h2", null, "Prescription queue"),
                    react_1.default.createElement(ui_1.Field, { label: "Prescription ID" },
                        react_1.default.createElement("input", { className: "mono", placeholder: "RX-XXXX-XXXX", value: lookup, onChange: e => this.setState({ lookup: e.target.value.toUpperCase() }) })),
                    react_1.default.createElement("div", { className: "separator" }),
                    react_1.default.createElement("div", { className: "queue-list" }, queue.filter((q, i) => (!priority || i === 0) && (filter === 'All' || (i === 0 && done ? filter === 'Completed' : q[5] === filter)) && (!lookup || (i === 0 && rx.code.includes(lookup)))).map((q, i) => react_1.default.createElement("div", { key: q[0], className: 'queue-item ' + (q[0] === 'T-041' ? 'selected' : '') },
                        react_1.default.createElement("div", { className: "row between" },
                            react_1.default.createElement("small", { className: "mono" }, q[0]),
                            react_1.default.createElement(ui_1.Tag, { tone: q[0] === 'T-041' && blocked ? 'danger' : undefined }, q[0] === 'T-041' ? status : q[5])),
                        react_1.default.createElement("strong", null, readOnly ? 'Demo token ' + q[0] : q[1]),
                        !readOnly && react_1.default.createElement("p", null,
                            q[2],
                            " years \u00B7 MRN \u2022\u2022\u2022-",
                            q[3].slice(-4)),
                        react_1.default.createElement("p", null, q[4]),
                        q[0] !== 'T-041' && react_1.default.createElement("small", null, "Queue preview"))))),
                react_1.default.createElement(ui_1.Card, { className: "stack" },
                    react_1.default.createElement("div", { className: "row between" },
                        react_1.default.createElement("div", null,
                            react_1.default.createElement("h2", null, readOnly ? 'Demo prescription' : 'Zainab Bibi'),
                            react_1.default.createElement("p", null,
                                !readOnly ? '48 years, female · MRN 482-1093 · ' : '',
                                "Dr. Asim Qureshi"),
                            react_1.default.createElement("small", null,
                                "Issued ",
                                rx.issued)),
                        react_1.default.createElement("div", null,
                            react_1.default.createElement("small", null, "Prescription ID"),
                            react_1.default.createElement("div", { className: "mono rx-id" }, rx.code))),
                    react_1.default.createElement(ui_1.Banner, { tone: "warn" }, "Allergy alert: Penicillin sensitive"),
                    react_1.default.createElement("div", { className: "scan-field" },
                        react_1.default.createElement(ui_1.Field, { label: "Scan batch" },
                            react_1.default.createElement("input", { ref: el => { this.scanRef.current = el; }, className: "mono", value: scan, placeholder: "Enter batch code (e.g. B4028)", disabled: !!readOnly || done, onChange: e => this.setState({ scan: e.target.value }), onKeyDown: e => {
                                    if (e.key === 'Enter')
                                        this.check();
                                } })),
                        react_1.default.createElement(ui_1.Button, { onClick: this.check, disabled: !!readOnly || done }, "Check")),
                    react_1.default.createElement("small", { role: "status", style: { color: scanError ? 'var(--danger)' : 'var(--muted)' } }, message),
                    react_1.default.createElement(ui_1.Table, { head: ['Medicine', 'Dosage', 'Batch', 'Expiry', 'Qty', 'Shelf', 'Total PKR'] }, rx.medicines.map((m, i) => { const ex = (0, rules_1.expired)(m.expiry); return react_1.default.createElement("tr", { key: i, className: ex ? 'danger' : '' },
                        react_1.default.createElement("td", null,
                            react_1.default.createElement("strong", null, m.name),
                            react_1.default.createElement("small", null, m.generic)),
                        react_1.default.createElement("td", null, m.dose),
                        react_1.default.createElement("td", { className: "mono" },
                            m.batch,
                            m.scanned && react_1.default.createElement("small", null, "Scanned")),
                        react_1.default.createElement("td", null,
                            (0, rules_1.expiryLabel)(m.expiry),
                            ex ? react_1.default.createElement("div", { className: "stack", style: { gap: 4 } },
                                react_1.default.createElement(ui_1.Tag, { tone: "danger" }, "Expired"),
                                react_1.default.createElement(ui_1.Button, { disabled: !!readOnly || done || !m.name.toLowerCase().includes('risek'), onClick: () => this.replace(i) }, "Replace batch")) : (0, rules_1.expiringSoon)(m.expiry) ? react_1.default.createElement("div", null,
                                react_1.default.createElement(ui_1.Tag, { tone: "warn" }, "Expires soon")) : null),
                        react_1.default.createElement("td", null, m.qty),
                        react_1.default.createElement("td", null, m.shelf),
                        react_1.default.createElement("td", { className: "num" }, ex ? 'Blocked' : m.total.toFixed(2))); })),
                    blocked && react_1.default.createElement(ui_1.Banner, { tone: "danger" }, "Expired batch. Dispensing is blocked until the batch is replaced."),
                    stale && react_1.default.createElement(ui_1.Banner, { tone: "danger" }, "This prescription has expired."),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("h3", null, "Physician note"),
                        react_1.default.createElement("p", null, rx.note)),
                    react_1.default.createElement("div", { className: "totals" }, [['Subtotal', amount.subtotal], ['Hospital subsidy (10%)', -amount.subsidy], ['Sales tax (0%)', amount.tax], ['Net total', amount.net]].map(([label, v]) => react_1.default.createElement("div", { className: "row between", key: label },
                        react_1.default.createElement("span", null, label),
                        react_1.default.createElement("span", { className: "num" }, (0, rules_1.money)(Number(v)))))),
                    react_1.default.createElement("div", { className: "separator" }),
                    react_1.default.createElement(ui_1.Field, { label: "Patient OTP" },
                        react_1.default.createElement("input", { className: "mono", inputMode: "numeric", maxLength: 6, disabled: disabled, placeholder: "Enter six-digit code", value: otp, onChange: e => this.setState({ otp: e.target.value.replace(/\D/g, '').slice(0, 6) }) })),
                    react_1.default.createElement("div", { className: "sticky" },
                        react_1.default.createElement("div", null,
                            react_1.default.createElement("small", null, readOnly ? 'Read-only demonstration' : done ? 'Prescription already dispensed' : blocked ? 'Replace the expired batch to continue' : stale ? 'Prescription expired' : held ? 'Resume the order to continue' : otp.length !== 6 ? 'Enter the patient OTP to continue' : 'Ready to dispense')),
                        react_1.default.createElement("div", { className: "row end" },
                            react_1.default.createElement(ui_1.Button, { onClick: () => window.print(), disabled: !!readOnly, icon: "FileText" }, "Print labels"),
                            react_1.default.createElement(ui_1.Button, { disabled: !!readOnly || done, onClick: () => this.setState({ held: !held }) }, held ? 'Resume order' : 'Hold order'),
                            react_1.default.createElement(ui_1.Button, { kind: "primary", disabled: disabled || otp.length !== 6, onClick: () => {
                                    if (disabled || otp.length !== 6)
                                        return;
                                    const next = { ...rx, status: 'Dispensed' };
                                    if (this.props.onDispense(next, otp))
                                        this.props.toast('Dispensed');
                                } }, "Confirm payment and dispense"))),
                    done && react_1.default.createElement(ui_1.Banner, null, "Dispensed. Receipt saved and today's report updated."))));
    }
}
exports.Pharmacy = Pharmacy;
function Dashboard({ role, go }) { return react_1.default.createElement("div", { className: "stack" },
    react_1.default.createElement(ui_1.PageHead, { title: "Dashboard", subtitle: role === 'doctor' ? 'Today’s appointments and consultations' : 'Hospital activity overview' }),
    role === 'doctor' ? react_1.default.createElement(ui_1.Card, null,
        react_1.default.createElement("h2", null, "Today\u2019s appointments"),
        react_1.default.createElement(ui_1.Table, { head: ['Time', 'Patient', 'Status', 'Action'] },
            react_1.default.createElement("tr", null,
                react_1.default.createElement("td", null, "16:30"),
                react_1.default.createElement("td", null,
                    "Zainab Bibi",
                    react_1.default.createElement("small", null, "MRN \u2022\u2022\u2022-1093")),
                react_1.default.createElement("td", null,
                    react_1.default.createElement(ui_1.Tag, null, "Ready")),
                react_1.default.createElement("td", null,
                    react_1.default.createElement(ui_1.Button, { kind: "primary", onClick: () => go('consult/appt-demo') }, "Start consultation"))))) : react_1.default.createElement("div", { className: "grid4" },
        react_1.default.createElement(ui_1.Summary, { label: "Appointments today", value: 152, note: "Hospital activity" }),
        react_1.default.createElement(ui_1.Summary, { label: "Prescriptions today", value: 102, note: "Issued and dispensed" }),
        react_1.default.createElement(ui_1.Summary, { label: "Doctors", value: 24, note: "Active practitioners" }),
        react_1.default.createElement(ui_1.Summary, { label: "Pharmacy sales in PKR", value: "48,500", note: "Daily revenue" }))); }

},
"src/features/console":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Branding = void 0;
exports.ThemeSwitch = ThemeSwitch;
exports.Console = Console;
exports.BrandPreview = BrandPreview;
const react_1 = __importDefault(require("react"));
const caresync_logo_1 = require("../components/brand/caresync-logo");
const ui_1 = require("../components/ui/ui");
const colour_1 = require("../lib/brand/colour");
function ThemeSwitch({ mode, onChange }) { return react_1.default.createElement("div", { className: "theme-switch", "aria-label": "Colour theme" }, ['light', 'dark'].map(m => react_1.default.createElement("button", { key: m, className: m === mode ? 'active' : '', "aria-pressed": m === mode, "aria-label": m + ' theme', onClick: () => onChange(m) },
    react_1.default.createElement(ui_1.Icon, { name: m === 'light' ? 'Sun' : 'Moon' })))); }
function Console({ hospitals, mode, theme, add, open }) { return react_1.default.createElement(ConsoleBody, { hospitals: hospitals, mode: mode, theme: theme, add: add, open: open }); }
class ConsoleBody extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { query: '' };
    }
    render() { const { hospitals: h, mode, theme, add, open } = this.props, q = this.state.query.toLowerCase(), rows = h.filter(x => [x.name, x.city, x.plan].join(' ').toLowerCase().includes(q)); return react_1.default.createElement("div", null,
        react_1.default.createElement("header", { className: "console-head" },
            react_1.default.createElement(caresync_logo_1.CareSyncLogo, null),
            react_1.default.createElement("div", { className: "right" },
                react_1.default.createElement("span", { className: "row founder" },
                    react_1.default.createElement(ui_1.Icon, { name: "User" }),
                    " Raiyan ur Rehman Khan, Founder"),
                react_1.default.createElement(ThemeSwitch, { mode: mode, onChange: theme }),
                react_1.default.createElement(ui_1.Button, { kind: "primary", icon: "Plus", onClick: add }, "Add hospital"))),
        react_1.default.createElement("main", { className: "console-content" },
            react_1.default.createElement("div", { className: "grid4" },
                react_1.default.createElement(ui_1.Summary, { label: "Hospitals connected", value: h.length, note: 'Across ' + new Set(h.map(x => x.city)).size + ' cities' }),
                react_1.default.createElement(ui_1.Summary, { label: "Doctors", value: h.reduce((a, x) => a + x.doctors, 0), note: "Active practitioners" }),
                react_1.default.createElement(ui_1.Summary, { label: "Appointments today", value: h.reduce((a, x) => a + x.appointments, 0), note: "Refreshed 2m ago" }),
                react_1.default.createElement(ui_1.Summary, { label: "Prescriptions today", value: h.reduce((a, x) => a + x.prescriptions, 0), note: "Dispensed and issued" })),
            react_1.default.createElement("div", { className: "console-columns" },
                react_1.default.createElement(ui_1.Card, { className: "table-card" },
                    react_1.default.createElement("div", { className: "card-top row between" },
                        react_1.default.createElement("div", null,
                            react_1.default.createElement("h2", null, "Connected hospitals"),
                            react_1.default.createElement("p", null,
                                h.length,
                                " healthcare facilities active on platform")),
                        react_1.default.createElement(ui_1.SearchBox, { placeholder: "Search hospitals, cities or plans", value: this.state.query, onChange: query => this.setState({ query }) })),
                    react_1.default.createElement(ui_1.Table, { head: ['Hospital', 'City', 'Status', 'Doctors', 'Plan', 'Actions'] }, rows.map(x => react_1.default.createElement("tr", { key: x.id },
                        react_1.default.createElement("td", null,
                            react_1.default.createElement("span", { className: "row nowrap" },
                                react_1.default.createElement(ui_1.HospitalLogo, { hospital: x }),
                                react_1.default.createElement("strong", null, x.name))),
                        react_1.default.createElement("td", null, x.city),
                        react_1.default.createElement("td", null,
                            react_1.default.createElement(ui_1.Tag, null, x.status)),
                        react_1.default.createElement("td", { className: "num" }, x.doctors),
                        react_1.default.createElement("td", null, x.plan),
                        react_1.default.createElement("td", null,
                            react_1.default.createElement(ui_1.Button, { onClick: () => open(x) }, "Open"))))),
                    !rows.length && react_1.default.createElement("div", { className: "card-top muted" }, "No hospital matches your search.")),
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("h2", null, "System health"),
                    react_1.default.createElement("div", { className: "system-row" },
                        react_1.default.createElement("span", { className: "muted" }, "Uptime"),
                        react_1.default.createElement("strong", null, "99.98%")),
                    react_1.default.createElement("div", { className: "system-row" },
                        react_1.default.createElement("span", { className: "muted" }, "Last backup"),
                        react_1.default.createElement("span", null, "Today, 02:00 PKT")),
                    react_1.default.createElement("div", { className: "system-row" },
                        react_1.default.createElement("span", { className: "muted" }, "Status"),
                        react_1.default.createElement("span", null,
                            react_1.default.createElement("i", { className: "status-dot" }),
                            "Operational")),
                    react_1.default.createElement("div", { className: "separator" }),
                    react_1.default.createElement("div", { className: "privacy" },
                        react_1.default.createElement(ui_1.Icon, { name: "Lock" }),
                        "Patient data: Not visible here"))))); }
}
function BrandPreview({ hospital, brand, mode }) { return react_1.default.createElement("div", null,
    react_1.default.createElement("small", null, mode === 'light' ? 'Light preview' : 'Dark preview'),
    react_1.default.createElement("div", { className: "preview", "data-theme": mode, style: (0, colour_1.derive)(brand, mode) },
        react_1.default.createElement("div", { className: "mini-header" },
            react_1.default.createElement(ui_1.HospitalLogo, { hospital: { ...hospital, brand }, size: 20 }),
            react_1.default.createElement("strong", null, hospital.name || 'Hospital name')),
        react_1.default.createElement("div", { className: "mini-body" },
            react_1.default.createElement("div", { className: "mini-nav" },
                react_1.default.createElement("span", null, "Home"),
                react_1.default.createElement("span", null, "Appointments"),
                react_1.default.createElement("span", null, "Reports")),
            react_1.default.createElement("div", { className: "mini-main" },
                react_1.default.createElement("strong", null, "Dashboard"),
                react_1.default.createElement("div", { className: "mini-box row between" },
                    "Appointments ",
                    react_1.default.createElement("strong", null, "24")),
                react_1.default.createElement("div", { className: "mini-box row between" },
                    "Prescriptions ",
                    react_1.default.createElement("span", { className: "mini-button" }, "View")),
                react_1.default.createElement("span", { className: "mini-button" }, "Book appointment"))))); }
class Branding extends react_1.default.Component {
    constructor(p) {
        super(p);
        this.nameInput = react_1.default.createRef();
        this.dialog = react_1.default.createRef();
        this.previous = null;
        this.key = (e) => {
            if (e.key === 'Escape')
                this.props.onClose();
            if (e.key === 'Tab') {
                const f = this.dialog.current?.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)');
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
            }
        };
        this.setBrand = (brand) => this.setState({ brand, fields: { primary: brand.primary, accent: brand.accent, neutral: brand.neutral } });
        this.upload = async (file) => {
            if (!file)
                return;
            try {
                const { logo, colours } = await (0, colour_1.readLogo)(file);
                this.setBrand({ ...((colours || colour_1.defaults)), logo, file: file.name, size: file.size });
                this.setState({ error: '', detected: colours ? 'Colours detected from your hospital logo.' : 'No strong colour found. Type a hex colour.' });
            }
            catch (e) {
                this.setState({ error: e instanceof Error ? e.message : 'Use a PNG, JPG, SVG or WebP file under 2 MB.' });
            }
        };
        this.reset = () => { const { logo, file, size, greeting } = this.state.brand; this.setBrand({ ...colour_1.defaults, logo, file, size, greeting }); this.setState({ detected: 'Default CareSync colours restored.', error: '' }); };
        this.save = () => {
            if (!this.state.name.trim()) {
                this.props.toast('Enter the hospital name first');
                this.nameInput.current?.focus();
                return;
            }
            if (Object.values(this.state.fields).some(x => !(0, colour_1.validHex)(x))) {
                this.setState({ error: 'Enter a 6-digit hex colour' });
                return;
            }
            this.props.save({ ...this.props.hospital, name: this.state.name.trim(), city: this.state.city, brand: this.state.brand, symbol: this.state.symbol });
        };
        const b = p.hospital.brand;
        this.state = { name: p.hospital.name, city: p.hospital.city, brand: b, fields: { primary: b.primary, accent: b.accent, neutral: b.neutral }, error: '', detected: '', symbol: p.hospital.symbol };
    }
    componentDidMount() {
        if (this.props.sheet) {
            this.previous = document.activeElement;
            this.nameInput.current?.focus();
            document.addEventListener('keydown', this.key);
        }
    }
    componentWillUnmount() { document.removeEventListener('keydown', this.key); this.previous?.focus(); }
    render() { const { sheet, onClose } = this.props, { name, city, brand, fields, error, detected, symbol } = this.state, h = { ...this.props.hospital, name, city, brand, symbol }; const content = react_1.default.createElement("div", { className: "stack" },
        sheet && react_1.default.createElement("div", { className: "stack" },
            react_1.default.createElement(ui_1.Field, { label: "Hospital name" },
                react_1.default.createElement("input", { ref: el => { this.nameInput.current = el; }, placeholder: "Enter hospital name", value: name, onChange: e => this.setState({ name: e.target.value }) })),
            react_1.default.createElement(ui_1.Field, { label: "City" },
                react_1.default.createElement("select", { value: city, onChange: e => this.setState({ city: e.target.value }) }, ['Karachi', 'Lahore', 'Islamabad', 'Multan', 'Peshawar', 'Quetta', 'Rawalpindi', 'Faisalabad', 'Other'].map(c => react_1.default.createElement("option", { key: c }, c))))),
        react_1.default.createElement(ui_1.Card, null,
            react_1.default.createElement("h2", null, "Hospital logo"),
            brand.logo || (!sheet && symbol !== 'initial') ? react_1.default.createElement("div", { className: "row between" },
                react_1.default.createElement("div", { className: "row" },
                    react_1.default.createElement(ui_1.HospitalLogo, { hospital: h, size: 48 }),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("strong", null, name),
                        react_1.default.createElement("small", { style: { display: 'block' } },
                            brand.file || 'meher_logo.svg',
                            " (",
                            brand.size ? Math.ceil(brand.size / 1024) : 24,
                            " KB)"))),
                react_1.default.createElement(ui_1.Button, { onClick: () => { this.setBrand({ ...brand, logo: undefined, file: undefined, size: undefined }); this.setState({ symbol: 'initial' }); } }, "Remove")) : null,
            react_1.default.createElement("label", { className: "upload", onDragOver: e => e.preventDefault(), onDrop: e => { e.preventDefault(); this.upload(e.dataTransfer.files[0]); } },
                react_1.default.createElement(ui_1.Icon, { name: "Upload" }),
                react_1.default.createElement("strong", null, brand.logo || !sheet ? 'Change logo' : 'Upload hospital logo'),
                react_1.default.createElement("small", null, "PNG, JPG, SVG or WebP. Maximum 2 MB"),
                react_1.default.createElement("input", { "aria-label": "Upload hospital logo", type: "file", accept: "image/png,image/jpeg,image/svg+xml,image/webp", onChange: e => this.upload(e.target.files?.[0]) })),
            react_1.default.createElement("small", null, "Recommended: SVG or transparent PNG, at least 256 by 256 pixels."),
            error && react_1.default.createElement("p", { role: "alert", style: { color: 'var(--danger)' } }, error)),
        react_1.default.createElement(ui_1.Card, null,
            react_1.default.createElement("h2", null, "Detected colour swatches"),
            react_1.default.createElement("p", null, detected || (sheet ? 'Default CareSync colours are used until a logo is added.' : 'Extracted from your hospital logo. These set your accent and navigation colours.')),
            react_1.default.createElement("div", { className: "swatches" }, ['primary', 'accent', 'neutral'].map((key, i) => react_1.default.createElement("div", { className: "swatch", key: key },
                react_1.default.createElement("strong", null, key[0].toUpperCase() + key.slice(1)),
                react_1.default.createElement("span", { className: "colour-chip", style: { background: brand[key] } }),
                react_1.default.createElement("input", { "aria-label": key + ' hex colour', value: fields[key], onChange: e => { const value = e.target.value; this.setState(s => ({ fields: { ...s.fields, [key]: value }, brand: (0, colour_1.validHex)(value) ? { ...s.brand, [key]: value, default: false } : s.brand })); } }),
                !(0, colour_1.validHex)(fields[key]) ? react_1.default.createElement("small", { style: { color: 'var(--danger)' } }, "Enter a 6-digit hex colour") : react_1.default.createElement("small", null, ['Dominant', 'Buttons and interactive', 'Text and borders'][i]),
                !brand.default && key !== 'neutral' && (0, colour_1.derive)(brand, key === 'primary' ? 'light' : 'dark')['--accent']?.toLowerCase() !== brand[key].toLowerCase() && react_1.default.createElement("small", null, "Adjusted for readability")))),
            react_1.default.createElement("small", null, "Change a hex value to override it. Colours are adjusted automatically to stay readable.")),
        react_1.default.createElement(ui_1.Card, null,
            react_1.default.createElement("h2", null, sheet ? 'Preview' : 'Theme previews in detected colours'),
            react_1.default.createElement("div", { className: "grid2" },
                react_1.default.createElement(BrandPreview, { hospital: h, brand: brand, mode: "light" }),
                react_1.default.createElement(BrandPreview, { hospital: h, brand: brand, mode: "dark" }))),
        !sheet && react_1.default.createElement(ui_1.Card, null,
            react_1.default.createElement(ui_1.Field, { label: "Greeting" },
                react_1.default.createElement("select", { value: brand.greeting || 'Time of day', onChange: e => this.setBrand({ ...brand, greeting: e.target.value }) },
                    react_1.default.createElement("option", null, "Time of day"),
                    react_1.default.createElement("option", null, "Assalam-o-Alaikum"))))); const actions = react_1.default.createElement("div", { className: "row end" },
        sheet && react_1.default.createElement(ui_1.Button, { onClick: onClose }, "Cancel"),
        react_1.default.createElement(ui_1.Button, { onClick: this.reset }, "Reset to default"),
        react_1.default.createElement(ui_1.Button, { kind: "primary", onClick: this.save }, sheet ? 'Finalize and add' : 'Save theme')); return sheet ? react_1.default.createElement("div", { className: "sheet-overlay", onClick: onClose },
        react_1.default.createElement("div", { role: "dialog", "aria-modal": "true", "aria-label": "Add a hospital", className: "sheet", ref: el => { this.dialog.current = el; }, onClick: e => e.stopPropagation() },
            react_1.default.createElement("div", { className: "sheet-head row between" },
                react_1.default.createElement("div", null,
                    react_1.default.createElement("h1", null, "Add a hospital"),
                    react_1.default.createElement("p", null, "Set up a new hospital and its identity")),
                react_1.default.createElement(ui_1.Button, { "aria-label": "Close", icon: "X", onClick: onClose })),
            react_1.default.createElement("div", { className: "sheet-body" }, content),
            react_1.default.createElement("div", { className: "sheet-foot" }, actions))) : react_1.default.createElement("div", null,
        react_1.default.createElement("p", { className: "small" }, "Settings / Branding"),
        react_1.default.createElement("div", { className: "page-head" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("h1", null, "Hospital branding and identity"),
                react_1.default.createElement("p", null, "Set the logo and colours used across the patient, doctor and pharmacy portals."))),
        content,
        react_1.default.createElement("div", { className: "sticky" },
            react_1.default.createElement("small", null, "Last saved: 12 Dec 2026, 11:20 PKT by Admin"),
            actions)); }
}
exports.Branding = Branding;

},
"src/features/other":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VideoRoom = exports.Reports = exports.Login = void 0;
const react_1 = __importDefault(require("react"));
const caresync_logo_1 = require("../components/brand/caresync-logo");
const ui_1 = require("../components/ui/ui");
const services_1 = require("../mock/services");
const rules_1 = require("../lib/pharmacy/rules");
class Login extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { email: '', password: '', role: 'doctor', show: false, step: 1, digits: ['', '', '', '', '', ''], error: '', attempts: 0, lockUntil: 0, issuedAt: 0 };
        this.signIn = () => {
            const { email, password, role, attempts, lockUntil } = this.state;
            if (Date.now() < lockUntil) {
                this.setState({ error: 'Too many attempts. Try again in 15 minutes.' });
                return;
            }
            if (!services_1.auth.verify(email, password, this.props.staff ? role : 'patient')) {
                this.setState({ attempts: attempts + 1, error: attempts >= 4 ? 'Too many attempts. Try again in 15 minutes.' : 'Email or password is incorrect.', lockUntil: attempts >= 4 ? Date.now() + 900000 : 0 });
                return;
            }
            this.setState({ step: 2, error: '', issuedAt: Date.now(), attempts: 0 });
        };
        this.verify = () => {
            if (Date.now() - this.state.issuedAt > 300000) {
                this.setState({ error: 'That code has expired. Request a new code.' });
                return;
            }
            if (!services_1.otp.verify(this.state.digits.join(''))) {
                this.setState({ error: 'That code is not correct. Check the code and try again.' });
                return;
            }
            this.props.onLogin(this.props.staff ? this.state.role : 'patient');
        };
        this.setDigit = (i, value) => {
            const d = value.replace(/\D/g, '');
            this.setState(s => { const digits = [...s.digits]; digits[i] = d.slice(-1); return { digits }; });
            if (d && i < 5)
                document.getElementById('otp-' + (i + 1))?.focus();
        };
    }
    render() {
        const { hospital, staff } = this.props, { email, password, role, show, step, digits, error } = this.state;
        return react_1.default.createElement("div", { className: "auth-page" },
            react_1.default.createElement("div", null,
                react_1.default.createElement(ui_1.Card, { className: "auth-card" },
                    react_1.default.createElement("div", { className: "auth-brand" },
                        react_1.default.createElement(ui_1.HospitalLogo, { hospital: hospital, size: 64 }),
                        react_1.default.createElement("h1", null, hospital.name),
                        react_1.default.createElement("p", null, "Hospital Management System")),
                    react_1.default.createElement("div", { className: "separator" }),
                    step === 1 ? react_1.default.createElement("form", { className: "stack", onSubmit: e => { e.preventDefault(); this.signIn(); } },
                        react_1.default.createElement("h2", null, "Sign in to your account"),
                        staff && react_1.default.createElement(ui_1.Field, { label: "Demo staff role" },
                            react_1.default.createElement("select", { value: role, onChange: e => this.setState({ role: e.target.value }) },
                                react_1.default.createElement("option", { value: "doctor" }, "Doctor"),
                                react_1.default.createElement("option", { value: "pharmacist" }, "Pharmacist"),
                                react_1.default.createElement("option", { value: "hospital_admin" }, "Hospital admin"))),
                        react_1.default.createElement(ui_1.Field, { label: "Email address" },
                            react_1.default.createElement("input", { type: "email", required: true, autoComplete: "email", value: email, onChange: e => this.setState({ email: e.target.value }), placeholder: "name@example.com" })),
                        react_1.default.createElement(ui_1.Field, { label: "Password" },
                            react_1.default.createElement("div", { className: "row nowrap" },
                                react_1.default.createElement("input", { required: true, type: show ? 'text' : 'password', autoComplete: "current-password", value: password, onChange: e => this.setState({ password: e.target.value }) }),
                                react_1.default.createElement(ui_1.Button, { type: "button", icon: show ? 'EyeOff' : 'Eye', "aria-label": show ? 'Hide password' : 'Show password', onClick: () => this.setState({ show: !show }) }))),
                        react_1.default.createElement("button", { className: "link", type: "button", onClick: () => this.setState({ error: 'If an account exists, a reset message will be sent (mock).' }) }, "Forgot password?"),
                        error && react_1.default.createElement(ui_1.Banner, { tone: "danger" }, error),
                        react_1.default.createElement(ui_1.Button, { kind: "primary", type: "submit", className: "full" }, "Sign in"),
                        react_1.default.createElement("small", null, "Demo only: any valid email, password demo1234."),
                        react_1.default.createElement("div", { className: "separator" }),
                        react_1.default.createElement("small", null, staff ? 'Staff login. Authorised personnel only.' : 'Patient sign in')) : react_1.default.createElement("form", { className: "stack", onSubmit: e => { e.preventDefault(); this.verify(); } },
                        react_1.default.createElement("h2", null, "Two-factor authentication"),
                        react_1.default.createElement("p", null, staff ? 'Enter the 6-digit code from your authenticator app' : 'Enter the 6-digit code sent to your mobile'),
                        react_1.default.createElement("div", { className: "otp-boxes", onPaste: e => { const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); e.preventDefault(); this.setState({ digits: Array.from({ length: 6 }, (_, i) => text[i] || '') }); } }, digits.map((d, i) => react_1.default.createElement("input", { className: "input", key: i, id: 'otp-' + i, "aria-label": 'Digit ' + (i + 1), inputMode: "numeric", value: d, maxLength: 1, onChange: e => this.setDigit(i, e.target.value), onKeyDown: e => {
                                if (e.key === 'Backspace' && !d && i > 0)
                                    document.getElementById('otp-' + (i - 1))?.focus();
                            } }))),
                        error && react_1.default.createElement(ui_1.Banner, { tone: "danger" }, error),
                        react_1.default.createElement(ui_1.Button, { kind: "primary", type: "submit", className: "full" }, "Verify"),
                        react_1.default.createElement("button", { className: "link", type: "button", onClick: () => this.setState({ step: 1, error: '', digits: ['', '', '', '', '', ''] }) }, "Back to sign in"),
                        react_1.default.createElement("small", null, "Security verification required. Demo: any six digits."))),
                react_1.default.createElement("div", { className: "auth-footer" },
                    react_1.default.createElement(caresync_logo_1.CareSyncLogo, { size: 16, variant: "powered" }))));
    }
}
exports.Login = Login;
class Reports extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { from: '2026-12-01', to: '2026-12-12', created: false };
    }
    render() { const { role, rx, hospital } = this.props; const { from, to, created } = this.state; const sale = rx.status === 'Dispensed'; const today = (0, rules_1.localDate)(); const dates = Array.from({ length: 12 }, (_, i) => `2026-12-${String(12 - i).padStart(2, '0')}`).filter(d => d >= from && d <= to); const make = (kind, date) => { const pharmacy = kind === 'pharmacy'; const lines = [hospital.name, `Date: ${date}`, pharmacy ? 'Pharmacist: Ayesha Rehman' : 'Doctor: Dr. Asim Qureshi', pharmacy ? 'Medicine | Batch | Quantity | Total PKR' : 'Doctor | Patients seen | Appointments | No-shows', ...(pharmacy ? (sale && date === today ? rx.medicines.map(m => `${m.name} | ${m.batch} | ${m.qty} | ${(0, rules_1.money)(m.total)}`) : ['No recorded mock sales for this date']) : ['Dr. Asim Qureshi | 18 | 20 | 2']), ...(pharmacy && sale && date === today ? [`Net revenue: ${(0, rules_1.money)((0, rules_1.totals)(rx.medicines).net)}`] : []), `Generated: ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Karachi' })} PKT`]; services_1.report.download(`${pharmacy ? 'pharmacy' : 'doctors'}-${date}.pdf`, pharmacy ? 'Pharmacy daily report' : 'Doctor patient counts', lines); }; const cards = [{ kind: 'pharmacy', title: 'Pharmacy daily report', sub: 'Daily dispensing volumes, drug use and PKR revenue' }, { kind: 'doctors', title: 'Doctor patient counts', sub: 'Daily consultations, completed appointments and OPD numbers' }].filter(c => role === 'hospital_admin' || role === 'pharmacist' && c.kind === 'pharmacy' || role === 'doctor' && c.kind === 'doctors'); return react_1.default.createElement("div", { className: "stack" },
        react_1.default.createElement(ui_1.PageHead, { title: "Reports and analytics", subtitle: "Automated clinical and financial reports" },
            react_1.default.createElement("div", { className: "row" },
                react_1.default.createElement(ui_1.Field, { label: "From" },
                    react_1.default.createElement("input", { type: "date", value: from, onChange: e => this.setState({ from: e.target.value }) })),
                react_1.default.createElement(ui_1.Field, { label: "To" },
                    react_1.default.createElement("input", { type: "date", value: to, onChange: e => this.setState({ to: e.target.value }) })))),
        react_1.default.createElement(ui_1.Banner, null, "Reports are created automatically every night at 23:55. (Scheduled generation is mocked.)"),
        react_1.default.createElement("div", { className: "grid2" }, cards.map(c => react_1.default.createElement(ui_1.Card, { key: c.kind },
            react_1.default.createElement("h2", null, c.title),
            react_1.default.createElement("p", null, c.sub),
            react_1.default.createElement("div", { className: "separator" }),
            react_1.default.createElement(ui_1.Table, { head: ['Date', 'Size', 'Action'] },
                react_1.default.createElement("tr", null,
                    react_1.default.createElement("td", null,
                        today,
                        " (Today)"),
                    react_1.default.createElement("td", null, created || sale ? 'Ready' : 'Ready after 23:55'),
                    react_1.default.createElement("td", null,
                        react_1.default.createElement(ui_1.Button, { icon: "Download", onClick: () => { this.setState({ created: true }); make(c.kind, today); } }, created || sale ? 'Download PDF' : 'Create report now'))),
                dates.map((date, i) => react_1.default.createElement("tr", { key: date },
                    react_1.default.createElement("td", null, new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })),
                    react_1.default.createElement("td", null,
                        i === 0 ? '142' : '128',
                        " KB"),
                    react_1.default.createElement("td", null,
                        react_1.default.createElement(ui_1.Button, { icon: "Download", onClick: () => make(c.kind, date) }, "Download PDF"))))),
            sale && c.kind === 'pharmacy' && react_1.default.createElement("div", { className: "stack" },
                react_1.default.createElement("div", { className: "separator" }),
                react_1.default.createElement("h3", null, "Today\u2019s recorded sale"),
                react_1.default.createElement(ui_1.Table, { head: ['Medicine', 'Batch', 'Quantity', 'Total'] }, rx.medicines.map(m => react_1.default.createElement("tr", { key: m.batch },
                    react_1.default.createElement("td", null, m.name),
                    react_1.default.createElement("td", { className: "mono" }, m.batch),
                    react_1.default.createElement("td", null, m.qty),
                    react_1.default.createElement("td", null, (0, rules_1.money)(m.total))))),
                react_1.default.createElement("strong", null,
                    "Net revenue ",
                    (0, rules_1.money)((0, rules_1.totals)(rx.medicines).net))))))); }
}
exports.Reports = Reports;
class VideoRoom extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { muted: false, camera: true, sharing: false, ended: false, settings: false, message: '', messages: [{ name: 'Dr. Asim Qureshi', time: '16:18', text: 'Good afternoon. How have you been feeling since your last visit?' }, { name: 'Zainab Bibi', time: '16:19', text: 'My blood pressure is better. I have my latest report ready.' }], seconds: 760 };
        this.send = () => {
            const message = this.state.message.trim();
            if (message)
                this.setState(s => ({ messages: [...s.messages, { name: 'You', text: message, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' }) }], message: '' }));
        };
    }
    componentDidMount() { this.timer = setInterval(() => this.setState(s => ({ seconds: s.seconds + 1 })), 1000); services_1.video.room('appt-demo'); }
    componentWillUnmount() { clearInterval(this.timer); }
    render() {
        const { muted, camera, sharing, ended, settings, message, messages, seconds } = this.state;
        return ended ? react_1.default.createElement(ui_1.Card, { className: "stack" },
            react_1.default.createElement("h2", null, "Consultation ended"),
            react_1.default.createElement("p", null, "Your mock consultation has finished."),
            react_1.default.createElement(ui_1.Button, { onClick: () => this.props.go('home') }, "Back to home")) : react_1.default.createElement("div", null,
            react_1.default.createElement(ui_1.PageHead, { title: "Video consultation", subtitle: "Dr. Asim Qureshi. Cardiology OPD" },
                react_1.default.createElement("div", { className: "row" },
                    react_1.default.createElement("span", { style: { color: 'var(--danger)' } }, "Live demo"),
                    react_1.default.createElement("span", { className: "mono" },
                        String(Math.floor(seconds / 60)).padStart(2, '0'),
                        ":",
                        String(seconds % 60).padStart(2, '0')))),
            react_1.default.createElement("div", { className: "video-grid" },
                react_1.default.createElement(ui_1.Card, null,
                    react_1.default.createElement("div", { className: "video-stage" },
                        react_1.default.createElement("div", { className: "video-avatar" }, "AQ"),
                        react_1.default.createElement("div", { className: "self-view" },
                            react_1.default.createElement("strong", null, camera ? 'ZB' : '—'),
                            react_1.default.createElement("span", null, "Zainab Bibi (You)")),
                        react_1.default.createElement("span", { className: "video-label" }, "Dr. Asim Qureshi (Consultant Cardiologist)")),
                    react_1.default.createElement("div", { className: "controls" },
                        react_1.default.createElement(ui_1.Button, { icon: muted ? 'MicOff' : 'Mic', onClick: () => this.setState({ muted: !muted }) }, muted ? 'Unmute' : 'Mute'),
                        react_1.default.createElement(ui_1.Button, { icon: camera ? 'Video' : 'VideoOff', onClick: () => this.setState({ camera: !camera }) }, "Camera"),
                        react_1.default.createElement(ui_1.Button, { icon: "Monitor", onClick: () => { this.setState({ sharing: !sharing }); this.props.toast(sharing ? 'Screen share stopped (mock)' : 'Screen share started (mock)'); } }, "Share screen"),
                        react_1.default.createElement(ui_1.Button, { icon: "Settings", onClick: () => this.setState({ settings: !settings }) }, "Settings"),
                        react_1.default.createElement(ui_1.Button, { kind: "destructive", icon: "PhoneOff", onClick: () => { clearInterval(this.timer); this.setState({ ended: true }); } }, "End call")),
                    settings && react_1.default.createElement(ui_1.Banner, null, "Camera and microphone controls are simulated in version 1."),
                    react_1.default.createElement("small", null, "Calls are for this appointment only. Video provider placeholder; no live media is transmitted.")),
                react_1.default.createElement(ui_1.Card, { className: "chat" },
                    react_1.default.createElement("h2", null, "Consultation chat"),
                    react_1.default.createElement("p", null, "Dr. Asim Qureshi"),
                    react_1.default.createElement("div", { className: "chat-list" }, messages.map((m, i) => react_1.default.createElement("div", { key: i, className: "chat-message" },
                        react_1.default.createElement("div", { className: "row between" },
                            react_1.default.createElement("strong", null, m.name),
                            react_1.default.createElement("small", null, m.time)),
                        react_1.default.createElement("p", null, m.text)))),
                    react_1.default.createElement("label", { className: "upload" },
                        react_1.default.createElement(ui_1.Icon, { name: "Upload" }),
                        " Share a report",
                        react_1.default.createElement("input", { type: "file", accept: "application/pdf,image/png,image/jpeg", "aria-label": "Share a report", onChange: e => {
                                if (e.target.files?.length)
                                    this.props.toast('Mock report shared; no file transmitted');
                            } })),
                    react_1.default.createElement("div", { className: "row nowrap" },
                        react_1.default.createElement("input", { className: "input", "aria-label": "Message", placeholder: "Type a message...", value: message, onChange: e => this.setState({ message: e.target.value }), onKeyDown: e => {
                                if (e.key === 'Enter')
                                    this.send();
                            } }),
                        react_1.default.createElement(ui_1.Button, { icon: "Send", "aria-label": "Send message", kind: "primary", onClick: this.send })))));
    }
}
exports.VideoRoom = VideoRoom;

},
"src/features/patient":function(module,exports,require){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Qr = exports.Booking = void 0;
exports.PatientHome = PatientHome;
exports.PrescriptionDetail = PrescriptionDetail;
const react_1 = __importDefault(require("react"));
const qrcode_1 = __importDefault(require("qrcode"));
const ui_1 = require("../components/ui/ui");
const seed_1 = require("../mock/seed");
const rules_1 = require("../lib/pharmacy/rules");
function PatientHome({ hospital, rx, appointment, go }) { const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Karachi' }).format(new Date())); const greet = hospital.brand.greeting === 'Assalam-o-Alaikum' ? 'Assalam-o-Alaikum' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'; return react_1.default.createElement("div", { className: "stack" },
    react_1.default.createElement(ui_1.PageHead, { title: `${greet}, Zainab Bibi`, subtitle: 'MRN 482-1093. Today: ' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }) },
        react_1.default.createElement(ui_1.Button, { icon: "Plus", kind: "primary", onClick: () => go('book') }, "Book an appointment")),
    react_1.default.createElement("div", { className: "mobile-only" },
        react_1.default.createElement("p", null, "48 years, female"),
        react_1.default.createElement(ui_1.Button, { className: "full", icon: "Search", onClick: () => go('book') }, "Search appointments, doctors...")),
    react_1.default.createElement("div", { className: "grid2 home-cards" },
        react_1.default.createElement(ui_1.Card, null,
            react_1.default.createElement("h2", null, "Next appointment"),
            react_1.default.createElement("div", { className: "row" },
                react_1.default.createElement("span", { className: "hospital-logo" },
                    react_1.default.createElement(ui_1.Icon, { name: "User", size: 24 })),
                react_1.default.createElement("div", null,
                    react_1.default.createElement("h2", null, appointment.doctor),
                    react_1.default.createElement("p", null, "Cardiology, Consultant"))),
            react_1.default.createElement("div", { className: "separator" }),
            react_1.default.createElement("div", null,
                react_1.default.createElement("strong", null,
                    appointment.date,
                    ", ",
                    appointment.time,
                    " PKT"),
                react_1.default.createElement("small", { style: { display: 'block' } }, "Virtual consultation")),
            react_1.default.createElement("div", { className: "info-line" },
                react_1.default.createElement(ui_1.Icon, { name: "Hospital" }),
                appointment.location),
            react_1.default.createElement("p", null,
                hospital.name,
                ", ",
                hospital.city),
            react_1.default.createElement(ui_1.Button, { kind: "primary", icon: "Video", className: "full", onClick: () => go('appointments/appt-demo/call') }, "Join video call"),
            react_1.default.createElement("small", null, "Virtual consultation. Doctor is ready (demo).")),
        react_1.default.createElement(ui_1.Card, null,
            react_1.default.createElement("h2", null, "Latest prescription"),
            react_1.default.createElement("div", { className: "mono rx-id" }, rx.code),
            react_1.default.createElement("p", null, "Prescribed by Dr. Asim Qureshi"),
            react_1.default.createElement("small", null, rx.issued),
            react_1.default.createElement("div", null,
                react_1.default.createElement(ui_1.Tag, null, rx.status)),
            react_1.default.createElement("p", null,
                rx.medicines.length,
                " medications (",
                rx.medicines.slice(0, 3).map(m => m.name).join(', '),
                "...)"),
            react_1.default.createElement(ui_1.Button, { className: "full", onClick: () => go('prescriptions/' + rx.id) }, "View digital prescription"))),
    react_1.default.createElement(ui_1.Card, { className: "table-card" },
        react_1.default.createElement("div", { className: "row between" },
            react_1.default.createElement("h2", null, "Past visits"),
            react_1.default.createElement("button", { className: "link", onClick: () => go('appointments') }, "View all")),
        react_1.default.createElement(ui_1.Table, { head: ['Date', 'Doctor', 'Condition', 'Status', 'Actions'] }, seed_1.visits.map(v => react_1.default.createElement("tr", { key: v[0] },
            react_1.default.createElement("td", null, v[0]),
            react_1.default.createElement("td", null,
                v[1],
                react_1.default.createElement("small", null, v[2])),
            react_1.default.createElement("td", null, v[3]),
            react_1.default.createElement("td", null,
                react_1.default.createElement(ui_1.Tag, null, "Completed")),
            react_1.default.createElement("td", null,
                react_1.default.createElement("button", { className: "link", onClick: () => go('prescriptions/' + rx.id) }, "Summary and prescription")))))),
    react_1.default.createElement(ui_1.Banner, null, "Pharmacy status: Meher Pharmacy counter is open until 22:00")); }
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
class Booking extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { doctor: 0, search: '', week: 0, day: 0, slot: null };
        this.date = (day) => new Date(Date.UTC(2026, 11, 14 + 7 * this.state.week + day));
        this.dateLabel = (d) => this.date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
        this.grid = (mobile = false) => {
            const days = mobile ? [this.state.day] : [0, 1, 2, 3, 4, 5];
            const nodes = [react_1.default.createElement("div", { key: "empty" })];
            days.forEach(d => nodes.push(react_1.default.createElement("div", { className: "day", key: 'd' + d },
                react_1.default.createElement("strong", null, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]),
                react_1.default.createElement("br", null),
                this.dateLabel(d))));
            for (let i = 0; i < 16; i++) {
                const time = 540 + i * 30;
                nodes.push(react_1.default.createElement("div", { className: "time", key: 't' + i }, fmt(time)));
                days.forEach(d => { const booked = (d * 3 + i + this.state.doctor) % 7 === 0, selected = this.state.slot?.day === d && this.state.slot?.time === time; nodes.push(react_1.default.createElement("button", { key: `${d}-${i}`, disabled: booked, className: 'slot ' + (booked ? 'booked' : selected ? 'selected' : ''), onClick: () => this.setState({ slot: { day: d, time } }) },
                    fmt(time),
                    !booked ? ' - ' + fmt(time + 30) : '',
                    react_1.default.createElement("br", null),
                    booked ? 'Booked' : selected ? 'Selected' : 'Free')); });
            }
            return react_1.default.createElement("div", { className: "calendar" }, nodes);
        };
    }
    render() { const { doctor, search, slot, week, day } = this.state, d = seed_1.doctors[doctor]; return react_1.default.createElement("div", null,
        react_1.default.createElement(ui_1.PageHead, { title: "Book an appointment", subtitle: 'Select a doctor, schedule, and confirm your slot. ' + this.props.hospital.name }),
        react_1.default.createElement("div", { className: "split" },
            react_1.default.createElement(ui_1.Card, { className: "desktop-booking" },
                react_1.default.createElement("h2", null, "Doctor list and weekly locations"),
                react_1.default.createElement(ui_1.SearchBox, { placeholder: "Search doctors or specialities", value: search, onChange: search => this.setState({ search }) }),
                react_1.default.createElement("div", { className: "doctor-list" }, seed_1.doctors.map((doc, i) => [doc.name, doc.speciality].join(' ').toLowerCase().includes(search.toLowerCase()) && react_1.default.createElement("button", { key: doc.name, className: 'doctor-choice ' + (doctor === i ? 'selected' : ''), onClick: () => this.setState({ doctor: i, slot: null }) },
                    react_1.default.createElement("strong", null, doc.name),
                    react_1.default.createElement("p", null,
                        doc.speciality,
                        ", ",
                        doc.grade),
                    react_1.default.createElement("div", { className: "separator" }),
                    react_1.default.createElement("p", null, doc.location),
                    i === 0 && react_1.default.createElement(ui_1.Tag, null, "Available today"))))),
            react_1.default.createElement("div", { className: "mobile-booking" },
                react_1.default.createElement(ui_1.Field, { label: "Doctor" },
                    react_1.default.createElement("select", { value: doctor, onChange: e => this.setState({ doctor: +e.target.value, slot: null }) }, seed_1.doctors.map((doc, i) => react_1.default.createElement("option", { key: i, value: i },
                        doc.name,
                        " \u00B7 ",
                        doc.speciality))))),
            react_1.default.createElement(ui_1.Card, null,
                react_1.default.createElement("div", { className: "row between" },
                    react_1.default.createElement("h2", null,
                        "Weekly schedule: ",
                        d.name),
                    react_1.default.createElement("div", { className: "row" },
                        react_1.default.createElement(ui_1.Button, { icon: "ChevronLeft", "aria-label": "Previous week", onClick: () => this.setState({ week: week - 1, slot: null }) }),
                        react_1.default.createElement("small", null,
                            this.dateLabel(0),
                            " - ",
                            this.dateLabel(6),
                            " ",
                            this.date(0).getUTCFullYear()),
                        react_1.default.createElement(ui_1.Button, { icon: "ChevronRight", "aria-label": "Next week", onClick: () => this.setState({ week: week + 1, slot: null }) }))),
                react_1.default.createElement("div", { className: "calendar-wrap desktop-booking" }, this.grid()),
                react_1.default.createElement("div", { className: "mobile-booking" },
                    react_1.default.createElement(ui_1.Field, { label: "Day" },
                        react_1.default.createElement("select", { value: day, onChange: e => this.setState({ day: +e.target.value }) }, [0, 1, 2, 3, 4, 5].map(n => react_1.default.createElement("option", { key: n, value: n },
                            ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][n],
                            " ",
                            this.dateLabel(n))))),
                    this.grid(true)),
                react_1.default.createElement("div", { className: "legend" },
                    react_1.default.createElement("span", null, "Available (Free slot)"),
                    react_1.default.createElement("span", { className: "filled" }, "Booked (Filled)"),
                    react_1.default.createElement("span", { className: "chosen" }, "Selected (Your choice)")))),
        react_1.default.createElement("div", { className: "sticky" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("strong", null,
                    "Appointment with ",
                    d.name),
                react_1.default.createElement("p", null, slot ? `${this.dateLabel(slot.day)}, ${fmt(slot.time)} PKT. OPD Wing B` : 'Select a time to continue')),
            react_1.default.createElement("div", null,
                react_1.default.createElement("strong", null, "Booking fee: PKR 150.00"),
                react_1.default.createElement("small", { style: { display: 'block' } }, "Fee includes the initial consultation slot reservation")),
            react_1.default.createElement(ui_1.Button, { kind: "primary", disabled: !slot, onClick: () => slot && this.props.book({ id: 'appt-demo', doctor: d.name, date: this.dateLabel(slot.day), time: fmt(slot.time), location: 'OPD Wing B' }) }, "Confirm booking"))); }
}
exports.Booking = Booking;
class Qr extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.ref = react_1.default.createRef();
    }
    componentDidMount() { this.draw(); }
    componentDidUpdate() { this.draw(); }
    draw() {
        if (this.ref.current)
            void qrcode_1.default.toCanvas(this.ref.current, this.props.code, { width: 120, margin: 2, errorCorrectionLevel: 'M' });
    }
    render() { return react_1.default.createElement("canvas", { "aria-label": 'QR code encoding ' + this.props.code, ref: el => { this.ref.current = el; } }); }
}
exports.Qr = Qr;
function PrescriptionDetail({ hospital, rx, go, share, download, pharmacist }) { const stale = Date.parse(rx.validUntil) < Date.parse((0, rules_1.localDate)()); return react_1.default.createElement("div", null,
    react_1.default.createElement("button", { className: "link row", onClick: () => go('prescriptions') },
        react_1.default.createElement(ui_1.Icon, { name: "ArrowLeft" }),
        " Back to prescriptions"),
    react_1.default.createElement(ui_1.PageHead, { title: "Digital prescription" },
        react_1.default.createElement("div", { className: "desktop-only row" },
            react_1.default.createElement(ui_1.Button, { icon: "Download", disabled: stale, onClick: download }, "Download PDF"),
            react_1.default.createElement(ui_1.Button, { icon: "Share2", disabled: stale, onClick: share }, "Share"))),
    react_1.default.createElement(ui_1.Card, { className: "prescription-sheet" },
        react_1.default.createElement("div", { className: "row between" },
            react_1.default.createElement("div", { className: "row" },
                react_1.default.createElement(ui_1.HospitalLogo, { hospital: hospital, size: 48 }),
                react_1.default.createElement("div", null,
                    react_1.default.createElement("h2", null, hospital.name),
                    react_1.default.createElement("p", null,
                        "OPD Cardiology, ",
                        hospital.city))),
            react_1.default.createElement(ui_1.Tag, null, stale ? 'Expired' : rx.status)),
        react_1.default.createElement("div", { className: "separator" }),
        react_1.default.createElement("div", { className: "rx-top" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("small", null, "Prescription identifier (verified)"),
                react_1.default.createElement("div", { className: "mono rx-id big-id" }, rx.code),
                react_1.default.createElement("div", { className: "rx-info" },
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("small", null, "Doctor"),
                        react_1.default.createElement("strong", null, "Dr. Asim Qureshi"),
                        react_1.default.createElement("p", null, "Consultant Cardiologist, PMDC #48192-S")),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("small", null, "Patient"),
                        react_1.default.createElement("strong", null, "Zainab Bibi"),
                        react_1.default.createElement("p", null, "48 years, female, MRN 482-1093")),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("small", null, "Issued"),
                        react_1.default.createElement("strong", null, rx.issued)),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("small", null, "Valid until"),
                        react_1.default.createElement("strong", null, rx.validUntil),
                        react_1.default.createElement("p", null, "90 days from issue")))),
            react_1.default.createElement("div", { className: "qr-card" },
                react_1.default.createElement(Qr, { code: rx.code }),
                react_1.default.createElement("strong", null, "Scan to verify prescription"),
                react_1.default.createElement("small", null, "CareSync digital verification"),
                react_1.default.createElement("small", { className: "mono" }, rx.code))),
        react_1.default.createElement("div", { className: "separator" }),
        react_1.default.createElement("h2", null,
            "Medications (",
            rx.medicines.length,
            " items)"),
        react_1.default.createElement("div", { className: "mobile-prescription-table" },
            react_1.default.createElement(ui_1.Table, { head: ['Medication and formulation', 'Dosage and directions', 'Qty', 'Duration'] }, rx.medicines.map((m, i) => react_1.default.createElement("tr", { key: i },
                react_1.default.createElement("td", null,
                    m.name,
                    react_1.default.createElement("small", null, m.generic)),
                react_1.default.createElement("td", null,
                    m.dose,
                    react_1.default.createElement("small", null, m.frequency)),
                react_1.default.createElement("td", null, m.qty),
                react_1.default.createElement("td", null, m.duration))))),
        react_1.default.createElement("div", { className: "mobile-medications" }, rx.medicines.map((m, i) => react_1.default.createElement("article", { key: i },
            react_1.default.createElement("strong", null, m.name),
            react_1.default.createElement("p", null, m.generic),
            react_1.default.createElement("div", null,
                m.dose,
                " \u00B7 ",
                m.frequency),
            react_1.default.createElement("small", null,
                m.qty,
                " \u00B7 ",
                m.duration)))),
        react_1.default.createElement("div", { className: "separator" }),
        react_1.default.createElement("h3", null, "Physician instructions"),
        react_1.default.createElement("p", null, rx.note),
        react_1.default.createElement("div", { className: "separator" }),
        react_1.default.createElement("h3", null, "Allergy notes"),
        react_1.default.createElement(ui_1.Banner, { tone: "warn" }, "Penicillin sensitive. Severe urticaria reported."),
        react_1.default.createElement("div", { className: "separator" }),
        react_1.default.createElement("strong", null, "Electronically signed by Dr. Asim Qureshi, MBBS, FCPS"),
        react_1.default.createElement("p", null,
            "Verified via CareSync Hospital Network Platform. ",
            hospital.name,
            ", ",
            hospital.city),
        stale && react_1.default.createElement(ui_1.Banner, { tone: "danger" }, "This prescription has expired. Ask your doctor for a new one."),
        pharmacist && react_1.default.createElement(ui_1.Button, { kind: "primary", disabled: stale, onClick: () => go('pharmacy') }, "Start dispensing")),
    react_1.default.createElement("div", { className: "sticky mobile-only", style: { display: undefined } },
        react_1.default.createElement("div", { className: "row" },
            react_1.default.createElement(ui_1.Button, { icon: "Share2", disabled: stale, onClick: share }, "Share link"),
            react_1.default.createElement(ui_1.Button, { kind: "primary", icon: "Download", disabled: stale, onClick: download }, "Download PDF")))); }

},
"src/lib/brand/colour":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validHex = exports.contrast = exports.rgb = exports.clamp = exports.meher = exports.defaults = void 0;
exports.hsl = hsl;
exports.hex = hex;
exports.derive = derive;
exports.detect = detect;
exports.readLogo = readLogo;
exports.defaults = { primary: '#2F6F5E', accent: '#D9BE8C', neutral: '#1E293B', default: true };
exports.meher = { primary: '#0C5A4E', accent: '#D4A359', neutral: '#1E293B' };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
exports.clamp = clamp;
const rgb = (x) => { const n = parseInt(x.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
exports.rgb = rgb;
function hsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2;
    let h = 0, s = 0;
    if (M !== m) {
        const d = M - m;
        s = l > .5 ? d / (2 - M - m) : d / (M + m);
        h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h *= 60;
    }
    return [h, s, l];
}
function hex(h, s, l) { h = ((h % 360) + 360) % 360; const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); }
const lum = (c) => { const [r, g, b] = (0, exports.rgb)(c).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
exports.contrast = contrast;
const validHex = (x) => /^#[0-9a-f]{6}$/i.test(x);
exports.validHex = validHex;
function derive(brand, mode) {
    if (brand.default)
        return {};
    const [ph, ps, pl] = hsl(...(0, exports.rgb)(brand.primary)), [ah, as, al] = hsl(...(0, exports.rgb)(brand.accent)), [nh, ns, nl] = hsl(...(0, exports.rgb)(brand.neutral));
    let l = mode === 'light' ? pl : al;
    const a = mode === 'light' ? ph : ah, s = (0, exports.clamp)(mode === 'light' ? ps : as, .2, .7), panel = mode === 'light' ? '#FFFFFF' : hex(nh, .14, .105), bg = mode === 'light' ? hex(ph, .2, .96) : hex(nh, .16, .075);
    let accent = hex(a, s, l);
    while ((0, exports.contrast)(accent, panel) < 4.5 && (mode === 'light' ? l > .12 : l < .85)) {
        l = (0, exports.clamp)(l + (mode === 'light' ? -.02 : .02), .12, .85);
        accent = hex(a, s, l);
    }
    let text = hex(nh, ns, nl), tl = nl;
    if (mode === 'light') {
        while ((0, exports.contrast)(text, bg) < 7 && tl > 0) {
            tl = Math.max(0, tl - .02);
            text = hex(nh, ns, tl);
        }
    }
    else
        text = hex(nh, .15, .91);
    return { '--accent': accent, '--ink': mode === 'light' ? '#FFFFFF' : (0, exports.contrast)(accent, '#000000') > (0, exports.contrast)(accent, '#FFFFFF') ? '#000000' : '#FFFFFF', '--bg': bg, '--panel': panel, '--border': mode === 'light' ? hex(ph, .14, .88) : hex(nh, .12, .19), '--text': text, '--muted': mode === 'light' ? hex(nh, .1, .4) : hex(nh, .08, .62) };
}
function detect(data) {
    const buckets = new Map();
    const key = (r, g, b) => `${r >> 5}-${g >> 5}-${b >> 5}`;
    for (let i = 0; i < data.length; i += 4) {
        const [r, g, b, a] = data.slice(i, i + 4);
        const [, s, l] = hsl(r, g, b);
        if (a < 128 || s < .2 || l > .93 || l < .08)
            continue;
        const k = key(r, g, b), o = buckets.get(k) || { n: 0, r: 0, g: 0, b: 0, w: 0, key: k };
        o.n++;
        o.r += r;
        o.g += g;
        o.b += b;
        o.w += 1 + s;
        buckets.set(k, o);
    }
    const chosen = [];
    for (const o of [...buckets.values()].sort((a, b) => b.w - a.w)) {
        const c = [o.r, o.g, o.b].map(v => Math.round(v / o.n)), hh = hsl(...c)[0];
        if (chosen.every(p => Math.min(Math.abs(p.h - hh), 360 - Math.abs(p.h - hh)) > 28)) {
            chosen.push({ h: hh, hex: '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''), key: o.key });
            if (chosen.length === 2)
                break;
        }
    }
    if (!chosen.length)
        return null;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < data.length; i += 4) {
        const [R, G, B, A] = data.slice(i, i + 4), l = hsl(R, G, B)[2];
        if (A >= 128 && l >= .08 && l <= .30 && !chosen.some(c => c.key === key(R, G, B))) {
            r += R;
            g += G;
            b += B;
            n++;
        }
    }
    const [h, s] = hsl(...(0, exports.rgb)(chosen[0].hex));
    return { primary: chosen[0].hex, accent: chosen[1]?.hex || hex(h, (0, exports.clamp)(s, .2, .7), .7), neutral: n >= 20 ? '#' + [r, g, b].map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('') : hex(h, .25, .17) };
}
async function readLogo(file) {
    if (!/^(image\/(png|jpeg|svg\+xml|webp))$/.test(file.type) || file.size > 2 * 1024 * 1024)
        throw Error('Use a PNG, JPG, SVG or WebP file under 2 MB.');
    let input = file;
    if (file.type === 'image/svg+xml') {
        const doc = new DOMParser().parseFromString(await file.text(), 'image/svg+xml');
        if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg')
            throw Error('Use a valid SVG file.');
        doc.querySelectorAll('script,foreignObject,style,animate,set').forEach(n => n.remove());
        for (const el of Array.from(doc.querySelectorAll('*')))
            for (const attr of Array.from(el.attributes))
                if (/^on/i.test(attr.name) || (/href|src/i.test(attr.name) && !attr.value.startsWith('#')) || /url\s*\(\s*[^#]/i.test(attr.value))
                    el.removeAttribute(attr.name);
        input = new Blob([new XMLSerializer().serializeToString(doc)], { type: 'image/svg+xml' });
    }
    const url = URL.createObjectURL(input);
    try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const ctx = c.getContext('2d');
        const ratio = Math.min(256 / image.width, 256 / image.height);
        ctx.drawImage(image, (256 - image.width * ratio) / 2, (256 - image.height * ratio) / 2, image.width * ratio, image.height * ratio);
        const logo = c.toDataURL('image/png');
        c.width = c.height = 64;
        ctx.drawImage(image, 0, 0, 64, 64);
        let colours = null;
        try {
            colours = detect(ctx.getImageData(0, 0, 64, 64).data);
        }
        catch { /* no colours */ }
        return { logo, colours };
    }
    finally {
        URL.revokeObjectURL(url);
    }
}

},
"src/lib/pharmacy/rules":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expiryLabel = exports.money = exports.localDate = void 0;
exports.expired = expired;
exports.expiringSoon = expiringSoon;
exports.totals = totals;
exports.prescriptionCode = prescriptionCode;
const localDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
exports.localDate = localDate;
function expired(expiry, today = (0, exports.localDate)()) { const [y, m] = expiry.split('-').map(Number); return today > `${y}-${String(m).padStart(2, '0')}-${new Date(Date.UTC(y, m, 0)).getUTCDate()}`; }
function expiringSoon(expiry, today = (0, exports.localDate)()) { const [y, m] = expiry.split('-').map(Number); const diff = Date.UTC(y, m, 0) - Date.parse(today); return diff >= 0 && diff <= 30 * 86400000; }
function totals(lines, today = (0, exports.localDate)()) { const subtotal = lines.filter(m => !expired(m.expiry, today)).reduce((a, m) => a + m.total, 0); return { subtotal, subsidy: subtotal * .1, tax: 0, net: subtotal * .9 }; }
function prescriptionCode() { const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const bytes = new Uint8Array(8); crypto.getRandomValues(bytes); const id = Array.from(bytes, v => alphabet[v % 32]).join(''); return `RX-${id.slice(0, 4)}-${id.slice(4)}`; }
const money = (n) => 'PKR ' + n.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
exports.money = money;
const expiryLabel = (e) => new Date(e + '-01T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
exports.expiryLabel = expiryLabel;

},
"src/mock/seed":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.visits = exports.seedPrescription = exports.medicines = exports.doctors = exports.hospitals = void 0;
const colour_1 = require("../lib/brand/colour");
exports.hospitals = [
    { id: 'meher-medical', name: 'Meher Medical Centre', city: 'Karachi', status: 'Active', doctors: 24, plan: 'Enterprise', symbol: 'quatrefoil', brand: colour_1.meher, appointments: 152, prescriptions: 102 },
    { id: 'noor', name: "Noor Women’s Hospital", city: 'Lahore', status: 'Active', doctors: 18, plan: 'Standard', symbol: 'disc', brand: { ...colour_1.defaults }, appointments: 85, prescriptions: 55 },
    { id: 'al-shams', name: 'Al Shams Clinic', city: 'Islamabad', status: 'Active', doctors: 9, plan: 'Starter', symbol: 'star', brand: { ...colour_1.defaults }, appointments: 41, prescriptions: 29 },
    { id: 'rehmat', name: 'Rehmat Family Hospital', city: 'Karachi', status: 'Setting up', doctors: 6, plan: 'Standard', symbol: 'hexagon', brand: { ...colour_1.defaults }, appointments: 0, prescriptions: 0 },
    { id: 'zameen', name: 'Zameen Care Hospital', city: 'Multan', status: 'Active', doctors: 22, plan: 'Enterprise', symbol: 'square', brand: { ...colour_1.defaults }, appointments: 134, prescriptions: 81 },
    { id: 'saffa', name: "Saffa Children’s Clinic", city: 'Peshawar', status: 'Paused', doctors: 5, plan: 'Starter', symbol: 'triangle', brand: { ...colour_1.defaults }, appointments: 0, prescriptions: 0 }
];
exports.doctors = [{ name: 'Dr. Asim Qureshi', speciality: 'Cardiology', grade: 'Consultant', location: 'Mon, Wed, Fri · OPD Wing B | Tue · Clifton Clinic' }, { name: 'Dr. Kamran Siddiqui', speciality: 'Internal Medicine', grade: 'Senior Physician', location: 'Mon–Thu · OPD Wing A | Fri · Executive Health' }, { name: 'Dr. Sara Khan', speciality: 'Endocrinology', grade: 'Consultant', location: 'Tue, Thu, Sat · OPD Wing B | Mon, Wed · DHA Branch' }, { name: 'Dr. Bilal Ahmed', speciality: 'Paediatrics', grade: 'Consultant', location: 'Mon–Fri · OPD Wing C | Sat · Paediatric ER' }, { name: 'Dr. Farah Jamil', speciality: 'Cardiology', grade: 'Associate Consultant', location: 'Mon, Tue, Thu · OPD Wing B' }];
exports.medicines = [{ name: 'Tab. Concor 5mg', generic: 'Bisoprolol', dose: '5 mg', frequency: '1 tab daily, morning (OD)', duration: '30 days', batch: 'B4028', expiry: '2027-12', qty: '30 tabs', shelf: 'A-04', total: 480 }, { name: 'Cap. Risek 40mg', generic: 'Omeprazole', dose: '40 mg', frequency: '1 cap daily before breakfast', duration: '14 days', batch: 'B2291', expiry: '2026-08', qty: '14 caps', shelf: 'B-02', total: 350 }, { name: 'Tab. Lipiget 20mg', generic: 'Atorvastatin', dose: '20 mg', frequency: '1 tab at night (HS)', duration: '30 days', batch: 'B5812', expiry: '2027-11', qty: '30 tabs', shelf: 'C-06', total: 620 }, { name: 'Syr. Panadol 120mg/5ml', generic: 'Paracetamol', dose: '10 ml', frequency: 'As needed (PRN)', duration: '5 days', batch: 'B0421', expiry: '2028-01', qty: '2 bottles', shelf: 'D-01', total: 190 }];
exports.seedPrescription = { id: 'rx-demo', code: 'RX-7K4M-92QD', status: 'Ready for pickup', medicines: exports.medicines.map(m => ({ ...m })), note: 'Continue cardiac medications as advised. Monitor blood pressure daily and return for follow-up in 4 weeks.', issued: '12 Dec 2026, 14:48 PKT', validUntil: '12 Mar 2027' };
exports.visits = [['04 Nov 2026', 'Dr. Asim Qureshi', 'Cardiology', 'Follow-up'], ['18 Sep 2026', 'Dr. Kamran Siddiqui', 'Internal Medicine', 'Routine health check'], ['12 Aug 2026', 'Dr. Sara Khan', 'Endocrinology', 'Lab test review']];

},
"src/mock/services":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.report = exports.video = exports.pharmacyService = exports.prescriptionService = exports.appointmentService = exports.hospitalService = exports.audit = exports.otp = exports.auth = void 0;
const seed_1 = require("./seed");
const rules_1 = require("../lib/pharmacy/rules");
exports.auth = { verify: (email, password) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && password === 'demo1234' };
exports.otp = { verify: code => /^\d{6}$/.test(code) };
const auditEvents = [];
exports.audit = { record: (...args) => { auditEvents.push(args); } };
exports.hospitalService = { list: () => seed_1.hospitals.map(h => ({ ...h, brand: { ...h.brand } })), add: h => { seed_1.hospitals.unshift(h); }, saveBrand: (id, brand) => {
        const h = seed_1.hospitals.find(h => h.id === id);
        if (h)
            h.brand = brand;
    } };
const appointments = [];
exports.appointmentService = { list: () => appointments.slice(), book: a => {
        if (appointments.some(x => x.doctor === a.doctor && x.date === a.date && x.time === a.time))
            return false;
        appointments.push(a);
        return true;
    } };
let prescription = structuredClone(seed_1.seedPrescription);
exports.prescriptionService = { get: () => structuredClone(prescription), issue: rx => { prescription = structuredClone(rx); } };
const dispensed = new Set();
exports.pharmacyService = { replace: m => m.name.toLowerCase().includes('risek') ? { ...m, batch: 'B3310', expiry: '2028-06', scanned: true } : m, dispense: (rx, code) => {
        if (!exports.otp.verify(code) || rx.medicines.some(m => (0, rules_1.expired)(m.expiry)) || dispensed.has(rx.code) || rx.status === 'Dispensed')
            return false;
        dispensed.add(rx.code);
        return true;
    } };
const rooms = new Map();
exports.video = { room: id => {
        if (!rooms.has(id))
            rooms.set(id, Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''));
        return 'https://meet.jit.si/caresync-' + rooms.get(id);
    } };
// Small ASCII-only A4 PDF writer for offline mock documents. All content is fictional.
exports.report = { download: (filename, title, lines) => {
        const clean = (s) => s.normalize('NFKD').replace(/[^\x20-\x7E]/g, ' ').replace(/[\\()]/g, '\\$&');
        const commands = ['BT /F1 17 Tf 0.05 0.35 0.29 rg 45 790 Td (' + clean(title) + ') Tj ET', '0.75 G 45 776 m 550 776 l S'];
        let y = 752;
        for (const line of lines) {
            for (const segment of line.match(/.{1,95}(?:\s|$)|.{1,95}/g) || ['']) {
                commands.push(`BT /F1 10 Tf 0 g 45 ${y} Td (${clean(segment)}) Tj ET`);
                y -= 17;
            }
        }
        commands.push('0.75 G 45 50 m 550 50 l S', 'BT /F1 9 Tf 0 g 45 35 Td (Meher Medical Centre | Powered by CareSync | Page 1) Tj ET');
        const stream = commands.join('\n');
        const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        objects.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xref = pdf.length;
        pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n` + offsets.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
        const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    } };

},
"src/services/types":function(module,exports,require){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

},
"qr/QR8bitByte":function(module,exports,require){
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

},
"qr/QRBitBuffer":function(module,exports,require){
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

},
"qr/QRErrorCorrectLevel":function(module,exports,require){
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


},
"qr/QRMaskPattern":function(module,exports,require){
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

},
"qr/QRMath":function(module,exports,require){
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

},
"qr/QRMode":function(module,exports,require){
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

},
"qr/QRPolynomial":function(module,exports,require){
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

},
"qr/QRRSBlock":function(module,exports,require){
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

},
"qr/QRUtil":function(module,exports,require){
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

},
"qr/index":function(module,exports,require){
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

}};const cache={};function load(id){if(id==='react')return R;if(id==='lucide-react')return lucide;if(id==='qrcode')return{toCanvas:async(canvas,text)=>{const QR=load('qr/index'),Q=load('qr/QRErrorCorrectLevel'),qr=new QR(-1,Q.M);qr.addData(text);qr.make();const n=qr.getModuleCount(),scale=4,margin=4;canvas.width=canvas.height=(n+margin*2)*scale;const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect((x+margin)*scale,(y+margin)*scale,scale,scale)}};if(cache[id])return cache[id].exports;const f=mods[id]||mods[id+'/index'];if(!f)throw Error('Missing module '+id);const m={exports:{}};cache[id]=m;f(m,m.exports,dep=>{if(!dep.startsWith('.'))return load(dep);const parts=id.split('/');parts.pop();for(const item of dep.split('/')){if(item==='..')parts.pop();else if(item!=='.')parts.push(item)}return load(parts.join('/').replace(/\.js$/,''))});return m.exports}window.ReactDOM.render(R.createElement(load('src/features/app').default,{preview:true}),document.getElementById('root'));})();