const fmt = new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })
const fmtLong = new Intl.DateTimeFormat('ar-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const toDate = (iso) => {
  const d = new Date(`${iso}T12:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = toDate(iso)
  return d ? fmt.format(d) : iso
}

// مثال: الخميس، 26 نوفمبر 2026
export function formatDateLong(iso) {
  const d = iso && toDate(iso)
  return d ? fmtLong.format(d) : ''
}

export function todayISO() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const rtf = new Intl.RelativeTimeFormat('ar-u-nu-latn', { numeric: 'auto' })
export function timeAgo(isoDateTime) {
  const diff = (new Date(isoDateTime).getTime() - Date.now()) / 1000
  if (!Number.isFinite(diff)) return ''
  const abs = Math.abs(diff)
  if (abs < 60) return 'الآن'
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  return rtf.format(Math.round(diff / 86400), 'day')
}
