import { TemplateValues } from '../api/types';

const PLACEHOLDER = /\{(\w+)\}/g;

export interface TemplateSegment {
  text: string;
  // Placeholder name when this segment came from a substituted variable
  variable?: string;
}

// Replaces {name} with its sample value; unknown placeholders stay visible
export function fillTemplate(text: string, values: TemplateValues): string {
  return text.replace(PLACEHOLDER, (match, name: string) => values[name] ?? match);
}

// Same as fillTemplate but keeps substituted variables apart for styling
export function fillSegments(text: string, values: TemplateValues): TemplateSegment[] {
  const segments: TemplateSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER)) {
    const [token, name] = match;
    const start = match.index ?? 0;
    if (start > last) segments.push({ text: text.slice(last, start) });
    const value = values[name];
    segments.push(value === undefined ? { text: token } : { text: value, variable: name });
    last = start + token.length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return segments;
}

export const placeholder = (name: string) => `{${name}}`;

// Non-empty paragraphs separated by blank lines
export function toParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
