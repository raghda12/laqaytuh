import { findMatches } from './api.js'
import { addNotifications, getReport, getReports, isActive } from './store.js'
import { pushToast } from './toast.js'

export const NOTIFY_THRESHOLD = 70

// بعد النشر: مطابقة بالخلفية مع البلاغات المعاكسة الفعّالة، وإشعار لكل تطابق ≥ 70 لم يُشعَر به من قبل
export async function autoMatch(report) {
  if (!isActive(report)) return
  const opposite = report.type === 'lost' ? 'found' : 'lost'
  const candidates = getReports().filter((r) => r.type === opposite && isActive(r))
  if (candidates.length === 0) return

  let matches
  try {
    ;({ matches } = await findMatches(report, candidates))
  } catch (err) {
    pushToast({ kind: 'error', title: 'لم يكتمل البحث التلقائي عن تطابقات', body: err.message })
    return
  }

  const fresh = addNotifications(
    matches
      .filter((m) => m.score >= NOTIFY_THRESHOLD)
      .map((m) => ({ reportId: report.id, matchedReportId: m.id, score: m.score, reason: m.reason_ar })),
  )
  if (fresh.length === 0) return

  const best = fresh.reduce((a, b) => (b.score > a.score ? b : a))
  const other = getReport(best.matchedReportId)
  pushToast({
    kind: 'match',
    title: fresh.length > 1 ? `وجدنا ${fresh.length} تطابقات محتملة` : 'وجدنا تطابقاً محتملاً',
    body: `مع بلاغ: ${other?.title || ''} (${best.score}%)`,
    to: `/report/${best.matchedReportId}`,
  })
}
