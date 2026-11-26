// بطاقتان معلّقتان على خيط واحد: مفقود (يمين) وموجود (يسار) لنفس المفاتيح
function MiniKeys({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="58" cy="30" r="13" fill="none" stroke="#94a3b8" strokeWidth="4" />
      <rect x="68" y="34" width="44" height="9" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2" />
      <rect x="100" y="43" width="5" height="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
      <line x1="48" y1="40" x2="34" y2="54" stroke="#94a3b8" strokeWidth="2.5" />
      <path transform="translate(18 50) scale(.62)" d="M0 12 C0 -4 22 -4 22 10 C22 -4 44 -4 44 12 C44 28 22 40 22 46 C22 40 0 28 0 12Z" fill="#a3302b" />
    </g>
  )
}

function HangingTag({ cx, top, label, color, delay }) {
  const x = cx - 70
  return (
    <g>
      <line x1={cx} y1={top - 42} x2={cx} y2={top + 16} stroke="#8a7d5a" strokeWidth="1.5" />
      <g className="tag-swing" style={{ animationDelay: delay }}>
        <g transform={`translate(${x} ${top})`}>
          <path d="M14 0h112l14 14v166H0V14z" fill="#fff" stroke="#cfd5c4" strokeWidth="1.5" />
          <circle cx="70" cy="16" r="6" fill="#f4f6f0" stroke="#bfaf85" strokeWidth="3" />
          <rect x="10" y="30" width="120" height="78" rx="5" fill="#eef3e8" />
          <MiniKeys x={5} y={36} />
          <line x1="10" y1="122" x2="130" y2="122" stroke="#d8ddd0" strokeWidth="2" strokeDasharray="5 4" />
          <g transform="rotate(-3 70 143)">
            <rect x="40" y="131" width="60" height="24" rx="4" fill="none" stroke={color} strokeWidth="1.8" />
            <text x="70" y="148" textAnchor="middle" fontFamily="Tajawal, sans-serif" fontWeight="800" fontSize="14" fill={color}>
              {label}
            </text>
          </g>
          <rect x="30" y="164" width="80" height="5" rx="2.5" fill="#e3e7dc" />
        </g>
      </g>
    </g>
  )
}

export default function HeroArt({ className = '' }) {
  return (
    <svg viewBox="0 0 420 330" className={className} role="img" aria-label="بطاقة غرض مفقود وبطاقة غرض موجود معلّقتان على خيط واحد">
      <path className="thread-draw" d="M0 20 Q210 110 420 20" fill="none" stroke="#8a7d5a" strokeWidth="2" strokeLinecap="round" />
      <HangingTag cx={315} top={96} label="مفقود" color="#a3302b" delay="0.9s" />
      <HangingTag cx={105} top={96} label="موجود" color="#1f6f78" delay="1.05s" />
      <g transform="translate(210 65)">
        <circle r="15" fill="#4a6b3a" />
        <path d="M-6 0l4 4 8-9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
