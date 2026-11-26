import Icon from './Icon.jsx'

// صورة البلاغ: تُخفى (blur) إذا احتوت معلومات حساسة، إلا لصاحبها أو لمن اجتاز التحقق (revealed)
export default function ReportImage({ report, className = '', large = false, revealed = false }) {
  const sensitive = report.contains_sensitive_info && !revealed

  if (!report.image) {
    return (
      <div className={`flex flex-col items-center justify-center gap-1 bg-leaf-50 text-ink-soft ${className}`}>
        <Icon name="image" className="size-10" strokeWidth={1.4} />
        <span className="text-xs">بدون صورة</span>
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-leaf-50 ${className}`}>
      <img
        src={report.image}
        alt={sensitive ? 'صورة مخفية لاحتوائها على معلومات حساسة' : report.title}
        className={`size-full object-cover ${sensitive ? 'scale-110 blur-xl' : ''}`}
        loading="lazy"
        draggable={false}
        onContextMenu={sensitive ? (e) => e.preventDefault() : undefined}
      />
      {sensitive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-ink/45 p-3 text-center text-white">
          <Icon name="lock" className={large ? 'size-9' : 'size-6'} strokeWidth={2} />
          <span className={`font-bold ${large ? 'text-base' : 'text-xs'}`}>تُكشف الصورة بعد التحقق من المالك</span>
        </div>
      )}
    </div>
  )
}
