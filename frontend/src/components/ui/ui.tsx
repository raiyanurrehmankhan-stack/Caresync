import React from 'react';
import { Activity, AlertCircle, ArrowLeft, Calendar, Check, ChevronLeft, ChevronRight, Clock, Download, FileText, Heart, Home, Lock, Menu, MessageSquare, Mic, MicOff, Moon, Package, Plus, Search, Settings, Sun, User, Users, Video, VideoOff, Upload, X, ShieldCheck, LogOut, Monitor, Send, PhoneOff, Bell, Eye, EyeOff, Stethoscope, ClipboardList, BarChart3, Share2, Hospital, FlaskConical } from 'lucide-react';
import type { Hospital as HospitalRecord } from '../../services/types';
const icons = { Activity, AlertCircle, ArrowLeft, Calendar, Check, ChevronLeft, ChevronRight, Clock, Download, FileText, Heart, Home, Lock, Menu, MessageSquare, Mic, MicOff, Moon, Package, Plus, Search, Settings, Sun, User, Users, Video, VideoOff, Upload, X, ShieldCheck, LogOut, Monitor, Send, PhoneOff, Bell, Eye, EyeOff, Stethoscope, ClipboardList, BarChart3, Share2, Hospital, FlaskConical };
export type IconName = keyof typeof icons;
export function Icon({ name, size = 18 }: {
    name: IconName;
    size?: number;
}) { const C = icons[name]; return <C size={size} strokeWidth={1.5} aria-hidden="true"/>; }
export function Button({ children, icon, kind = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    icon?: IconName;
    kind?: string;
}) { return <button {...props} className={'btn ' + kind + ' ' + (props.className || '')}>{icon && <Icon name={icon}/>} {children}</button>; }
export function Card({ children, className = '' }: {
    children: React.ReactNode;
    className?: string;
}) { return <section className={'card ' + className}>{children}</section>; }
export function Tag({ children, tone }: {
    children: React.ReactNode;
    tone?: string;
}) { const s = String(children).toLowerCase(); return <span className={'tag ' + (tone || (s.includes('expired') || s.includes('blocked') ? 'danger' : s.includes('paused') || s.includes('booked') ? 'pause' : s.includes('pending') || s.includes('setting') || s.includes('awaiting') || s.includes('soon') ? 'warn' : 'ok'))}>{children}</span>; }
export function Banner({ children, tone = 'ok' }: {
    children: React.ReactNode;
    tone?: string;
}) { return <div className={'banner ' + tone}><Icon name={tone === 'ok' ? 'Check' : 'AlertCircle'}/><span>{children}</span></div>; }
export function SearchBox({ placeholder, value, onChange }: {
    placeholder: string;
    value: string;
    onChange: (s: string) => void;
}) { return <div className="search"><Icon name="Search"/><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}/></div>; }
export function HospitalLogo({ hospital, size = 36 }: {
    hospital: HospitalRecord;
    size?: number;
}) { const { symbol, brand } = hospital; const color = symbol === 'disc' ? '#D4A359' : symbol === 'star' ? '#477FA3' : symbol === 'hexagon' ? '#C87C43' : symbol === 'square' ? '#23755F' : symbol === 'triangle' ? '#399AA3' : 'var(--accent)'; return brand.logo ? <img className="hospital-logo" src={brand.logo} alt="" width={size} height={size}/> : <span className="hospital-logo" style={{ width: size, height: size, color }}>{symbol === 'initial' ? hospital.name.slice(0, 1) : <svg width={size - 4} height={size - 4} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">{symbol === 'quatrefoil' ? <path d="M20 7C11 -2 2 11 10 20C2 29 11 42 20 33C29 42 42 29 30 20C42 11 29 -2 20 7Z M20 7L30 20 20 33 10 20Z"/> : symbol === 'disc' ? <circle cx="20" cy="20" r="15" fill="currentColor"/> : symbol === 'star' ? <path d="M20 3L24 13 34 6 27 16 37 20 27 24 34 34 24 27 20 37 16 27 6 34 13 24 3 20 13 16 6 6 16 13Z"/> : symbol === 'hexagon' ? <path d="M20 3L35 12V28L20 37 5 28V12Z" fill="currentColor"/> : symbol === 'square' ? <rect x="5" y="5" width="30" height="30" rx="3" fill="currentColor"/> : <path d="M20 4L37 35H3Z" fill="currentColor"/>}</svg>}</span>; }
export function PageHead({ title, subtitle, children }: {
    title: string;
    subtitle?: string;
    children?: React.ReactNode;
}) { return <header className="page-head"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div><div className="head-actions">{children}</div></header>; }
export function Summary({ label, value, note }: {
    label: string;
    value: React.ReactNode;
    note: string;
}) { return <Card className="summary"><div>{label}</div><strong>{value}</strong><small>{note}</small></Card>; }
export function Table({ head, children }: {
    head: string[];
    children: React.ReactNode;
}) { return <div className="table-wrap"><table><thead><tr>{head.map((s, i) => <th key={i}>{s}</th>)}</tr></thead><tbody>{children}</tbody></table></div>; }
export function Field({ label, children }: {
    label: string;
    children: React.ReactNode;
}) { return <label className="field"><span>{label}</span>{children}</label>; }
