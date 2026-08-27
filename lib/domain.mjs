export const statuses = ['READY', 'IN_TRANSIT', 'ARRIVING', 'ARRIVED', 'DELIVERED'];

export function normalizePhone(input, countryCode = '55') {
  const digits = String(input).replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith(countryCode)) return digits;
  if (digits.length === 10 || digits.length === 11) return `${countryCode}${digits}`;
  throw new Error('Telefone inválido');
}

export function createWhatsAppUrl(phone, message) {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function nextStatus(status) {
  const index = statuses.indexOf(status);
  if (index < 0) throw new Error('Status inválido');
  return statuses[Math.min(index + 1, statuses.length - 1)];
}

export function haversineKm(a, b) {
  const rad = (value) => value * Math.PI / 180;
  const earth = 6371;
  const dLat = rad(b.lat - a.lat); const dLng = rad(b.lng - a.lng);
  const value = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return earth * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}
