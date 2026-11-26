import { useSyncExternalStore } from 'react'

// إشعارات منبثقة مؤقتة (في الذاكرة فقط)
const listeners = new Set()
let toasts = []
const emit = () => listeners.forEach((l) => l())

export function pushToast(toast, ttl = 9000) {
  const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  toasts = [...toasts, { id, ...toast }]
  emit()
  setTimeout(() => dismissToast(id), ttl)
}

export function dismissToast(id) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

export const useToasts = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => toasts,
  )
