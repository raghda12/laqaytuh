import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Footer from './Footer.jsx'
import Icon from './Icon.jsx'
import { LogoMark } from './Logo.jsx'
import NotificationBell from './NotificationBell.jsx'
import Toaster from './Toaster.jsx'
import { resetDemoData } from '../lib/store.js'

const NAV = [
  { to: '/', label: 'الرئيسية', icon: 'home', end: true },
  { to: '/browse', label: 'البلاغات', icon: 'grid' },
]

export default function Layout() {
  const navigate = useNavigate()

  const onReset = () => {
    if (!window.confirm('ستُحذف كل البلاغات الحالية وتعود البيانات التجريبية. هل تريد المتابعة؟')) return
    try {
      resetDemoData()
      navigate('/')
    } catch (err) {
      window.alert(err.message)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-paper/95 backdrop-blur sm:sticky sm:top-0 sm:z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark />
            <span className="text-2xl font-extrabold tracking-tight text-ink">لقيته</span>
          </Link>
          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 sm:flex" aria-label="التنقل الرئيسي">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-bold transition-colors ${isActive ? 'text-leaf-700 underline decoration-2 underline-offset-8' : 'text-ink-soft hover:text-ink'}`
                  }
                >
                  {n.label === 'البلاغات' ? 'تصفح البلاغات' : n.label}
                </NavLink>
              ))}
              <Link to="/new" className="ms-2 inline-flex items-center gap-1.5 rounded-[10px] bg-leaf-600 px-4 py-2 text-sm font-bold text-white hover:bg-leaf-700">
                <Icon name="plus" className="size-4" /> نشر بلاغ
              </Link>
            </nav>
            <NotificationBell />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:pt-10 sm:pb-12">
        <Outlet />
      </main>

      <Footer onReset={onReset} />

      <Toaster />

      {/* شريط سفلي للموبايل */}
      <nav aria-label="التنقل السفلي" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur sm:hidden">
        <div className="grid grid-cols-3 items-end px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-1 text-xs font-bold ${isActive ? 'text-leaf-700' : 'text-ink-soft'}`}
            >
              <Icon name={n.icon} className="size-6" />
              {n.label}
            </NavLink>
          ))}
          <NavLink to="/new" className="flex flex-col items-center gap-0.5 py-1 text-xs font-bold text-leaf-700">
            <span className="grid size-10 -mt-5 place-items-center rounded-full bg-leaf-600 text-white ring-4 ring-white">
              <Icon name="plus" className="size-6" strokeWidth={2.2} />
            </span>
            نشر بلاغ
          </NavLink>
        </div>
      </nav>
    </div>
  )
}
