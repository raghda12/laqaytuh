import { useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import FeatureInput from '../components/FeatureInput.jsx'
import Icon from '../components/Icon.jsx'
import { TagBody } from '../components/ReportCard.jsx'
import { Alert, btn, inputCls, labelCls, Spinner } from '../components/ui.jsx'
import { analyzeImage } from '../lib/api.js'
import { autoMatch } from '../lib/autoMatch.js'
import { AREAS, CATEGORIES } from '../lib/constants.js'
import { CONTACT_METHODS, isValidPhone } from '../lib/contact.js'
import { formatDateLong, todayISO } from '../lib/format.js'
import { compressImage } from '../lib/image.js'
import { addReport, updateReport, useMine, useReports } from '../lib/store.js'

const empty = (type) => ({
  type,
  title: '',
  category: '',
  color: '',
  brand: '',
  description: '',
  distinctive_features: [],
  area: '',
  date: todayISO(),
  image: null,
  contains_sensitive_info: false,
  contact: { method: 'whatsapp', value: '' },
  privateDetails: '',
})

// تحويل بلاغ مخزّن إلى قيم النموذج
const fromReport = (r) => ({
  ...empty(r.type),
  ...r,
  color: r.color || '',
  brand: r.brand || '',
  description: r.description || '',
  distinctive_features: r.distinctive_features || [],
  contact: r.contact || { method: 'whatsapp', value: '' },
  privateDetails: r.privateDetails || '',
})

const TYPE_CHOICES = [
  { value: 'lost', title: 'فقدت شيئاً', hint: 'أبحث عن غرض ضاع مني', on: 'border-sumac-600 bg-sumac-50 text-sumac-700' },
  { value: 'found', title: 'وجدت شيئاً', hint: 'معي غرض لشخص آخر', on: 'border-sea-600 bg-sea-50 text-sea-700' },
]

function Field({ label, htmlFor, required, children, hint, ai }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={`${labelCls} flex items-center gap-2`}>
        <span>
          {label} {required && <span className="text-sumac-600">*</span>}
        </span>
        {ai && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-leaf-700">
            <Icon name="sparkle" className="size-3.5" /> من التحليل
          </span>
        )}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  )
}

function Section({ n, title, children, note }) {
  return (
    <section className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <h2 className="mb-1 flex items-center gap-2.5 text-lg font-extrabold text-ink">
        <span className="grid size-6 place-items-center rounded-full bg-leaf-600 text-xs text-white">{n}</span>
        {title}
      </h2>
      {note && <p className="mb-4 ms-8.5 text-sm text-ink-soft">{note}</p>}
      <div className={`space-y-4 ${note ? '' : 'mt-4'}`}>{children}</div>
    </section>
  )
}

export function NewReport() {
  const [params] = useSearchParams()
  return <ReportForm initial={empty(params.get('type') === 'found' ? 'found' : 'lost')} />
}

export function EditReport() {
  const { id } = useParams()
  const reports = useReports()
  const mine = useMine()
  const report = reports.find((r) => r.id === id)

  if (!report || !mine.includes(id)) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-2xl font-extrabold text-ink">لا يمكن تعديل هذا البلاغ</h1>
        <p className="mt-2 text-ink-body">يمكنك تعديل البلاغات التي نشرتها من هذا المتصفح فقط.</p>
        <Link to="/browse" className={`${btn.primary} mt-6`}>
          تصفح البلاغات
        </Link>
      </div>
    )
  }
  return <ReportForm key={id} initial={fromReport(report)} editId={id} />
}

