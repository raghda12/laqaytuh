import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import VerifyOwner from '../components/VerifyOwner.jsx'
import Icon from '../components/Icon.jsx'
import ReportImage from '../components/ReportImage.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import { Alert, btn, Spinner, Stamp } from '../components/ui.jsx'
import { findMatches } from '../lib/api.js'
import { CONTACT_METHODS } from '../lib/contact.js'
import { formatDate } from '../lib/format.js'
import { deleteReport, isActive, setReportStatus, useClaims, useMine, useReports } from '../lib/store.js'
import NotFound from './NotFound.jsx'

// لوحة صاحب البلاغ: معلوماته الخاصة وأزرار الإدارة (لا يراها غيره)
function OwnerPanel({ report }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const resolved = report.status === 'resolved'
  const doneLabel = report.type === 'lost' ? 'تم العثور عليه' : 'تم التسليم'

  const run = (fn) => {
    try {
      setError('')
      fn()
    } catch (err) {
      setError(err.message)
    }
  }

  const onDelete = () => {
    if (!window.confirm('سيُحذف البلاغ نهائياً من هذا المتصفح. هل تريد المتابعة؟')) return
    run(() => {
      deleteReport(report.id)
      navigate('/browse', { replace: true })
    })
  }

  return (
    <section aria-label="إدارة بلاغك" className="space-y-4 rounded-lg border border-leaf-100 bg-leaf-50 p-4">
      <div className="flex items-center gap-2 font-bold text-leaf-700">
        <Icon name="lock" className="size-4" /> هذا بلاغك، وهذه المعلومات لا يراها غيرك
      </div>
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-ink-soft">وسيلة التواصل</dt>
          <dd className="mt-0.5 font-bold text-ink">
            {report.contact?.value ? (
              <>
                {CONTACT_METHODS[report.contact.method] || 'هاتف'}:{' '}
                <span dir="ltr" className="inline-block">
                  {report.contact.value}
                </span>
              </>
            ) : (
              'لم تُضف وسيلة تواصل'
            )}
          </dd>
        </div>
        {report.type === 'found' && (
          <div>
            <dt className="text-ink-soft">المعلومات السرّية</dt>
            <dd className="mt-0.5 leading-relaxed text-ink">{report.privateDetails || 'لم تُضف معلومات سرّية، ولن يتمكن أحد من التحقق.'}</dd>
          </div>
        )}
      </dl>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => run(() => setReportStatus(report.id, resolved ? 'active' : 'resolved'))}
          className={`${resolved ? btn.secondary : btn.primary} py-2 text-sm`}
        >
          {resolved ? 'أعد فتح البلاغ' : <><Icon name="check" className="size-4" /> {doneLabel}</>}
        </button>
        <Link to={`/report/${report.id}/edit`} className={`${btn.secondary} py-2 text-sm`}>
          تعديل
        </Link>
        <button onClick={onDelete} className={`${btn.secondary} py-2 text-sm hover:border-sumac-600 hover:text-sumac-600`}>
          حذف
        </button>
      </div>
      {error && <Alert kind="error">{error}</Alert>}
    </section>
  )
}

export default function ReportDetailsRoute() {
  const { id } = useParams()
  return <ReportDetails key={id} id={id} />
}

