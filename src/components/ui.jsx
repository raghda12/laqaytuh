import Icon from './Icon.jsx'
import { TYPES } from '../lib/constants.js'

export function Spinner({ className = 'size-5' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".25" strokeWidth="4" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

const ALERT_STYLES = {
  error: { box: 'border-sumac-600 bg-sumac-50 text-sumac-700', icon: 'alert' },
  warning: { box: 'border-[#b7791f] bg-[#fdf5e6] text-[#7a4f12]', icon: 'lock' },
  success: { box: 'border-leaf-600 bg-leaf-50 text-leaf-700', icon: 'check' },
  info: { box: 'border-line bg-white text-ink-body', icon: 'alert' },
}

export function Alert({ kind = 'info', title, children, onRetry }) {
  const s = ALERT_STYLES[kind]
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-lg border-s-4 p-4 text-sm ${s.box}`}>
      <Icon name={s.icon} className="mt-0.5 size-5 shrink-0" />
      <div className="flex-1 leading-relaxed">
        {title && <p className="mb-0.5 font-bold">{title}</p>}
        <div>{children}</div>
        {onRetry && (
          <button onClick={onRetry} className="mt-2 inline-flex items-center gap-1.5 font-bold underline underline-offset-4">
            <Icon name="refresh" className="size-4" /> أعد المحاولة
          </button>
        )}
      </div>
    </div>
  )
}

// ختم نوع البلاغ
export function Stamp({ type, className = '' }) {
  const t = TYPES[type] || TYPES.lost
  return <span className={`stamp ${t.text} ${className}`}>{t.label}</span>
}

export const btn = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-[10px] bg-leaf-600 px-5 py-3 font-bold text-white transition-colors hover:bg-leaf-700 disabled:cursor-not-allowed disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-5 py-3 font-bold text-ink transition-colors hover:border-leaf-600 hover:text-leaf-700 disabled:cursor-not-allowed disabled:opacity-50',
}

export const inputCls =
  'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-ink placeholder:text-ink-soft/70 focus:border-leaf-600 focus:outline-none focus:ring-2 focus:ring-leaf-100'

export const labelCls = 'mb-1.5 block text-sm font-bold text-ink'
