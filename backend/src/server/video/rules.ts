export function safeRoom(token: string): string {
  if (!/^[a-f0-9]{48}$/.test(token)) throw new Error('Invalid video room token.');
  return `caresync-${token}`;
}
