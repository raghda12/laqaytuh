export const CONTACT_METHODS = {
  whatsapp: 'واتساب',
  phone: 'هاتف',
}

export function isValidPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  return /^\+?[\d\s-]+$/.test(String(value || '').trim()) && digits.length >= 7 && digits.length <= 15
}

// رابط مباشر: واتساب يحتاج رقماً دولياً (0 في البداية → 970)
export function contactHref(contact) {
  if (!contact?.value) return null
  const digits = contact.value.replace(/\D/g, '')
  if (contact.method === 'whatsapp') return `https://wa.me/${digits.startsWith('0') ? `970${digits.slice(1)}` : digits}`
  return `tel:${contact.value.replace(/[^\d+]/g, '')}`
}
