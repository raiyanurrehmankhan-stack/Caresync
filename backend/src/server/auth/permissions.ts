export const roles = ['platform_owner', 'hospital_admin', 'doctor', 'pharmacist', 'patient'] as const;
export type Role = typeof roles[number];
export const idleMilliseconds = (role: Role) => (role === 'patient' ? 30 : 15) * 60_000;
export function canAccess(role: Role, allowed: readonly Role[]): boolean {
  return allowed.includes(role);
}
export function sessionValid(input: {
  role: Role; aal: string; emailVerified: boolean; lastActivity: number; now: number;
}): boolean {
  return input.now >= input.lastActivity && input.now - input.lastActivity < idleMilliseconds(input.role)
    && (input.role === 'patient' ? input.emailVerified : input.aal === 'aal2');
}
export function dataMode(env: Record<string, string | undefined>): 'mock' | 'live' {
  const mode = env.NEXT_PUBLIC_DATA_MODE ?? 'mock';
  if (mode !== 'mock' && mode !== 'live') throw new Error('Invalid data mode.');
  if ((env.NODE_ENV === 'production' || env.VERCEL === '1') && mode !== 'live') {
    throw new Error('Hosted/production applications require live data mode.');
  }
  return mode;
}
