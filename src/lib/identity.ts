import type { ZAvatarTone } from '@/components/zentrix/primitives';

const TONES: ZAvatarTone[] = [1, 2, 3, 4, 5];

// "Nguyễn Văn Minh" -> "MN": given name first, matching the design avatars
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const given = words[words.length - 1][0] ?? '';
  const family = words.length > 1 ? (words[0][0] ?? '') : '';
  return (given + family).toUpperCase();
}

// Same id always gets the same avatar tone
export function toneOf(id: string): ZAvatarTone {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

// Stands in for the address of a member who never signed in; nobody reads mail there
const PLACEHOLDER_EMAIL_DOMAIN = '.invalid';

export const realEmail = (email: string | null | undefined): string | undefined =>
  email && !email.endsWith(PLACEHOLDER_EMAIL_DOMAIN) ? email : undefined;

// Decimal string from the backend to a number for display and charts
export const num = (value: string | number | null | undefined): number => {
  const n = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};
