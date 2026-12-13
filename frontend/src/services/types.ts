export type Role = 'platform_owner' | 'hospital_admin' | 'doctor' | 'pharmacist' | 'patient';
export type Mode = 'light' | 'dark';
export type Brand = {
    primary: string;
    accent: string;
    neutral: string;
    logo?: string;
    file?: string;
    size?: number;
    default?: boolean;
    greeting?: string;
};
export type Hospital = {
    id: string;
    name: string;
    city: string;
    status: string;
    doctors: number;
    plan: string;
    symbol: string;
    brand: Brand;
    appointments: number;
    prescriptions: number;
};
export type Doctor = {
    name: string;
    speciality: string;
    grade: string;
    location: string;
};
export type Medicine = {
    name: string;
    generic: string;
    dose: string;
    frequency: string;
    duration: string;
    batch: string;
    expiry: string;
    qty: string;
    shelf: string;
    total: number;
    scanned?: boolean;
};
export type Prescription = {
    id: string;
    code: string;
    status: string;
    medicines: Medicine[];
    note: string;
    issued: string;
    validUntil: string;
};
export type Appointment = {
    id: string;
    doctor: string;
    date: string;
    time: string;
    location: string;
};
export interface HospitalService {
    list(): Hospital[];
    add(hospital: Hospital): void;
    saveBrand(id: string, brand: Brand): void;
}
export interface AuthService {
    verify(email: string, password: string, role: Role): boolean;
}
export interface AppointmentService {
    list(): Appointment[];
    book(appointment: Appointment): boolean;
}
export interface PrescriptionService {
    get(): Prescription;
    issue(prescription: Prescription): void;
}
export interface PharmacyService {
    replace(medicine: Medicine): Medicine;
    dispense(prescription: Prescription, otp: string): boolean;
}
export interface ReportService {
    download(filename: string, title: string, lines: string[]): void;
}
export interface VideoProvider {
    room(appointmentId: string): string;
}
export interface OTPVerifier {
    verify(code: string): boolean;
}
export interface AuditLog {
    record(actor: Role, action: string, recordId: string, time: string): void;
}