function ReportDetails({ id }) {
  const reports = useReports()
  const mine = useMine()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const claims = useClaims()
  const report = reports.find((r) => r.id === id)
  const [match, setMatch] = useState({ status: 'idle', items: [], error: '' })

  if (!report) return <NotFound />

  const isMine = mine.includes(report.id)
  const resolved = report.status === 'resolved'
  const opposite = report.type === 'lost' ? 'found' : 'lost'
  const oppositeLabel = opposite === 'found' ? 'الموجودات' : 'المفقودات'
  // المطابقة على البلاغات الفعّالة فقط
  const candidates = reports.filter((r) => r.type === opposite && isActive(r))

  const onMatch = async () => {
    setMatch({ status: 'loading', items: [], error: '' })
    try {
      const { matches } = await findMatches(report, candidates)
      const items = matches.map((m) => ({ ...m, report: reports.find((r) => r.id === m.id) })).filter((m) => m.report)
      setMatch({ status: 'done', items, error: '' })
    } catch (err) {
      setMatch({ status: 'error', items: [], error: err.message })
    }
  }

  const rows = [
    ['الفئة', report.category],
    ['اللون', report.color],
    ['العلامة التجارية', report.brand],
    ['المنطقة', report.area],
    [report.type === 'lost' ? 'تاريخ الفقدان' : 'تاريخ العثور', formatDate(report.date)],
  ]

  return (
    <div className="space-y-12">
      {state?.created && (
        <Alert kind="success" title="نُشر البلاغ">
          نبحث الآن تلقائياً عن تطابقات بين {oppositeLabel} المنشورة، وسيصلك إشعار على الجرس إن وجدنا تطابقاً قوياً.
        </Alert>
      )}
      {state?.updated && <Alert kind="success">حُفظت التعديلات.</Alert>}
      {resolved && (
        <Alert kind="info" title={report.type === 'lost' ? 'عُثر على هذا الغرض' : 'سُلِّم هذا الغرض لصاحبه'}>
          البلاغ مُغلق، ولا يظهر في التصفح الافتراضي ولا في المطابقة.
        </Alert>
      )}

      <article className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-start">
        <div className="tag-shell md:sticky md:top-24">
          <div className="tag p-3 pt-0">
            <div className="flex h-8 items-center justify-center">
              <span className="tag-hole" />
            </div>
            <ReportImage report={report} large revealed={isMine || claims[report.id]?.passed} className="aspect-[4/3] w-full rounded-md" />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <Stamp type={report.type} className="text-sm" />
            <h1 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-ink">{report.title}</h1>
            {report.description && <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink-body">{report.description}</p>}
          </div>

          {report.contains_sensitive_info && (
            <Alert kind="warning" title="يحتوي على معلومات حساسة">
              الصورة مخفية لحماية صاحب الغرض، وتُكشف بعد التحقق من المالك.
            </Alert>
          )}

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-3">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-ink-soft">{k}</dt>
                <dd className="mt-0.5 font-bold text-ink">{v || 'غير محدد'}</dd>
              </div>
            ))}
          </dl>

          {report.distinctive_features?.length > 0 && (
            <div>
              <h2 className="mb-2.5 font-bold text-ink">المميزات المميِّزة</h2>
              <ul className="flex flex-wrap gap-2">
                {report.distinctive_features.map((f) => (
                  <li key={f} className="rounded-md bg-manila px-3 py-1.5 text-sm text-ink">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isMine ? <OwnerPanel report={report} /> : report.type === 'found' && !resolved && <VerifyOwner report={report} autoOpen={params.get('verify') === '1'} />}
        </div>
      </article>

      <section aria-labelledby="matches" className="space-y-5 border-t border-line pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="matches" className="text-2xl font-extrabold text-ink">
              تطابقات محتملة
            </h2>
            <p className="mt-1 text-ink-body">
              نقارن هذا البلاغ مع {candidates.length} من {oppositeLabel}، ونعرض أقرب 3 فقط.
            </p>
          </div>
          <button onClick={onMatch} disabled={match.status === 'loading' || candidates.length === 0 || resolved} className={btn.primary}>
            {match.status === 'loading' ? (
              <>
                <Spinner /> جارٍ البحث...
              </>
            ) : (
              <>
                <Icon name="search" /> {match.status === 'done' ? 'ابحث مرة أخرى' : 'ابحث عن تطابقات'}
              </>
            )}
          </button>
        </div>

        {candidates.length === 0 && <Alert>لا توجد {oppositeLabel} منشورة للمقارنة بعد.</Alert>}

        {match.status === 'error' && (
          <Alert kind="error" title="لم يكتمل البحث عن تطابقات" onRetry={onMatch}>
            {match.error}
          </Alert>
        )}

        {match.status === 'loading' && (
          <div className="space-y-3" aria-hidden="true">
            {[0, 1].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-lg bg-line/50" />
            ))}
          </div>
        )}

        {match.status === 'done' && match.items.length === 0 && (
          <Alert title="لا توجد تطابقات حالياً">ارجع لاحقاً بعد نشر بلاغات جديدة، أو أضف مميزات أكثر لبلاغك.</Alert>
        )}

        {match.status === 'done' && match.items.length > 0 && (
          <ol className="space-y-4">
            {match.items.map((m) => (
              <li key={m.id} className="grid gap-4 rounded-lg border border-line bg-white p-4 sm:grid-cols-[160px_1fr] sm:p-5">
                <Link to={`/report/${m.id}`} className="block">
                  <ReportImage report={m.report} className="aspect-[4/3] w-full rounded-md" />
                </Link>
                <div className="space-y-3">
                  <div>
                    <Stamp type={m.report.type} />
                    <Link to={`/report/${m.id}`} className="mt-1.5 block text-lg font-bold text-ink hover:text-leaf-700 hover:underline">
                      {m.report.title}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-ink-soft">
                      <span className="inline-flex items-center gap-1">
                        <Icon name="pin" className="size-3.5" />
                        {m.report.area}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="calendar" className="size-3.5" />
                        {formatDate(m.report.date)}
                      </span>
                    </p>
                  </div>
                  <ScoreBar score={m.score} />
                  <p className="leading-relaxed text-ink-body">{m.reason_ar}</p>
                  {m.differences_ar && (
                    <p className="border-s-2 border-[#c38a2e] ps-3 text-sm leading-relaxed text-[#7a4f12]">
                      <span className="font-bold">يختلف في: </span>
                      {m.differences_ar}
                    </p>
                  )}
                  {m.report.type === 'found' && !mine.includes(m.id) && (
                    <Link to={`/report/${m.id}?verify=1`} className={`${btn.secondary} px-4 py-2 text-sm`}>
                      هذا غرضي
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
