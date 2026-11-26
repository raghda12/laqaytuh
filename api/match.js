import { ApiError, callGemini, handle, str } from './_lib/gemini.js'

const TYPES = ['lost', 'found']
const TYPE_AR = { lost: 'مفقود', found: 'موجود' }
const MAX_CANDIDATES = 50

// نُرسل للنموذج الحقول اللازمة للمطابقة فقط (بدون صور أو بيانات تواصل)
function clean(r, withId) {
  const out = {
    type: TYPE_AR[r.type] || str(r.type, 20),
    category: str(r.category, 40),
    color: str(r.color, 60) || null,
    brand: str(r.brand, 60) || null,
    title: str(r.title, 120),
    description: str(r.description, 600),
    distinctive_features: Array.isArray(r.distinctive_features)
      ? r.distinctive_features.map((f) => str(f, 150)).filter(Boolean).slice(0, 10)
      : [],
    area: str(r.area, 40),
    date: str(r.date, 20),
  }
  if (withId) out.id = str(String(r.id ?? ''), 80)
  return out
}

export default handle(async ({ target, candidates }) => {
  if (!target || typeof target !== 'object') throw new ApiError(400, 'البلاغ الهدف غير موجود في الطلب.')
  if (!TYPES.includes(target.type)) throw new ApiError(400, 'نوع البلاغ الهدف يجب أن يكون "lost" أو "found".')
  if (!Array.isArray(candidates)) throw new ApiError(400, 'قائمة المرشحين يجب أن تكون مصفوفة.')

  const opposite = target.type === 'lost' ? 'found' : 'lost'
  const pool = candidates
    .filter((c) => c && typeof c === 'object' && c.type === opposite && c.id != null)
    .slice(0, MAX_CANDIDATES)
    .map((c) => clean(c, true))

  if (pool.length === 0) return { matches: [] }

  const payload = { target: clean(target, false), candidates: pool }
  const out = await callGemini({
    skill: 'report-matching',
    contents: [{ role: 'user', parts: [{ text: JSON.stringify(payload) }] }],
  })

  // تطبيق قواعد الـ Skill على الخادم أيضاً كضمان
  const ids = new Set(pool.map((c) => c.id))
  const seen = new Set()
  const matches = (Array.isArray(out?.matches) ? out.matches : [])
    .map((m) => ({
      id: String(m?.id ?? ''),
      score: Math.round(Math.min(100, Math.max(0, Number(m?.score) || 0))),
      reason_ar: str(m?.reason_ar, 300),
      differences_ar: str(m?.differences_ar, 300),
    }))
    .filter((m) => {
      if (!ids.has(m.id) || m.score < 40 || seen.has(m.id)) return false
      seen.add(m.id)
      return true
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return { matches }
})
