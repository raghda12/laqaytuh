import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { Alert, btn, inputCls, Spinner } from './ui.jsx'
import { evaluateVerifyAnswers, getVerifyQuestions } from '../lib/api.js'
import { CONTACT_METHODS, contactHref } from '../lib/contact.js'
import { MAX_ATTEMPTS, recordAttempt, useClaims } from '../lib/store.js'

// وسيلة التواصل بعد نجاح التحقق
export function ContactReveal({ report }) {
  const c = report.contact
  const href = contactHref(c)
  return (
    <div className="space-y-3 rounded-lg border border-leaf-600 bg-leaf-50 p-4">
      <p className="flex items-center gap-2 font-bold text-leaf-700">
        <Icon name="check" className="size-5" /> تم التحقق من ملكيتك
      </p>
      {c?.value ? (
        <>
          <p className="text-ink-body">
            تواصل مع من وجد الغرض عبر {CONTACT_METHODS[c.method] || 'الهاتف'}:{' '}
            <span dir="ltr" className="inline-block font-extrabold text-ink">
              {c.value}
            </span>
          </p>
          {href && (
            <a href={href} target="_blank" rel="noreferrer" className={`${btn.primary} py-2 text-sm`}>
              {c.method === 'whatsapp' ? 'افتح محادثة واتساب' : 'اتصل الآن'}
            </a>
          )}
        </>
      ) : (
        <p className="text-ink-body">لم يترك من وجد الغرض وسيلة تواصل.</p>
      )}
    </div>
  )
}

const STATUS_LABEL = { match: 'مطابقة', partial: 'قريبة', no: 'غير مطابقة' }
const STATUS_CLS = { match: 'text-leaf-700', partial: 'text-[#7a4f12]', no: 'text-sumac-600' }

