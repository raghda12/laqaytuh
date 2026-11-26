import crypto from 'node:crypto'
import { ApiError, callGemini, handle, str } from './_lib/gemini.js'

// التخزين محلي في المتصفح، فلا توجد قاعدة بيانات نحفظ فيها expected_hint بين الطلبين.
// الحل: نشفّر الأسئلة مع expected_hint بـ AES-256-GCM في "رمز" يحمله المتصفح ولا يستطيع قراءته أو تعديله،
// ونفك تشفيره عند التقييم. المفتاح مشتق من VERIFY_SECRET (أو GEMINI_API_KEY) ولا يغادر الخادم.
const TOKEN_TTL_MS = 30 * 60 * 1000
const MAX_ANSWER = 300
const VERDICTS = { pass: 70, review: 40 }

const GENERIC_FEEDBACK = {
  pass: 'إجاباتك تطابق المعلومات التي سجّلها من وجد الغرض.',
  review: 'بعض إجاباتك قريبة لكنها لا تكفي للتأكد. حاول بتفاصيل أدق.',
  fail: 'إجاباتك لا تطابق المعلومات المسجّلة عن هذا الغرض.',
}

function secretKey() {
  const secret = process.env.VERIFY_SECRET || process.env.GEMINI_API_KEY
  if (!secret) throw new ApiError(500, 'الخادم غير مهيأ: مفتاح GEMINI_API_KEY غير موجود.')
  return crypto.createHash('sha256').update(`laqaytuh-verify:${secret}`).digest()
}

function seal(payload) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', secretKey(), iv)
  const enc = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), enc]).toString('base64url')
}

