export class DomainError extends Error {
  constructor(readonly code: string, readonly status: number, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}
export const messages = {
  login: 'Email or password is incorrect.',
  locked: 'Too many attempts. Try again in 15 minutes.',
  otp: 'That code is not correct. Check the code and try again.',
  slot: 'That slot was just booked. Choose another time.',
  expired: 'Expired batch. Dispensing is blocked until the batch is replaced.',
  colour: 'Enter a 6-digit hex colour',
  logo: 'Use a PNG, JPG, SVG or WebP file under 2 MB.',
} as const;
