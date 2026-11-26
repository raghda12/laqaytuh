// شعار: بطاقة أمانات صغيرة مع حلقتها
export function LogoMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M8 4h16l5 5v19H3V9z" fill="var(--color-leaf-600)" />
      <circle cx="16" cy="10" r="3" fill="var(--color-paper)" stroke="var(--color-grommet)" strokeWidth="1.6" />
      <path d="M9 19.5l4.5 4L23 15" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
