/**
 * Safely extracts and sanitizes an optional `?guest=` URL parameter.
 * Used purely for client-side personalization (never for auth or identity).
 */
export function getInitialGuestName(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = new URLSearchParams(window.location.search).get('guest') ?? '';
    const cleaned = raw
      .replace(/[\u0000-\u001F\u007F<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
    return cleaned;
  } catch {
    return '';
  }
}
