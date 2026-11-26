import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import ReportCard from '../components/ReportCard.jsx'
import { inputCls } from '../components/ui.jsx'
import { AREAS, CATEGORIES } from '../lib/constants.js'
import { sortByNewest, useReports } from '../lib/store.js'

// "closed=1" يُظهر البلاغات المُغلقة (تم التسليم / عُثر عليه) المخفية افتراضياً
const FILTER_KEYS = ['q', 'type', 'category', 'area', 'from', 'to']
const EXTRA_KEYS = ['category', 'area', 'from', 'to']

const TYPE_TABS = [
  { value: '', label: 'الكل', on: 'bg-ink text-white' },
  { value: 'lost', label: 'مفقود', on: 'bg-sumac-600 text-white' },
  { value: 'found', label: 'موجود', on: 'bg-sea-600 text-white' },
]

const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '') // تشكيل وتطويل
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')

export default function Browse() {
  const reports = useReports()
  const [params, setParams] = useSearchParams()
  const f = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']))
  const showResolved = params.get('closed') === '1'
  const extraCount = EXTRA_KEYS.filter((k) => f[k]).length
  const [showFilters, setShowFilters] = useState(extraCount > 0)

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const update = (key) => (e) => setParam(key, e.target.value)

  const results = useMemo(() => {
    const terms = normalize(f.q).split(/\s+/).filter(Boolean)
    return sortByNewest(reports).filter((r) => {
      if (!showResolved && r.status === 'resolved') return false
      if (f.type && r.type !== f.type) return false
      if (f.category && r.category !== f.category) return false
      if (f.area && r.area !== f.area) return false
      if (f.from && r.date < f.from) return false
      if (f.to && r.date > f.to) return false
      if (terms.length) {
        const hay = normalize([r.title, r.description, r.category, r.color, r.brand, r.area, ...(r.distinctive_features || [])].join(' '))
        return terms.every((t) => hay.includes(t))
      }
      return true
    })
  }, [reports, showResolved, f.q, f.type, f.category, f.area, f.from, f.to])

  const active = FILTER_KEYS.some((k) => f[k]) || showResolved
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">البلاغات</h1>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            className={`${inputCls} py-3 ps-11 text-base`}
            placeholder="ابحث بالوصف: محفظة بنية، ملصق قمر..."
            value={f.q}
            onChange={update('q')}
            aria-label="بحث نصي"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="نوع البلاغ" className="inline-flex rounded-lg border border-line bg-white p-1">
            {TYPE_TABS.map((t) => (
              <button
                key={t.value}
                role="radio"
                aria-checked={f.type === t.value}
                onClick={() => setParam('type', t.value)}
                className={`rounded-md px-4 py-1.5 text-sm font-bold transition-colors ${f.type === t.value ? t.on : 'text-ink-body hover:text-ink'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            aria-controls="filters"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm font-bold text-ink hover:border-leaf-600"
          >
            <Icon name="filter" className="size-4" />
            فلاتر{extraCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-leaf-600 text-xs text-white">{extraCount}</span>}
          </button>
        </div>

        {showFilters && (
          <div id="filters" className="grid grid-cols-2 gap-3 rounded-lg border border-line bg-white p-4 md:grid-cols-4">
            <label className="text-xs font-bold text-ink-soft">
              الفئة
              <select className={`${inputCls} mt-1`} value={f.category} onChange={update('category')}>
                <option value="">كل الفئات</option>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-ink-soft">
              المنطقة
              <select className={`${inputCls} mt-1`} value={f.area} onChange={update('area')}>
                <option value="">كل المناطق</option>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-ink-soft">
              من تاريخ
              <input type="date" className={`${inputCls} mt-1`} value={f.from} onChange={update('from')} />
            </label>
            <label className="text-xs font-bold text-ink-soft">
              إلى تاريخ
              <input type="date" className={`${inputCls} mt-1`} value={f.to} onChange={update('to')} />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-soft">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span aria-live="polite">{results.length === 1 ? 'بلاغ واحد' : `${results.length} بلاغات`}</span>
            {resolvedCount > 0 && (
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" className="size-4 accent-leaf-600" checked={showResolved} onChange={(e) => setParam('closed', e.target.checked ? '1' : '')} />
                أظهر البلاغات المُغلقة ({resolvedCount})
              </label>
            )}
          </div>
          {active && (
            <button onClick={() => setParams({}, { replace: true })} className="font-bold text-leaf-700 underline-offset-4 hover:underline">
              مسح البحث والفلاتر
            </button>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line p-10 text-center">
          <p className="font-bold text-ink">لا توجد بلاغات مطابقة</p>
          <p className="mt-1 text-sm text-ink-body">جرّب كلمات أقل، أو وسّع نطاق التاريخ، أو انشر بلاغك ليظهر لمن يبحث.</p>
          <Link to="/new" className="mt-4 inline-block font-bold text-leaf-700 underline underline-offset-4">
            انشر بلاغاً
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {results.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </div>
      )}
    </div>
  )
}
