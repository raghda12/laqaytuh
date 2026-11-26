function tone(score) {
  if (score >= 75) return { bar: 'bg-leaf-600', text: 'text-leaf-700', label: 'تطابق قوي' }
  if (score >= 55) return { bar: 'bg-[#c38a2e]', text: 'text-[#7a4f12]', label: 'تطابق محتمل' }
  return { bar: 'bg-[#c9663f]', text: 'text-[#8a3f1f]', label: 'تطابق ضعيف' }
}

export default function ScoreBar({ score }) {
  const t = tone(score)
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className={`text-sm font-bold ${t.text}`}>{t.label}</span>
        <span className={`text-2xl font-extrabold tabular-nums ${t.text}`}>{score}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-line/70"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="نسبة التشابه"
      >
        <div className={`h-full rounded-full ${t.bar} transition-[width] duration-700`} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}
