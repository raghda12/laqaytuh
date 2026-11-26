import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { dismissToast, useToasts } from '../lib/toast.js'

export default function Toaster() {
  const toasts = useToasts()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-24 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:items-start">
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className={`toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border-s-4 bg-white p-4 shadow-lg ring-1 ring-line ${
            t.kind === 'error' ? 'border-sumac-600' : 'border-leaf-600'
          }`}
        >
          <Icon name={t.kind === 'error' ? 'alert' : 'bell'} className={`mt-0.5 size-5 shrink-0 ${t.kind === 'error' ? 'text-sumac-600' : 'text-leaf-600'}`} />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-bold text-ink">{t.title}</p>
            {t.body && <p className="mt-0.5 text-ink-body">{t.body}</p>}
            {t.to && (
              <Link to={t.to} onClick={() => dismissToast(t.id)} className="mt-1.5 inline-block font-bold text-leaf-700 underline underline-offset-4">
                اعرض البلاغ
              </Link>
            )}
          </div>
          <button onClick={() => dismissToast(t.id)} className="grid size-7 shrink-0 place-items-center rounded text-ink-soft hover:bg-black/5" aria-label="إغلاق">
            <Icon name="x" className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
