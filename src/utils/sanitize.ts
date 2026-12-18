/**
 * Sanitizes a string for safe use in a filename.
 */
export function sanitizeFilenameSegment(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

/**
 * Strips potentially dangerous control characters from user/extracted text while keeping newlines and tabs.
 */
export function normalizeTextInput(text: string): string {
  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

/**
 * Computes word and character statistics for a prompt string.
 */
export function getPromptStats(text: string): {
  characters: number;
  words: number;
  lines: number;
} {
  const characters = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = text ? text.split('\n').length : 0;
  return { characters, words, lines };
}

/**
 * Detects common unresolved template placeholders or accidental undefined/NaN interpolations.
 * Note: Intentionally ignores valid prompt mark notations like "[0.5 Mark]" or "[1 Mark]".
 */
export function detectUnresolvedPlaceholders(prompt: string): string[] {
  const patterns: RegExp[] = [
    /\{\{[^}]+\}\}/g,
    /\$\{[^}]+\}/g,
    /\[(?:TBD|TODO|INSERT[^\]]*|PLACEHOLDER[^\]]*|YOUR_[^\]]+)\]/gi,
    /\bundefined\b/g,
    /\bNaN\b/g,
  ];
  const matches: string[] = [];
  for (const regex of patterns) {
    const found = prompt.match(regex);
    if (found) {
      matches.push(...found);
    }
  }
  return Array.from(new Set(matches));
}

/**
 * Formats an ISO date string (YYYY-MM-DD) as DD-MM-YYYY (Day-Month-Year).
 */
export function formatDateDmy(rawDate: string): string {
  const trimmed = rawDate.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/**
 * Generates a unique local ID without external dependencies.
 */
export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
