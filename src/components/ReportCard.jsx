import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import ReportImage from './ReportImage.jsx'
import { Stamp } from './ui.jsx'
import { formatDate } from '../lib/format.js'

// البلاغ كبطاقة أمانات معلّقة: ثقب وحلقة، صورة، خط تخريم، ثم البيانات
export function TagBody({ report, imageClass = 'aspect-[4/3]' }) {
  return (
    <div className="tag flex h-full flex-col">
      <div className="flex h-7 items-center justify-center">
        <span className="tag-hole" />
      </div>
      <div className="relative px-3">
        <ReportImage report={report} className={`${imageClass} w-full rounded-md ${report.status === 'resolved' ? 'opacity-50 grayscale' : ''}`} />
        {report.status === 'resolved' && (
          <span className="stamp absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 bg-white/90 px-3 py-0.5 text-sm text-leaf-700">
            {report.type === 'lost' ? 'عُثر عليه' : 'تم التسليم'}
          </span>
        )}
      </div>
      <div className="tag-perforation mx-3 mt-3" />
      <div className="flex flex-1 flex-col gap-2 p-3 pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <Stamp type={report.type} />
          <span className="text-xs text-ink-soft">{formatDate(report.date)}</span>
        </div>
        <h3 className="line-clamp-2 font-bold leading-snug text-ink">{report.title || 'بلاغ بدون عنوان'}</h3>
        <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-soft">
          {report.category && (
            <span className="inline-flex items-center gap-1">
              <Icon name="tag" className="size-3.5" />
              {report.category}
            </span>
          )}
          {report.area && (
            <span className="inline-flex items-center gap-1">
              <Icon name="pin" className="size-3.5" />
              {report.area}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ReportCard({ report }) {
  return (
    <Link to={`/report/${report.id}`} className="tag-shell group block rounded-sm" aria-label={`${report.title} — ${report.type === 'lost' ? 'مفقود' : 'موجود'}`}>
      <div className="h-full transition-colors [&_h3]:group-hover:text-leaf-700">
        <TagBody report={report} />
      </div>
    </Link>
  )
}