function ReportForm({ initial, editId }) {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [form, setForm] = useState(initial)
  const [imageStatus, setImageStatus] = useState({ loading: false, error: '' })
  const [ai, setAi] = useState({ loading: false, error: '', confidence: null })
  const [aiFilled, setAiFilled] = useState(() => new Set())
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const isFound = form.type === 'found'

  const set = (key) => (e) => {
    const value = e?.target ? e.target.value : e
    setForm((f) => ({ ...f, [key]: value }))
    if (aiFilled.has(key)) setAiFilled((s) => new Set([...s].filter((k) => k !== key)))
  }
  const setContact = (patch) => setForm((f) => ({ ...f, contact: { ...f.contact, ...patch } }))

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageStatus({ loading: true, error: '' })
    setAi({ loading: false, error: '', confidence: null })
    try {
      const image = await compressImage(file)
      setForm((f) => ({ ...f, image }))
      setImageStatus({ loading: false, error: '' })
    } catch (err) {
      setImageStatus({ loading: false, error: err.message })
    }
  }

  const removeImage = () => {
    setForm((f) => ({ ...f, image: null }))
    setAi({ loading: false, error: '', confidence: null })
    if (fileRef.current) fileRef.current.value = ''
  }

  const onAnalyze = async () => {
    setAi({ loading: true, error: '', confidence: null })
    try {
      const userText = [form.title, form.description].filter(Boolean).join('\n')
      const r = await analyzeImage(form.image, userText)
      const updates = Object.fromEntries(
        Object.entries({
          category: r.category,
          color: r.color,
          brand: r.brand,
          description: r.description_ar,
          distinctive_features: r.distinctive_features?.length ? r.distinctive_features : null,
        }).filter(([, v]) => v),
      )
      setForm((f) => ({ ...f, ...updates, contains_sensitive_info: r.contains_sensitive_info }))
      setAiFilled(new Set(Object.keys(updates)))
      setAi({ loading: false, error: '', confidence: r.confidence })
    } catch (err) {
      setAi({ loading: false, error: err.message, confidence: null })
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.title.trim()) errs.title = 'اكتب عنواناً قصيراً يصف الغرض.'
    if (!form.category) errs.category = 'اختر فئة الغرض.'
    if (!form.area) errs.area = 'اختر المنطقة.'
    if (!form.date) errs.date = 'حدد التاريخ.'
    else if (form.date > todayISO()) errs.date = 'التاريخ لا يمكن أن يكون في المستقبل.'
    if (!isValidPhone(form.contact.value)) errs.contact = 'اكتب رقماً صحيحاً من 7 إلى 15 خانة.'
    if (isFound && form.privateDetails.trim().length < 10) errs.privateDetails = 'اكتب 10 أحرف على الأقل. هذه المعلومات تُستخدم للتحقق من المالك.'
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }

    const data = {
      ...form,
      title: form.title.trim(),
      color: form.color.trim() || null,
      brand: form.brand.trim() || null,
      description: form.description.trim(),
      contact: { method: form.contact.method, value: form.contact.value.trim() },
      // المعلومات السرية لبلاغات "موجود" فقط
      privateDetails: isFound ? form.privateDetails.trim() : '',
    }
    try {
      const report = editId ? updateReport(editId, data) : addReport(data)
      // بالخلفية: لا ننتظر النتيجة، وتصل كإشعار + شريط منبثق
      autoMatch(report)
      navigate(`/report/${report.id}`, { state: { [editId ? 'updated' : 'created']: true } })
    } catch (err) {
      setSaveError(err.message)
    }
  }

  const err = (k) =>
    errors[k] && (
      <p className="mt-1 text-xs font-medium text-sumac-600" id={`${k}-error`}>
        {errors[k]}
      </p>
    )

  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">{editId ? 'تعديل البلاغ' : 'نشر بلاغ'}</h1>
        <p className="mt-2 text-ink-body">كلما كانت الصورة والمميزات أوضح، زادت فرصة العثور على تطابق.</p>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
          <Section n={1} title="ماذا حدث؟">
            <fieldset>
              <legend className="sr-only">نوع البلاغ</legend>
              <div className="grid grid-cols-2 gap-3">
                {TYPE_CHOICES.map((c) => (
                  <label
                    key={c.value}
                    className={`cursor-pointer rounded-xl border-2 p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-leaf-600 ${
                      form.type === c.value ? c.on : 'border-line bg-white text-ink-body hover:border-ink-soft'
                    }`}
                  >
                    <input type="radio" name="type" value={c.value} checked={form.type === c.value} onChange={set('type')} className="sr-only" />
                    <span className="block text-lg font-extrabold">{c.title}</span>
                    <span className="mt-0.5 block text-sm opacity-80">{c.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="العنوان" htmlFor="title" required>
              <input
                id="title"
                className={inputCls}
                value={form.title}
                onChange={set('title')}
                placeholder="محفظة بنية قرب السوق"
                maxLength={120}
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
              {err('title')}
            </Field>
          </Section>

          <Section n={2} title="صورة الغرض">
            {form.image ? (
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-lg border border-line bg-white">
                  <img src={form.image} alt="معاينة الصورة" className="mx-auto max-h-72 object-contain" />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-sm font-bold text-ink shadow-sm hover:text-sumac-600"
                  >
                    <Icon name="x" className="size-4" /> إزالة
                  </button>
                </div>
                <button type="button" onClick={onAnalyze} disabled={ai.loading} className={`${btn.primary} w-full`}>
                  {ai.loading ? (
                    <>
                      <Spinner /> جارٍ تحليل الصورة...
                    </>
                  ) : (
                    <>
                      <Icon name="sparkle" /> حلّل الصورة بالذكاء الاصطناعي
                    </>
                  )}
                </button>
                {ai.error && (
                  <Alert kind="error" title="لم يكتمل تحليل الصورة" onRetry={onAnalyze}>
                    {ai.error} يمكنك تعبئة الحقول يدوياً.
                  </Alert>
                )}
                {ai.confidence !== null && !ai.error && (
                  <Alert kind={ai.confidence < 0.5 ? 'warning' : 'success'}>
                    {ai.confidence < 0.5
                      ? `عُبّئت الحقول بثقة منخفضة (${Math.round(ai.confidence * 100)}%). راجعها قبل النشر.`
                      : `عُبّئت الحقول المعلّمة بـ "من التحليل" (الثقة ${Math.round(ai.confidence * 100)}%). عدّل ما تريد.`}
                  </Alert>
                )}
              </div>
            ) : (
              <label
                htmlFor="image"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-white px-4 py-10 text-center text-ink-soft transition-colors hover:border-leaf-600 hover:text-leaf-700"
              >
                {imageStatus.loading ? (
                  <>
                    <Spinner className="size-7 text-leaf-600" /> جارٍ تجهيز الصورة...
                  </>
                ) : (
                  <>
                    <Icon name="image" className="size-10" strokeWidth={1.4} />
                    <span className="font-bold text-ink">اختر صورة أو التقطها</span>
                    <span className="text-xs">JPG أو PNG أو WEBP، وتُصغَّر تلقائياً. بعد الرفع يظهر زر التحليل بالذكاء الاصطناعي.</span>
                  </>
                )}
              </label>
            )}
            <input ref={fileRef} id="image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} />
            {imageStatus.error && <Alert kind="error">{imageStatus.error}</Alert>}
            {form.contains_sensitive_info && (
              <Alert kind="warning" title="يحتوي الغرض على معلومات حساسة">
                ستُخفى الصورة عن العامة حتى التحقق من المالك. لا تكتب أي أرقام أو أسماء كاملة في الوصف.
              </Alert>
            )}
          </Section>

          <Section n={3} title="وصف الغرض">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="الفئة" htmlFor="category" required ai={aiFilled.has('category')}>
                <select id="category" className={inputCls} value={form.category} onChange={set('category')} aria-invalid={!!errors.category}>
                  <option value="">اختر</option>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                {err('category')}
              </Field>
              <Field label="اللون" htmlFor="color" ai={aiFilled.has('color')}>
                <input id="color" className={inputCls} value={form.color} onChange={set('color')} placeholder="أسود" />
              </Field>
              <Field label="العلامة التجارية" htmlFor="brand" ai={aiFilled.has('brand')}>
                <input id="brand" className={inputCls} value={form.brand} onChange={set('brand')} placeholder="إن وُجدت" />
              </Field>
            </div>
            <Field label="الوصف" htmlFor="description" ai={aiFilled.has('description')}>
              <textarea id="description" rows={3} className={inputCls} value={form.description} onChange={set('description')} maxLength={600} />
            </Field>
            <Field
              label="المميزات المميِّزة"
              htmlFor="features"
              ai={aiFilled.has('distinctive_features')}
              hint="أهم ما في البلاغ: علامات تفرّق غرضك عن غيره."
            >
              <FeatureInput id="features" value={form.distinctive_features} onChange={set('distinctive_features')} />
            </Field>
            <label className="flex items-start gap-2.5 text-sm text-ink-body">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-leaf-600"
                checked={form.contains_sensitive_info}
                onChange={(e) => setForm((f) => ({ ...f, contains_sensitive_info: e.target.checked }))}
              />
              الغرض فيه أوراق ثبوتية أو بطاقات بنكية أو بيانات شخصية (ستُخفى الصورة)
            </label>
          </Section>

          <Section n={4} title="أين ومتى؟">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="المنطقة" htmlFor="area" required>
                <select id="area" className={inputCls} value={form.area} onChange={set('area')} aria-invalid={!!errors.area}>
                  <option value="">اختر المنطقة</option>
                  {AREAS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                {err('area')}
              </Field>
              <Field label={isFound ? 'تاريخ العثور' : 'تاريخ الفقدان'} htmlFor="date" required>
                <input id="date" type="date" className={inputCls} value={form.date} max={todayISO()} onChange={set('date')} aria-invalid={!!errors.date} />
                {form.date && !errors.date && <p className="mt-1 text-sm font-medium text-leaf-700">{formatDateLong(form.date)}</p>}
                {err('date')}
              </Field>
            </div>
          </Section>

          <Section n={5} title="التواصل والمعلومات الخاصة" note="لا تظهر هذه المعلومات لأحد في المنصة.">
            <Field label="وسيلة التواصل" htmlFor="contact" required hint="تُعرض فقط لمن يجتاز التحقق من الملكية.">
              <div className="flex gap-2">
                <div role="radiogroup" aria-label="نوع وسيلة التواصل" className="inline-flex shrink-0 rounded-lg border border-line bg-white p-1">
                  {Object.entries(CONTACT_METHODS).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={form.contact.method === value}
                      onClick={() => setContact({ method: value })}
                      className={`rounded-md px-3 py-1.5 text-sm font-bold transition-colors ${form.contact.method === value ? 'bg-leaf-600 text-white' : 'text-ink-body hover:text-ink'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <input
                  id="contact"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                  className={`${inputCls} text-right`}
                  value={form.contact.value}
                  onChange={(e) => setContact({ value: e.target.value })}
                  placeholder="0599 123 456"
                  aria-invalid={!!errors.contact}
                />
              </div>
              {err('contact')}
            </Field>
            {isFound && (
              <Field label="معلومات سرّية لا تُنشر" htmlFor="privateDetails" required hint="اكتب ما يعرفه المالك فقط، مثل محتويات المحفظة أو علامة داخلية.">
                <textarea
                  id="privateDetails"
                  rows={3}
                  className={inputCls}
                  value={form.privateDetails}
                  onChange={set('privateDetails')}
                  maxLength={600}
                  aria-invalid={!!errors.privateDetails}
                />
                {err('privateDetails')}
              </Field>
            )}
          </Section>

          {saveError && <Alert kind="error">{saveError}</Alert>}

          <div className="flex gap-3">
            <button type="submit" className={`${btn.primary} flex-1 py-3.5 text-lg`}>
              {editId ? 'حفظ التعديلات' : 'نشر البلاغ'}
            </button>
            {editId && (
              <Link to={`/report/${editId}`} className={`${btn.secondary} py-3.5`}>
                إلغاء
              </Link>
            )}
          </div>
        </form>
      </div>

      <aside className="hidden lg:block" aria-label="معاينة البطاقة">
        <div className="sticky top-24">
          <p className="mb-3 text-sm font-bold text-ink-soft">هكذا ستظهر بطاقتك</p>
          <div className="tag-shell">
            <TagBody report={{ ...form, contains_sensitive_info: false }} />
          </div>
        </div>
      </aside>
    </div>
  )
}
