import { Link } from 'react-router-dom'
import { btn } from '../components/ui.jsx'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <span className="tag-hole mx-auto block" />
      <h1 className="mt-6 text-2xl font-extrabold text-ink">هذا البلاغ غير موجود</h1>
      <p className="mt-2 text-ink-body">ربما أُعيد ضبط البيانات التجريبية، أو أن الرابط غير صحيح.</p>
      <Link to="/browse" className={`${btn.primary} mt-6`}>
        تصفح البلاغات
      </Link>
    </div>
  )
}
