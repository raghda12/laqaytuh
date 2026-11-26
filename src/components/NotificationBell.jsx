import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { timeAgo } from '../lib/format.js'
import { markAllNotificationsRead, markNotificationRead, useNotifications, useReports } from '../lib/store.js'

export default function NotificationBell() {
  const notifications = useNotifications()
  const reports = useReports()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  const byId = new Map(reports.map((r) => [r.id, r]))
  // نعرض فقط الإشعارات التي ما زال بلاغاها موجودين
  const items = notifications.filter((n) => byId.has(n.reportId) && byId.has(n.matchedReportId))
  const unread = items.filter((n) => !n.read).length

  useEffect(() => {
    if (!open) return
    const onDown = (e) => !rootRef.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unread ? `الإشعارات، ${unread} غير مقروءة` : 'الإشعارات'}
        className="relative grid size-10 place-items-center rounded-full text-ink hover:bg-black/5"
      >
        <Icon name="bell" className="size-6" />
        {unread > 0 && (
          <span className="absolute top-0 right-0 grid min-w-5 place-items-center rounded-full bg-sumac-600 px-1 text-[11px] leading-5 font-bold text-white ring-2 ring-paper">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-extrabold text-ink">الإشعارات</h2>
            {unread > 0 && (
              <button onClick={markAllNotificationsRead} className="text-sm font-bold text-leaf-700 underline-offset-4 hover:underline">
                تعليم الكل كمقروء
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-body">لا توجد إشعارات بعد. سنُعلمك هنا عندما نجد تطابقاً قوياً لبلاغاتك.</p>
          ) : (
            <ul className="max-h-[60dvh] divide-y divide-line overflow-y-auto">
              {items.map((n) => {
                const matched = byId.get(n.matchedReportId)
                const own = byId.get(n.reportId)
                return (
                  <li key={n.id}>
                    <Link
                      to={`/report/${n.matchedReportId}`}
                      onClick={() => {
                        markNotificationRead(n.id)
                        setOpen(false)
                      }}
                      className={`block px-4 py-3 text-sm hover:bg-paper ${n.read ? '' : 'bg-leaf-50'}`}
                    >
                      <p className="text-ink">
                        {!n.read && <span className="me-1.5 inline-block size-2 rounded-full bg-sumac-600 align-middle" aria-label="غير مقروء" />}
                        وجدنا تطابقاً محتملاً مع بلاغ: <span className="font-bold">{matched.title}</span> ({n.score}%)
                      </p>
                      {n.reason && <p className="mt-1 line-clamp-2 text-ink-body">{n.reason}</p>}
                      <p className="mt-1 text-xs text-ink-soft">
                        لبلاغك «{own.title}»، {timeAgo(n.createdAt)}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
