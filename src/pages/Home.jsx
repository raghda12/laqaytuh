import { Link } from 'react-router-dom'
import HeroArt from '../components/HeroArt.jsx'
import ReportCard from '../components/ReportCard.jsx'
import { isActive, sortByNewest, useReports } from '../lib/store.js'

const STEPS = [
  { t: 'انشر بلاغاً', d: 'صوّر الغرض، ويملأ التحليل الفئة واللون والمميزات عنك.' },
  { t: 'قارن البلاغات', d: 'نقارن بلاغك بالبلاغات المعاكسة ونعرض نسبة التشابه وسببها.' },
  { t: 'أثبت الملكية', d: 'يصف صاحب الغرض ميزة سرية فيه قبل التسليم.' },
]

export default function Home() {
  const reports = useReports().filter(isActive)
  const latest = sortByNewest(reports).slice(0, 8)
  const lost = reports.filter((r) => r.type === 'lost').length
  const found = reports.length - lost

  return (
    <div className="space-y-16 sm:space-y-20">
      <section className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-[2.1rem] leading-[1.15] font-extrabold tracking-tight text-balance text-ink sm:text-5xl sm:leading-[1.1]">
            ضاع منك غرض؟
            <br />
            ربما وجده أحدٌ قريب منك.
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-ink-body">
            انشر بلاغاً بصورة الغرض، ونقارنه بالبلاغات المنشورة في مناطق القطاع لنقترح عليك أقرب تطابق.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
            <Link to="/new?type=lost" className="group rounded-xl bg-sumac-600 px-4 py-4 text-white transition-colors hover:bg-sumac-700 sm:px-5 sm:py-5">
              <span className="block text-xl font-extrabold sm:text-2xl">فقدت شيئاً</span>
              <span className="mt-1 block text-sm text-white/85">أبلغ عن غرض مفقود</span>
            </Link>
            <Link to="/new?type=found" className="group rounded-xl bg-sea-600 px-4 py-4 text-white transition-colors hover:bg-sea-700 sm:px-5 sm:py-5">
              <span className="block text-xl font-extrabold sm:text-2xl">وجدت شيئاً</span>
              <span className="mt-1 block text-sm text-white/85">أبلغ عن غرض وجدته</span>
            </Link>
          </div>

          <p className="mt-5 text-sm text-ink-soft">
            منشور الآن:{' '}
            <Link to="/browse?type=lost" className="font-bold text-sumac-600 underline-offset-4 hover:underline">
              {lost} مفقودات
            </Link>{' '}
            و{' '}
            <Link to="/browse?type=found" className="font-bold text-sea-600 underline-offset-4 hover:underline">
              {found} موجودات
            </Link>
          </p>
        </div>

        <HeroArt className="mx-auto w-full max-w-md md:max-w-none" />
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="text-xl font-extrabold text-ink">
          كيف يعود الغرض لصاحبه
        </h2>
        <ol className="relative mt-6 grid gap-6 sm:grid-cols-3 sm:gap-8">
          <span aria-hidden="true" className="absolute top-[11px] right-3 bottom-3 border-s-2 border-dashed border-grommet sm:top-[11px] sm:right-3 sm:left-3 sm:bottom-auto sm:border-s-0 sm:border-t-2" />
          {STEPS.map((s, i) => (
            <li key={s.t} className="relative flex gap-4 sm:block">
              <span className="relative z-10 grid size-6 shrink-0 place-items-center rounded-full bg-leaf-600 text-xs font-bold text-white ring-4 ring-paper">
                {i + 1}
              </span>
              <div className="sm:mt-4">
                <h3 className="font-bold text-ink">{s.t}</h3>
                <p className="mt-1 max-w-[34ch] text-sm leading-relaxed text-ink-body">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="latest">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="latest" className="text-xl font-extrabold text-ink">
            آخر البلاغات
          </h2>
          <Link to="/browse" className="text-sm font-bold text-leaf-700 underline-offset-4 hover:underline">
            كل البلاغات
          </Link>
        </div>
        {latest.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-10 text-center">
            <p className="text-ink-body">لا توجد بلاغات بعد.</p>
            <Link to="/new" className="mt-3 inline-block font-bold text-leaf-700 underline underline-offset-4">
              انشر أول بلاغ
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {latest.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
