import { splitDataUrl } from './image.js'

const TIMEOUT_MS = 45000

async function post(path, body) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  let res
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('استغرق الطلب وقتاً طويلاً. حاول مرة أخرى.')
    throw new Error('تعذّر الاتصال بالخادم. تأكد من اتصالك بالإنترنت.')
  } finally {
    clearTimeout(timer)
  }

  const isJson = res.headers.get('content-type')?.includes('application/json')
  if (!isJson) {
    // يحدث عند التشغيل بـ "npm run dev" بدون دوال api/
    throw new Error('خدمة الذكاء الاصطناعي غير متاحة. شغّل المشروع عبر "vercel dev" أو تأكد من النشر.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error || 'حدث خطأ غير متوقع. حاول مرة أخرى.')
  if (!data) throw new Error('رد غير صالح من الخادم.')
  return data
}

export function analyzeImage(dataUrl, userText) {
  const parts = splitDataUrl(dataUrl)
  if (!parts) return Promise.reject(new Error('الصورة غير صالحة.'))
  return post('/api/analyze', { ...parts, userText: userText || undefined })
}

// لا نرسل الصور ولا أي حقول إضافية، فقط ما يلزم للمطابقة
const forMatching = (r) => ({
  id: r.id,
  type: r.type,
  title: r.title,
  category: r.category,
  color: r.color,
  brand: r.brand,
  description: r.description,
  distinctive_features: r.distinctive_features,
  area: r.area,
  date: r.date,
})

// التحقق من المالك: privateDetails تُرسل للخادم هنا فقط، عند طلب التحقق
const forVerify = (r) => ({ ...forMatching(r), privateDetails: r.privateDetails })

export function getVerifyQuestions(report) {
  return post('/api/verify', { mode: 'generate_questions', report: forVerify(report) })
}

export function evaluateVerifyAnswers(report, { questions, token }, answers) {
  return post('/api/verify', {
    mode: 'evaluate_answers',
    report: forVerify(report),
    questions,
    token,
    answers: questions.map((q) => ({ id: q.id, text: answers[q.id] || '' })),
  })
}

export function findMatches(target, candidates) {
  return post('/api/match', {
    target: forMatching(target),
    candidates: candidates.map(forMatching),
  })
}
