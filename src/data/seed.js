// بيانات تجريبية: 5 مفقود و5 موجود
// - 3 أزواج متطابقة بوضوح: (1↔6 مفاتيح)، (2↔7 محفظة)، (3↔8 هاتف)
// - زوج متشابه جزئياً: (4↔9 حقيبة ظهر: منطقة وتاريخ وشعار مختلف)
// - بلاغات بدون تطابق: 5 (خاتم ذهبي)، و10 (بطاقة هوية - حساسة)
// الصور رسومات SVG محلية بدون أي روابط خارجية.
// بلاغات "موجود" فيها contact وprivateDetails (لا يُعرضان علناً) لتجربة التحقق من المالك.

const svg = (bg, body) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/>${body}</svg>`,
  )}`

const heart = (x, y, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12 C0 -4 22 -4 22 10 C22 -4 44 -4 44 12 C44 28 22 40 22 46 C22 40 0 28 0 12Z" fill="#e11d48"/>`

const keys = (bg, rot) =>
  svg(
    bg,
    `<g transform="rotate(${rot} 200 150)">
      <circle cx="170" cy="110" r="34" fill="none" stroke="#94a3b8" stroke-width="7"/>
      <g fill="#cbd5e1" stroke="#64748b" stroke-width="2">
        <rect x="190" y="120" width="120" height="18" rx="4"/><rect x="280" y="138" width="10" height="16"/><rect x="296" y="138" width="10" height="12"/>
        <rect x="150" y="150" width="18" height="100" rx="4"/><rect x="168" y="222" width="14" height="10"/><rect x="168" y="238" width="10" height="8"/>
      </g>
      <line x1="150" y1="135" x2="120" y2="170" stroke="#94a3b8" stroke-width="4"/>
      ${heart(90, 168, 1.3)}
    </g>`,
  )

const wallet = (bg, scratch) =>
  svg(
    bg,
    `<rect x="80" y="70" width="240" height="160" rx="18" fill="#7c4a2d"/>
     <rect x="92" y="82" width="216" height="136" rx="12" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/>
     <path d="M80 120 H320" stroke="#5f361f" stroke-width="4"/>
     <rect x="250" y="135" width="70" height="44" rx="10" fill="#5f361f"/><circle cx="270" cy="157" r="6" fill="#d6b48a"/>
     ${scratch ? '<path d="M110 195 l28 -14" stroke="#e9d5c1" stroke-width="3" stroke-linecap="round"/>' : ''}`,
  )

const phone = (bg, tilt) =>
  svg(
    bg,
    `<g transform="rotate(${tilt} 200 150)">
      <rect x="140" y="30" width="120" height="240" rx="22" fill="#2563eb"/>
      <rect x="150" y="40" width="100" height="220" rx="16" fill="#1d4ed8"/>
      <rect x="160" y="52" width="38" height="70" rx="12" fill="#0f172a"/>
      <circle cx="179" cy="70" r="9" fill="#334155"/><circle cx="179" cy="102" r="9" fill="#334155"/>
      <path d="M222 170 a26 26 0 1 0 18 44 a20 20 0 1 1 -18 -44Z" fill="#facc15"/>
      <text x="200" y="245" font-family="sans-serif" font-size="12" fill="#bfdbfe" text-anchor="middle">SAMSUNG</text>
    </g>`,
  )

const backpack = (bg, color, logo, brokenZip) =>
  svg(
    bg,
    `<path d="M170 60 q30 -30 60 0" fill="none" stroke="${color}" stroke-width="10"/>
     <rect x="120" y="60" width="160" height="200" rx="40" fill="${color}"/>
     <rect x="145" y="150" width="110" height="80" rx="18" fill="#000" fill-opacity=".18"/>
     <path d="M145 150 H255" stroke="#e5e7eb" stroke-width="3" ${brokenZip ? 'stroke-dasharray="18 10"' : ''}/>
     ${brokenZip ? '<rect x="250" y="150" width="8" height="22" rx="3" fill="#9ca3af" transform="rotate(25 254 150)"/>' : '<rect x="230" y="146" width="8" height="18" rx="3" fill="#e5e7eb"/>'}
     ${logo ? '<path d="M180 110 q20 14 50 -14 q-20 30 -50 14Z" fill="#fff"/>' : ''}`,
  )

const ring = svg(
  '#fef3c7',
  `<ellipse cx="200" cy="170" rx="70" ry="60" fill="none" stroke="#d4a017" stroke-width="16"/>
   <ellipse cx="200" cy="170" rx="70" ry="60" fill="none" stroke="#fde68a" stroke-width="4"/>
   <path d="M180 112 l20 -26 l20 26 l-20 14Z" fill="#a7f3d0" stroke="#d4a017" stroke-width="4"/>`,
)

const idCard = svg(
  '#e0f2fe',
  `<rect x="70" y="70" width="260" height="160" rx="14" fill="#fff" stroke="#94a3b8" stroke-width="3"/>
   <rect x="70" y="70" width="260" height="34" rx="14" fill="#16a34a"/>
   <circle cx="130" cy="160" r="30" fill="#cbd5e1"/><rect x="104" y="188" width="52" height="22" rx="10" fill="#cbd5e1"/>
   <g fill="#cbd5e1"><rect x="180" y="130" width="120" height="10" rx="5"/><rect x="180" y="152" width="96" height="10" rx="5"/><rect x="180" y="174" width="110" height="10" rx="5"/><rect x="180" y="196" width="70" height="10" rx="5"/></g>`,
)

const base = (n, createdDay) => ({ id: `report-${n}`, status: 'active', createdAt: `2026-11-${createdDay}T09:00:00.000Z` })

// أرقام وهمية للعرض فقط
const demoContact = (n) => ({ method: n % 2 ? 'phone' : 'whatsapp', value: `0599000${String(n).padStart(3, '0')}` })

export const seedReports = [
  // ── المفقودات ──
  {
    ...base(1, 10),
    type: 'lost',
    title: 'ضاعت مفاتيح البيت مع ميدالية قلب أحمر',
    category: 'مفاتيح',
    color: 'فضي',
    brand: null,
    description: 'ربطة فيها مفتاحان فضيان على حلقة معدنية، معلقة بها ميدالية حمراء على شكل قلب.',
    distinctive_features: ['ميدالية حمراء على شكل قلب', 'مفتاحان فقط على الحلقة', 'أحد المفتاحين أطول من الآخر'],
    area: 'خان يونس',
    date: '2026-11-10',
    image: keys('#f1f5f9', -8),
    contains_sensitive_info: false,
  },
  {
    ...base(2, 12),
    type: 'lost',
    title: 'محفظة جلد بنية قرب سوق الرمال',
    category: 'محفظة',
    color: 'بني',
    brand: null,
    description: 'محفظة جلدية بنية متوسطة الحجم بإغلاق كبسة، فقدتها أثناء التسوق.',
    distinctive_features: ['خياطة بيضاء على الحواف', 'خدش صغير قرب الزاوية السفلية', 'كبسة دائرية ذهبية'],
    area: 'غزة',
    date: '2026-11-12',
    image: wallet('#fafaf9', true),
    contains_sensitive_info: false,
  },
  {
    ...base(3, 15),
    type: 'lost',
    title: 'هاتف سامسونج بغطاء أزرق وملصق قمر',
    category: 'هاتف',
    color: 'أزرق',
    brand: 'سامسونج',
    description: 'هاتف سامسونج داخل غطاء أزرق، سقط مني في سيارة أجرة قرب دوار دير البلح.',
    distinctive_features: ['ملصق قمر أصفر على ظهر الغطاء', 'كاميرتان خلفيتان', 'غطاء سيليكون أزرق'],
    area: 'دير البلح',
    date: '2026-11-15',
    image: phone('#eef2ff', -6),
    contains_sensitive_info: false,
  },
  {
    ...base(4, 8),
    type: 'lost',
    title: 'حقيبة ظهر رمادية عليها شعار أبيض',
    category: 'حقيبة',
    color: 'رمادي',
    brand: 'نايكي',
    description: 'حقيبة ظهر رمادية فاتحة فيها دفاتر جامعية، نسيتها قرب مركز توزيع.',
    distinctive_features: ['شعار أبيض على الواجهة', 'جيب أمامي بسحّاب', 'دفاتر جامعية بداخلها'],
    area: 'رفح',
    date: '2026-11-08',
    image: backpack('#f5f5f4', '#9ca3af', true, false),
    contains_sensitive_info: false,
  },
  {
    ...base(5, 18),
    type: 'lost',
    title: 'خاتم ذهبي بفص أخضر',
    category: 'مجوهرات',
    color: 'ذهبي',
    brand: null,
    description: 'خاتم ذهبي نسائي بفص أخضر صغير، له قيمة عائلية كبيرة.',
    distinctive_features: ['فص أخضر فاتح', 'نقش صغير داخل الحلقة'],
    area: 'شمال غزة',
    date: '2026-11-18',
    image: ring,
    contains_sensitive_info: false,
  },

  // ── الموجودات ──
  {
    ...base(6, 11),
    type: 'found',
    contact: demoContact(6),
    privateDetails: 'على المفتاح الطويل ملصق أزرق صغير عليه رقم 7، والميدالية فيها كسر صغير من الخلف.',
    title: 'وجدت مفاتيح عليها ميدالية قلب',
    category: 'مفاتيح',
    color: 'فضي',
    brand: null,
    description: 'ربطة مفاتيح فضية ملقاة على الرصيف قرب مسجد في خان يونس.',
    distinctive_features: ['ميدالية حمراء على شكل قلب', 'مفتاحان على حلقة معدنية'],
    area: 'خان يونس',
    date: '2026-11-11',
    image: keys('#ecfeff', 12),
    contains_sensitive_info: false,
  },
  {
    ...base(7, 13),
    type: 'found',
    contact: demoContact(7),
    privateDetails: 'بداخلها صورة صغيرة لطفلة، وبطاقة مكتبة، وحوالي 50 شيكل: ورقتان من فئة 20 وورقة 10.',
    title: 'محفظة بنية وُجدت في شارع عمر المختار',
    category: 'محفظة',
    color: 'بني',
    brand: null,
    description: 'محفظة جلدية بنية بخياطة بيضاء، وجدتها على مقعد بالشارع.',
    distinctive_features: ['خياطة بيضاء على الحواف', 'خدش قرب الزاوية', 'كبسة ذهبية'],
    area: 'غزة',
    date: '2026-11-13',
    image: wallet('#f0fdfa', true),
    contains_sensitive_info: false,
  },
  {
    ...base(8, 16),
    type: 'found',
    contact: demoContact(8),
    privateDetails: 'خلفية الشاشة صورة لبحر غزة وقت الغروب، ومكتوب داخل الغطاء بقلم أسود اسم "سارة".',
    title: 'هاتف أزرق مع ملصق قمر في سيارة أجرة',
    category: 'هاتف',
    color: 'أزرق',
    brand: 'سامسونج',
    description: 'سائق أجرة وجد هاتف سامسونج بغطاء أزرق على المقعد الخلفي.',
    distinctive_features: ['ملصق قمر أصفر على الغطاء', 'غطاء أزرق'],
    area: 'دير البلح',
    date: '2026-11-16',
    image: phone('#f0f9ff', 8),
    contains_sensitive_info: false,
  },
  {
    ...base(9, 14),
    type: 'found',
    contact: demoContact(9),
    privateDetails: 'بداخلها دفتر رياضيات عليه شعار جامعة الأقصى، وقلم أحمر، وشاحن هاتف أبيض.',
    title: 'حقيبة ظهر رمادية داكنة سحّابها مكسور',
    category: 'حقيبة',
    color: 'رمادي داكن',
    brand: null,
    description: 'حقيبة ظهر رمادية بدون شعار ظاهر، سحّاب الجيب الأمامي مكسور، وجدتها قرب الشاطئ.',
    distinctive_features: ['سحّاب الجيب الأمامي مكسور', 'لا يوجد شعار ظاهر'],
    area: 'خان يونس',
    date: '2026-11-14',
    image: backpack('#f8fafc', '#4b5563', false, true),
    contains_sensitive_info: false,
  },
  {
    ...base(10, 19),
    type: 'found',
    contact: demoContact(10),
    privateDetails: 'الاسم الأول لصاحب البطاقة يبدأ بحرف الميم، وتاريخ الميلاد في شهر آذار.',
    title: 'بطاقة هوية وُجدت قرب الخيام',
    category: 'أوراق ثبوتية',
    color: 'أخضر وأبيض',
    brand: null,
    description: 'بطاقة هوية.',
    distinctive_features: ['داخل غلاف بلاستيكي شفاف'],
    area: 'المواصي',
    date: '2026-11-19',
    image: idCard,
    contains_sensitive_info: true,
  },
]
