export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppLink(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('0')
    ? `234${digits.slice(1)}`
    : digits.startsWith('234')
      ? digits
      : `234${digits}`;
  const encoded = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${encoded}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const UNIPORT_AREAS = [
  'All Locations',
  'Abuja Campus',
  'Choba Campus',
  'Delta Campus',
  'Aluu',
  'Alakahia',
  'Choba',
  'Rumuosi',
  'Port Harcourt(others)',
] as const;