function VerifyDialog({ report, attemptsLeft, onClose }) {
  const ref = useRef(null)
  const [step, setStep] = useState({ name: 'loading' })
  const [set, setSet] = useState(null) // { questions, token }
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const started = useRef(false)

  useEffect(() => {
    // لا نغلق النافذة في cleanup: إزالة العنصر تكفي، وclose() يطلق حدث close متأخراً في StrictMode
    if (ref.current && !ref.current.open) ref.current.showModal()
  }, [])

  const loadQuestions = async () => {
    setError('')
    setStep({ name: 'loading' })
    try {
      const data = await getVerifyQuestions(report)
      setSet(data)
      setAnswers({})
      setStep({ name: 'answer' })
    } catch (err) {
      setError(err.message)
      setStep({ name: 'load-error' })
    }
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    loadQuestions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setStep({ name: 'evaluating' })
    try {
      const r = await evaluateVerifyAnswers(report, set, answers)
      recordAttempt(report.id, r.verdict === 'pass')
      setResult(r)
      setStep({ name: 'result' })
    } catch (err) {
      // أخطاء الشبكة أو الخادم لا تُحتسب محاولة
      setError(err.message)
      setStep({ name: 'answer' })
    }
  }

  const allAnswered = set?.questions.every((q) => (answers[q.id] || '').trim())
  // attemptsLeft يُحدَّث تلقائياً بعد recordAttempt
  const remaining = attemptsLeft

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="verify-title"
      className="m-auto max-h-[92dvh] w-[min(100%-1.5rem,34rem)] overflow-y-auto rounded-xl bg-paper p-0 text-ink-body backdrop:bg-ink/50"
    >
      <div className="sticky top-0 flex items-center justify-between border-b border-line bg-paper px-5 py-4">
        <h2 id="verify-title" className="text-lg font-extrabold text-ink">
          أثبت أن هذا غرضك
        </h2>
        <button onClick={() => ref.current?.close()} className="grid size-8 place-items-center rounded-md text-ink-soft hover:bg-black/5 hover:text-ink" aria-label="إغلاق">
          <Icon name="x" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        {step.name === 'loading' && (
          <p className="flex items-center gap-2 py-6 text-ink-body" role="status">
            <Spinner className="size-5 text-leaf-600" /> نجهّز أسئلة التحقق...
          </p>
        )}

        {step.name === 'load-error' && (
          <Alert kind="error" title="لم نتمكن من تحميل الأسئلة" onRetry={loadQuestions}>
            {error}
          </Alert>
        )}

        {(step.name === 'answer' || step.name === 'evaluating') && set && (
          <form onSubmit={onSubmit} className="space-y-4">
            <p className="text-sm">
              أجب عن هذه الأسئلة من معرفتك بالغرض. لا يمكن معرفة الإجابات من الصورة أو الوصف المنشور. المحاولات المتبقية: {attemptsLeft} من {MAX_ATTEMPTS}.
            </p>
            {set.questions.map((q, i) => (
              <div key={q.id}>
                <label htmlFor={`ans-${q.id}`} className="mb-1.5 block font-bold text-ink">
                  {i + 1}. {q.text}
                </label>
                <textarea
                  id={`ans-${q.id}`}
                  rows={2}
                  maxLength={300}
                  className={inputCls}
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  disabled={step.name === 'evaluating'}
                />
              </div>
            ))}
            {error && <Alert kind="error">{error}</Alert>}
            <button type="submit" disabled={!allAnswered || step.name === 'evaluating'} className={`${btn.primary} w-full`}>
              {step.name === 'evaluating' ? (
                <>
                  <Spinner /> جارٍ التحقق...
                </>
              ) : (
                'تحقق'
              )}
            </button>
          </form>
        )}

        {step.name === 'result' && result && (
          <div className="space-y-4">
            {result.verdict === 'pass' ? (
              <ContactReveal report={report} />
            ) : (
              <Alert kind={result.verdict === 'review' ? 'warning' : 'error'} title={result.verdict === 'review' ? 'الإجابات غير كافية للتأكد' : 'الإجابات لا تطابق'}>
                {result.feedback_ar}
              </Alert>
            )}
            <ul className="space-y-1 text-sm">
              {set.questions.map((q, i) => {
                const s = result.results.find((r) => r.id === q.id)?.status || 'no'
                return (
                  <li key={q.id} className="flex justify-between gap-3">
                    <span>السؤال {i + 1}</span>
                    <span className={`font-bold ${STATUS_CLS[s]}`}>{STATUS_LABEL[s]}</span>
                  </li>
                )
              })}
            </ul>
            {result.verdict !== 'pass' &&
              (remaining > 0 ? (
                <button onClick={() => setStep({ name: 'answer' })} className={`${btn.secondary} w-full`}>
                  عدّل إجاباتك وحاول مجدداً ({remaining} {remaining === 1 ? 'محاولة متبقية' : 'محاولات متبقية'})
                </button>
              ) : (
                <Alert kind="error" title="تعذّر التحقق">
                  استنفدت المحاولات الثلاث لهذا البلاغ. إن كان الغرض لك فعلاً، تواصل مع إدارة المنصة لمراجعة بشرية.
                </Alert>
              ))}
            <button onClick={() => ref.current?.close()} className={`${btn.secondary} w-full`}>
              إغلاق
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}

// زر "هذا غرضي" + حالة التحقق المحفوظة لهذا البلاغ
export default function VerifyOwner({ report, autoOpen = false }) {
  const claims = useClaims()
  const claim = claims[report.id] || { attempts: 0, passed: false }
  const [open, setOpen] = useState(autoOpen && !claim.passed && claim.attempts < MAX_ATTEMPTS)
  const attemptsLeft = MAX_ATTEMPTS - claim.attempts

  return (
    <>
      {claim.passed ? (
        <ContactReveal report={report} />
      ) : attemptsLeft > 0 ? (
        <button type="button" onClick={() => setOpen(true)} className={`${btn.secondary} w-full`}>
          هذا غرضي
        </button>
      ) : (
        !open && (
          <Alert kind="error" title="تعذّر التحقق">
            استنفدت المحاولات الثلاث لهذا البلاغ.
          </Alert>
        )
      )}
      {open && <VerifyDialog report={report} attemptsLeft={attemptsLeft} onClose={() => setOpen(false)} />}
    </>
  )
}
