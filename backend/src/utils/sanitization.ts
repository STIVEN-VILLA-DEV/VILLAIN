
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function sanitizeString(str: string, maxLength = 1000): string {
  const trimmed = str.slice(0, maxLength);
  return trimmed.replace(/<[^>]*>/g, '');
}
