export const isHexColour = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value);
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
export type LogoMime = 'image/png' | 'image/jpeg' | 'image/webp';
export function detectLogo(bytes: Uint8Array): LogoMime | null {
  if (bytes.length > MAX_LOGO_BYTES || bytes.length < 12) return null;
  const b = Buffer.from(bytes);
  if (b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP') return 'image/webp';
  return null; // SVG rejected; a signature check alone is not sufficient for upload.
}