function unseal(token) {
  try {
    const buf = Buffer.from(token, 'base64url')
    const decipher = crypto.createDecipheriv('aes-256-gcm', secretKey(), buf.subarray(0, 12))
    decipher.setAuthTag(buf.subarray(12, 28))
    return JSON.parse(Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8'))
  } catch (err) {
    if (err instanceof ApiError) throw err
    throw new ApiError(400, 'رمز أسئلة التحقق غير صالح. أعد تحميل الأسئلة.')
  }
}

// الحقول اللازمة فقط؛ privateDetails تصل هنا عند طلب التحقق فقط ولا تُسجَّل أبداً
function cleanReport(r) {
  if (!r || typeof r !== 'object') throw new ApiError(400, 'بيانات البلاغ غير موجودة في الطلب.')
  if (r.type !== 'found') throw new ApiError(400, 'التحقق من المالك متاح لبلاغات "موجود" فقط.')
  const id = str(String(r.id ?? ''), 80)
  if (!id) throw new ApiError(400, 'معرّف البلاغ مفقود.')
  const privateDetails = str(r.privateDetails, 600)
  if (privateDetails.length < 10) {
    throw new ApiError(400, 'لم يسجّل من وجد الغرض معلومات سرّية كافية، فلا يمكن التحقق الآلي من هذا البلاغ.')
  }
  return {
    id,
    category: str(r.category, 40),
    color: str(r.color, 60) || null,
    title: str(r.title, 120),
    description: str(r.description, 600),
    distinctive_features: Array.isArray(r.distinctive_features) ? r.distinctive_features.map((f) => str(f, 150)).filter(Boolean).slice(0, 10) : [],
    privateDetails,
  }
}

const normalize = (s) => String(s || '').replace(/[ً-ْـ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()

// حماية إضافية: إن ظهر في الملاحظة جزء من الأجوبة السرية نستبدلها برسالة عامة
function leaks(feedback, secrets) {
  const fb = normalize(feedback)
  return secrets.some((s) => {
    const words = normalize(s).split(' ').filter(Boolean)
    if (words.length < 3) return words.join(' ').length >= 4 && fb.includes(words.join(' '))
    for (let i = 0; i + 3 <= words.length; i++) if (fb.includes(words.slice(i, i + 3).join(' '))) return true
    return false
  })
}

async function generateQuestions(body) {
  const report = cleanReport(body.report)
  const out = await callGemini({
    skill: 'owner-verification',
    contents: [{ role: 'user', parts: [{ text: `الوضع: generate_questions\n${JSON.stringify({ report })}` }] }],
  })
  const questions = (Array.isArray(out?.questions) ? out.questions : [])
    .map((q) => ({ text: str(q?.text, 200), hint: str(q?.expected_hint, 200) }))
    .filter((q) => q.text && q.hint)
    .slice(0, 3)
    .map((q, i) => ({ id: `q${i + 1}`, ...q }))
  if (questions.length < 3) throw new ApiError(502, 'تعذّر توليد أسئلة التحقق. حاول مرة أخرى.')

  const token = seal({ rid: report.id, exp: Date.now() + TOKEN_TTL_MS, q: questions })
  // للمتصفح: id وtext فقط
  return { questions: questions.map(({ id, text }) => ({ id, text })), token }
}

async function evaluateAnswers(body) {
  const report = cleanReport(body.report)
  if (typeof body.token !== 'string' || !body.token) throw new ApiError(400, 'رمز أسئلة التحقق مفقود. أعد تحميل الأسئلة.')
  const sealed = unseal(body.token)
  if (sealed.rid !== report.id) throw new ApiError(400, 'الأسئلة لا تخص هذا البلاغ. أعد تحميلها.')
  if (Date.now() > sealed.exp) throw new ApiError(400, 'انتهت صلاحية الأسئلة (30 دقيقة). أعد تحميلها.')

  if (!Array.isArray(body.answers)) throw new ApiError(400, 'الإجابات يجب أن تكون قائمة.')
  const byId = new Map(body.answers.filter((a) => a && typeof a === 'object').map((a) => [String(a.id), str(a.text, MAX_ANSWER)]))
  const answers = sealed.q.map((q) => ({ id: q.id, text: byId.get(q.id) || '' }))
  if (answers.some((a) => !a.text)) throw new ApiError(400, 'أجب عن كل الأسئلة قبل التحقق.')

  // نستخدم نص الأسئلة المشفّر في الرمز، لا ما يرسله المتصفح
  const questions = sealed.q.map(({ id, text, hint }) => ({ id, text, expected_hint: hint }))
  const out = await callGemini({
    skill: 'owner-verification',
    contents: [{ role: 'user', parts: [{ text: `الوضع: evaluate_answers\n${JSON.stringify({ report, questions, answers })}` }] }],
  })

  const statusOf = new Map((Array.isArray(out?.results) ? out.results : []).map((r) => [String(r?.id), r?.status]))
  const results = questions.map(({ id }) => {
    const s = statusOf.get(id)
    return { id, status: s === 'match' || s === 'partial' ? s : 'no' }
  })
  // نحسب الدرجة والحكم على الخادم حسب قواعد الـ Skill لضمان الاتساق
  const points = results.reduce((sum, r) => sum + (r.status === 'match' ? 1 : r.status === 'partial' ? 0.5 : 0), 0)
  const score = Math.round((points / results.length) * 100)
  const verdict = score >= VERDICTS.pass ? 'pass' : score >= VERDICTS.review ? 'review' : 'fail'

  let feedback = str(out?.feedback_ar, 300)
  if (!feedback || leaks(feedback, [report.privateDetails, ...questions.map((q) => q.expected_hint)])) {
    feedback = GENERIC_FEEDBACK[verdict]
  }

  return { results, score, verdict, feedback_ar: feedback }
}

export default handle(async (body) => {
  if (body.mode === 'generate_questions') return generateQuestions(body)
  if (body.mode === 'evaluate_answers') return evaluateAnswers(body)
  throw new ApiError(400, 'قيمة mode يجب أن تكون generate_questions أو evaluate_answers.')
})
