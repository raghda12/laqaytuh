import { useSyncExternalStore } from 'react'
import { seedReports } from '../data/seed.js'

// مخزن صغير فوق localStorage مع اشتراك React وتزامن بين التبويبات
function createLocalStore(key, init, migrate = (x) => x) {
  const listeners = new Set()
  let cache

  const read = () => {
    if (cache !== undefined) return cache
    let parsed
    try {
      const raw = localStorage.getItem(key)
      if (raw) parsed = JSON.parse(raw)
    } catch {
      /* التخزين غير متاح أو البيانات تالفة */
    }
    cache = parsed !== undefined ? migrate(parsed) : init()
    if (parsed === undefined) {
      try {
        localStorage.setItem(key, JSON.stringify(cache))
      } catch {
        /* نكمل بالذاكرة فقط */
      }
    }
    return cache
  }

  const write = (next) => {
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch (err) {
      if (err?.name === 'QuotaExceededError') {
        throw new Error('مساحة التخزين في المتصفح ممتلئة. احذف بعض البلاغات أو أعد ضبط البيانات التجريبية.')
      }
      throw new Error('تعذّر حفظ البيانات في المتصفح.')
    }
    cache = next
    listeners.forEach((l) => l())
  }

  const subscribe = (listener) => {
    listeners.add(listener)
    const onStorage = (e) => {
      if (e.key === key) {
        cache = undefined
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  return {
    get: read,
    set: (updater) => write(typeof updater === 'function' ? updater(read()) : updater),
    use: () => useSyncExternalStore(subscribe, read),
  }
}

// ── البلاغات ──
const seedById = new Map(seedReports.map((r) => [r.id, r]))

const reportsStore = createLocalStore(
  'laqaytuh.reports.v1',
  () => [...seedReports],
  (list) =>
    Array.isArray(list)
      ? list.map((r) => {
          // ترقية بيانات قديمة: حالة افتراضية، وحقول التواصل والمعلومات السرية للبلاغات التجريبية
          const seed = seedById.get(r.id)
          const withSeed = seed && !('status' in r) ? { ...r, contact: seed.contact, privateDetails: seed.privateDetails } : r
          return { status: 'active', ...withSeed }
        })
      : [...seedReports],
)

// معرّفات البلاغات التي نُشرت من هذا المتصفح (صاحب البلاغ في هذا الديمو)
const mineStore = createLocalStore('laqaytuh.mine.v1', () => [], (x) => (Array.isArray(x) ? x : []))

export const useReports = reportsStore.use
export const getReports = reportsStore.get
export const getReport = (id) => reportsStore.get().find((r) => r.id === id)
export const useMine = mineStore.use
export const isActive = (r) => r.status !== 'resolved'

export function addReport(data) {
  const report = {
    ...data,
    status: 'active',
    id: `report-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    createdAt: new Date().toISOString(),
  }
  reportsStore.set((list) => [report, ...list])
  mineStore.set((ids) => [...ids, report.id])
  return report
}

export function updateReport(id, patch) {
  let updated
  reportsStore.set((list) =>
    list.map((r) => {
      if (r.id !== id) return r
      updated = { ...r, ...patch, id: r.id, createdAt: r.createdAt, updatedAt: new Date().toISOString() }
      return updated
    }),
  )
  return updated
}

export function deleteReport(id) {
  reportsStore.set((list) => list.filter((r) => r.id !== id))
  mineStore.set((ids) => ids.filter((x) => x !== id))
  notificationsStore.set((list) => list.filter((n) => n.reportId !== id && n.matchedReportId !== id))
  claimsStore.set(({ [id]: _removed, ...rest }) => rest)
}

export const setReportStatus = (id, status) => updateReport(id, { status })

export function resetDemoData() {
  reportsStore.set([...seedReports])
  mineStore.set([])
  notificationsStore.set([])
  claimsStore.set({})
}

export const sortByNewest = (list) =>
  [...list].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))

// ── الإشعارات ──
const notificationsStore = createLocalStore('laqaytuh.notifications.v1', () => [], (x) => (Array.isArray(x) ? x : []))
export const useNotifications = notificationsStore.use

const pairKey = (a, b) => [a, b].sort().join('|')

// يضيف الإشعارات الجديدة فقط ويتجاهل أي زوج سبق الإشعار به
export function addNotifications(items) {
  const existing = new Set(notificationsStore.get().map((n) => pairKey(n.reportId, n.matchedReportId)))
  const fresh = []
  for (const item of items) {
    const k = pairKey(item.reportId, item.matchedReportId)
    if (existing.has(k)) continue
    existing.add(k)
    fresh.push({
      id: `notif-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      ...item,
      createdAt: new Date().toISOString(),
      read: false,
    })
  }
  if (fresh.length) notificationsStore.set((list) => [...fresh, ...list])
  return fresh
}

export const markNotificationRead = (id) => notificationsStore.set((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
export const markAllNotificationsRead = () => notificationsStore.set((list) => list.map((n) => ({ ...n, read: true })))

// ── محاولات التحقق من المالك ──
export const MAX_ATTEMPTS = 3
const claimsStore = createLocalStore('laqaytuh.claims.v1', () => ({}), (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}))
export const useClaims = claimsStore.use

export function recordAttempt(reportId, passed) {
  claimsStore.set((all) => {
    const prev = all[reportId] || { attempts: 0, passed: false }
    return { ...all, [reportId]: { attempts: prev.attempts + 1, passed: prev.passed || passed } }
  })
}
