import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { LogoMark } from './Logo.jsx'
import { AREAS } from '../lib/constants.js'

const LINKS = [
  { to: '/browse?type=lost', label: 'المفقودات' },
  { to: '/browse?type=found', label: 'الموجودات' },
  { to: '/new?type=lost', label: 'أبلغ عن غرض مفقود' },
  { to: '/new?type=found', label: 'أبلغ عن غرض وجدته' },
]

const TIPS = [
  'سلّم الغرض في مكان عام ومزدحم، ويفضّل بحضور شخص ثالث.',
  'لا تكتب أرقام الهوية أو البطاقات البنكية في وصف البلاغ.',
  'لا تسلّم الغرض قبل أن يجتاز صاحبه التحقق من الملكية.',
]

// زر إعادة الضبط يظهر فقط إذا ضُبط VITE_SHOW_DEMO_RESET=true (يُقرأ وقت البناء)
const SHOW_DEMO_RESET = import.meta.env.VITE_SHOW_DEMO_RESET === 'true'

const linkCls = 'rounded-sm text-leaf-100/90 underline-offset-4 hover:text-white hover:underline focus-visible:outline-leaf-100'

function Column({ title, children }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-extrabold text-white">{title}</h2>
      {children}
    </div>
  )
}

export default function Footer({ onReset }) {
  return (
    <footer className="mt-auto bg-ink pb-20 text-sm text-leaf-100/80 sm:pb-0">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2 rounded-sm focus-visible:outline-leaf-100">
              <LogoMark className="size-9" />
              <span className="text-2xl font-extrabold tracking-tight text-white">لقيته</span>
            </Link>
            <p className="mt-3 max-w-[34ch] leading-relaxed">
              لوحة مفقودات وموجودات لقطاع غزة. انشر بلاغاً، ونطابقه مع البلاغات الأخرى، ولا نكشف التواصل إلا لصاحب الغرض.
            </p>
          </div>

          <Column title="البلاغات">
            <ul className="space-y-2">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>

          <Column title="المناطق">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 lg:grid-cols-1">
              {AREAS.map((a) => (
                <li key={a}>
                  <Link to={`/browse?area=${encodeURIComponent(a)}`} className={linkCls}>
                    {a}
                  </Link>
                </li>
              ))}
            </ul>
          </Column>

          <Column title="لتسليم آمن">
            <ul className="space-y-2.5">
              {TIPS.map((t) => (
                <li key={t} className="flex gap-2 leading-relaxed">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-grommet" strokeWidth={2.2} />
                  {t}
                </li>
              ))}
            </ul>
          </Column>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t-2 border-dashed border-white/15 pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed">
            © {new Date().getFullYear()} لقيته. نسخة تجريبية: البلاغات محفوظة في متصفحك فقط، ولا تُرسل للخادم إلا عند التحليل والمطابقة والتحقق.
          </p>
          {SHOW_DEMO_RESET && (
            <button
              onClick={onReset}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-white/20 px-3 py-1.5 font-bold text-white hover:bg-white/10 focus-visible:outline-leaf-100 sm:self-auto"
            >
              <Icon name="refresh" className="size-4" /> إعادة ضبط البيانات التجريبية
            </button>
          )}
        </div>
      </div>
    </footer>
  )
}
