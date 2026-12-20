/**
 * Shiraz 3D Landmark Catalog & Camera Waypoints (15 Iconic Shiraz Attractions)
 * Complete Persian (Farsi) historical metadata, coordinates, and bespoke SVG artwork.
 */

export const OVERVIEW_VIEW = {
  id: 'overview',
  title: 'نمای کلی شیراز',
  subtitle: 'نیم‌کره بزرگ مینیاتوری شهر شعر و بهار نارنج',
  era: 'نمای پانوراما • ۱۵ جاذبه',
  swatch: '#f0c45d',
  cameraPos: [0, 41, 66],
  targetPos: [0, 1.0, 0],
};

function computePlazaPlacement(x, y, z, { dist = 9.2, height = 5.3, rightBias = 2.8, targetY = 1.65 } = {}) {
  const len = Math.hypot(x, z) || 1;
  const fx = -x / len;
  const fz = -z / len;
  const rotationY = Math.atan2(fx, fz);
  const rx = fz;
  const rz = -fx;
  return {
    position: [x, y, z],
    rotationY,
    pinOffset: [0, 4.7, 0],
    cameraPos: [
      Number((x + fx * dist + rx * rightBias).toFixed(2)),
      Number((y + height).toFixed(2)),
      Number((z + fz * dist + rz * rightBias).toFixed(2)),
    ],
    targetPos: [x, targetY, z],
  };
}

export const LANDMARKS = [
  {
    id: 'persepolis',
    category: 'heritage',
    orderLabel: '۱ از ۱۵',
    title: 'تخت جمشید',
    subtitle: 'پایتخت آیینی شاهنشاهی هخامنشی',
    era: '۵۱۸ پیش از میلاد • هخامنشی',
    swatch: '#e9d1aa',
    ...computePlazaPlacement(0, 0.85, -25.8, { dist: 10.8, height: 6.3, rightBias: 8.5, targetY: 2.3 }),
    pinOffset: [0, 5.6, 0],
    quote: '«بنا کردم این کاخ‌های باشکوه را تا دروازه همه ملت‌ها گواه دوستی و هنر باشد.»',
    description:
      'تخت جمشید در دامنه کوه رحمت، باشکوه‌ترین یادگار معماری ایران باستان است. پلکان دوطرفه آپادانا، ستون‌های سنگی بلند با سرستون‌های گاو و هما، و نقش‌برجسته‌های نوروزی ملل، شکوه مهندسی و هنر هخامنشی را در دل سنگ جاودانه کرده‌اند.',
    hours: 'همه‌روزه ۸:۰۰ تا ۱۸:۳۰',
    bestTime: 'صبح یا نزدیک غروب؛ هنگام تابش مایل روی ستون‌ها',
    feature: 'ستون‌های شیاردار سنگی و پلکان آیینی دوطرفه',
    caption: 'کاخ سنگی تخت جمشید (پارسه) با ستون‌ها و نقش‌برجسته‌های هخامنشی',
    photos: [
      { src: './assets/landmarks/persepolis.jpg', caption: 'نمای عمومی کاخ‌های سنگی تخت جمشید (پارسه)' },
      { src: './assets/landmarks/persepolis-2.jpg', caption: 'سنگ‌نگاره‌های پله‌های کاخ آپادانا و سربازان هخامنشی در تخت جمشید' },
      { src: './assets/landmarks/persepolis-3.jpg', caption: 'بقایای کاخ تچر (کاخ اختصاصی داریوش بزرگ) در تخت جمشید' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#2c4e73"/>
        <circle cx="490" cy="96" r="38" fill="#fff3d6" opacity="0.82"/>
        <rect x="70" y="250" width="500" height="65" rx="4" fill="#8f6841"/>
        <path d="M120 250 L230 250 L205 315 L95 315 Z" fill="#b4885a"/>
        <path d="M520 250 L410 250 L435 315 L545 315 Z" fill="#b4885a"/>
        <g fill="#f1d9b5">
          <rect x="145" y="102" width="22" height="148" rx="3"/>
          <rect x="215" y="90" width="22" height="160" rx="3"/>
          <rect x="285" y="114" width="22" height="136" rx="3"/>
          <rect x="355" y="92" width="22" height="158" rx="3"/>
          <rect x="425" y="106" width="22" height="144" rx="3"/>
          <rect x="485" y="138" width="20" height="112" rx="3"/>
        </g>
        <rect x="205" y="70" width="184" height="14" rx="2" fill="#d9b280"/>
        <rect x="0" y="315" width="640" height="45" fill="#1e1726"/>
      </svg>
    `,
  },
  {
    id: 'quran-gate',
    category: 'heritage',
    orderLabel: '۲ از ۱۵',
    title: 'دروازه قرآن',
    subtitle: 'دروازه تاریخی ورود به شهر راز در تنگ الله‌اکبر',
    era: 'دوره دیلمیان و زندیه • بازسازی ۱۳۲۸',
    swatch: '#5be3d6',
    ...computePlazaPlacement(15.8, 0.3, -21.7, { dist: 9.4, height: 5.5, rightBias: 3.2, targetY: 1.8 }),
    pinOffset: [0, 4.9, 0],
    quote: '«هر که از دروازه قرآن شیراز گذر کند، زیر سایه رحمت و عطر بهار نارنج به شهر وارد می‌شود.»',
    description:
      'دروازه قرآن در تنگ الله‌اکبر و میان کوه‌های باباکوهی و چهل‌مقام، نخستین پیشوازگر مسافران شیراز است. این بنا با طاق قوسی بلند، کاشی‌کاری‌های معرق فیروزه‌ای و کتیبه‌های قرآنی، به دستور عضدالدوله دیلمی بنا و در دوران کریمخان زند بازسازی شد.',
    hours: 'بازدید آزاد در تمام ساعات شبانه‌روز',
    bestTime: 'شب‌هنگام با نورپردازی فیروزه‌ای طاق در دل کوه',
    feature: 'طاق قوسی سنگی-آجری و کاشی‌کاری کتیبه‌های قرآنی',
    caption: 'دروازه قرآن شیراز در میان تنگه کوهستانی ورودی شمال‌شرقی شهر',
    photos: [
      { src: './assets/landmarks/quran-gate.jpg', caption: 'طاق تاریخی دروازه قرآن و تنگ الله‌اکبر' },
      { src: './assets/landmarks/quran-gate-2.jpg', caption: 'چشم‌انداز دروازه قرآن و شهر شیراز از تپه‌های تنگه' },
      { src: './assets/landmarks/quran-gate-3.jpg', caption: 'نورپردازی گرم و فیروزه‌ای دروازه قرآن هنگام غروب' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#183254"/>
        <path d="M0 290 L140 120 L250 290 Z" fill="#5e4b3c"/>
        <path d="M390 290 L500 115 L640 290 Z" fill="#5e4b3c"/>
        <rect x="195" y="108" width="250" height="182" rx="6" fill="#dec297"/>
        <rect x="210" y="118" width="220" height="34" fill="#2ec4b6" opacity="0.85"/>
        <path d="M265 290 L265 190 Q320 142 375 190 L375 290 Z" fill="#10213d"/>
        <rect x="0" y="290" width="640" height="70" fill="#1c2738"/>
      </svg>
    `,
  },
  {
    id: 'saadiyeh',
    category: 'sacred',
    orderLabel: '۳ از ۱۵',
    title: 'سعدیه',
    subtitle: 'رواق سپید، گنبد فیروزه‌ای و حوض ماهی جاودانه',
    era: '۱۳۳۱ خورشیدی • طراحی محسن فروغی',
    swatch: '#2ec4b6',
    ...computePlazaPlacement(24.6, 0.25, -10.8, { dist: 9.2, height: 5.4, rightBias: 3.0, targetY: 1.7 }),
    pinOffset: [0, 4.6, 0],
    quote: '«بنی‌آدم اعضای یک پیکرند / که در آفرینش ز یک گوهرند»',
    description:
      'آرامگاه سعدی شیرازی در دامنه کوه‌های شمال‌شرقی شیراز با ایوانی کشیده از ستون‌های سنگی تراورتن، گنبد کاشی‌کاری‌شده فیروزه‌ای و حوض ماهی هشت‌ضلعی زیرزمینی، ترکیبی کم‌نظیر از معماری اصیل ایرانی و طراوت آب قنات است.',
    hours: 'همه‌روزه ۸:۰۰ تا ۲۲:۰۰',
    bestTime: 'عصر و شب در کنار حوض ماهی و ایوان ستون‌دار',
    feature: 'ایوان ستون‌دار سپید، گنبد فیروزه‌ای و حوض ماهی کاریز',
    caption: 'سعدیه شیراز با ایوان ستون‌دار و گنبد فیروزه‌ای در میان باغ',
    photos: [
      { src: './assets/landmarks/saadiyeh.jpg', caption: 'ایوان سپید ستون‌دار و گنبد فیروزه‌ای آرامگاه سعدی' },
      { src: './assets/landmarks/saadiyeh-2.jpg', caption: 'نمای باغ مصفا و رواق سعدیه شیراز' },
      { src: './assets/landmarks/saadiyeh-3.jpg', caption: 'حیاط سرسبز و آب‌نمای پیرامون بارگاه سعدی' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#214669"/>
        <path d="M245 135 Q320 50 395 135 Z" fill="#2ec4b6"/>
        <rect x="135" y="135" width="370" height="125" rx="4" fill="#efe6d5"/>
        <g fill="#f7f1e5">
          <rect x="155" y="150" width="18" height="110"/>
          <rect x="210" y="150" width="18" height="110"/>
          <rect x="265" y="150" width="18" height="110"/>
          <rect x="357" y="150" width="18" height="110"/>
          <rect x="412" y="150" width="18" height="110"/>
          <rect x="467" y="150" width="18" height="110"/>
        </g>
        <rect x="0" y="260" width="640" height="100" fill="#244a3f"/>
        <ellipse cx="320" cy="310" rx="110" ry="26" fill="#2ec4b6" opacity="0.8"/>
      </svg>
    `,
  },
  {
    id: 'delgosha-garden',
    category: 'garden',
    orderLabel: '۴ از ۱۵',
    title: 'باغ دلگشا',
    subtitle: 'کوشک سه‌طبقه صفوی-قاجاری در میان باغ‌های نارنج',
    era: 'دوره ساسانی تا قاجار',
    swatch: '#46c98c',
    ...computePlazaPlacement(24.8, 0.25, 10.4, { dist: 9.2, height: 5.4, rightBias: 3.0, targetY: 1.6 }),
    pinOffset: [0, 4.7, 0],
    quote: '«باغ دلگشا نفس تازه شرق شیراز است؛ با نهر زلال، کوشک آینه‌کاری و شکوفه‌های نارنج.»',
    description:
      'باغ دلگشا در همسایگی آرامگاه سعدی یکی از کهن‌ترین باغ‌های شیراز است که آب قنات سعدیه از میان حوض و جوی‌های آن می‌گذرد. کوشک سه‌طبقه این باغ با ایوان ستون‌دار، سقف‌های چوبی نقاشی‌شده و درختان پرتقال و نارنج جلوه‌ای بی‌همتا دارد.',
    hours: 'همه‌روزه ۸:۰۰ تا ۲۱:۰۰',
    bestTime: 'صبح و اردیبهشت‌ماه؛ زمان اوج عطر بهار نارنج',
    feature: 'کوشک سه‌طبقه مرکزی، جوی آب روان و نارنجستان',
    caption: 'عمارت سه‌طبقه باغ دلگشا با جوی آب و درختان نارنج',
    photos: [
      { src: './assets/landmarks/delgosha-garden.jpg', caption: 'کوشک سه‌طبقه باغ دلگشا و حوض مقابل عمارت' },
      { src: './assets/landmarks/delgosha-garden-2.jpg', caption: 'باغستان نارنج و درختان کهن‌سال باغ دلگشا' },
      { src: './assets/landmarks/delgosha-garden-3.jpg', caption: 'نمای معماری قاجاری و ایوان باغ دلگشا' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#234b66"/>
        <rect x="190" y="88" width="260" height="150" rx="4" fill="#ebd4ae"/>
        <rect x="245" y="64" width="150" height="38" rx="4" fill="#2ec4b6"/>
        <rect x="275" y="128" width="90" height="110" fill="#173459"/>
        <circle cx="110" cy="185" r="46" fill="#226847"/>
        <circle cx="530" cy="185" r="46" fill="#226847"/>
        <rect x="0" y="238" width="640" height="122" fill="#295240"/>
        <rect x="285" y="238" width="70" height="122" fill="#2ec4b6" opacity="0.82"/>
      </svg>
    `,
  },
  {
    id: 'jahan-nama-garden',
    category: 'garden',
    orderLabel: '۱۳ از ۱۵',
    title: 'باغ جهان‌نما',
    subtitle: 'کهن‌ترین باغ شیراز با کوشک هشت‌ضلعی و طرح چهارباغ',
    era: 'دوره آل اینجو و زندیه',
    swatch: '#1fb5a3',
    ...computePlazaPlacement(9.6, 0.25, -9.6, { dist: 8.6, height: 5.1, rightBias: 2.8, targetY: 1.5 }),
    pinOffset: [0, 4.4, 0],
    quote: '«چهار جوی آب و کوشکی هشت‌بر در دل سبزترین خاطره تاریخی شیراز.»',
    description:
      'باغ جهان‌نما از قدیمی‌ترین باغ‌های شیراز در نزدیکی حافظیه است که در دوران کریمخان زند مرمت و به سبک چهارباغ آراسته شد. کوشک هشت‌ضلعی آجری-کاشی در مرکز باغ و چهار خیابان درختکاری‌شده با جوی‌های فیروزه‌ای، هندسه ناب باغ ایرانی را نمایش می‌دهد.',
    hours: 'همه‌روزه ۸:۰۰ تا ۲۰:۳۰',
    bestTime: 'عصرهای بهاری در سایه سروها',
    feature: 'کوشک هشت‌ضلعی مرکزی و هندسه متقارن چهارباغ',
    caption: 'کوشک هشت‌ضلعی باغ جهان‌نما در تقاطع چهار جوی آب',
    photos: [
      { src: './assets/landmarks/jahan-nama-garden.jpg', caption: 'کوشک مرکزی هشت‌ضلعی در باغ جهان‌نما' },
      { src: './assets/landmarks/jahan-nama-garden-2.jpg', caption: 'نمای چهارباغ، سروها و حوض باغ جهان‌نما' },
      { src: './assets/landmarks/jahan-nama-garden-3.jpg', caption: 'فضای سبز و ایوان آجری کهن‌ترین باغ شیراز' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#1f415e"/>
        <rect x="0" y="220" width="640" height="140" fill="#26503e"/>
        <polygon points="240,120 400,120 430,225 210,225" fill="#cf8659"/>
        <path d="M250 120 Q320 75 390 120 Z" fill="#2ec4b6"/>
        <path d="M295 225 L295 162 Q320 138 345 162 L345 225 Z" fill="#182742"/>
        <rect x="295" y="225" width="50" height="135" fill="#2ec4b6" opacity="0.82"/>
      </svg>
    `,
  },
  {
    id: 'nasir-al-mulk',
    category: 'sacred',
    orderLabel: '۱۴ از ۱۵',
    title: 'مسجد نصیرالملک',
    subtitle: 'مسجد صورتی شیراز با سمفونی نورهای رنگین‌کمانی بر فرش ایرانی',
    era: '۱۲۹۳ هجری قمری • قاجار',
    swatch: '#eb93a9',
    ...computePlazaPlacement(9.6, 0.25, 9.6, { dist: 8.8, height: 4.8, rightBias: 3.1, targetY: 1.6 }),
    pinOffset: [0, 4.4, 0],
    quote: '«در شبستان صورتی، آفتاب از ارسی‌های هفت‌رنگ می‌گذرد و بر تاروپود قالی نماز می‌خواند.»',
    description:
      'مسجد نصیرالملک در محله گودعربان شیراز به واسطه کاشی‌های صورتی، طاق‌های مقرنس‌کاری‌شده و به‌ویژه شبستان غربی با پنجره‌های ارسی شیشه‌رنگی شهرت جهانی دارد. بامدادها پرتو خورشید نقش‌مایه‌های رنگارنگی روی فرش‌های اصیل ایرانی می‌تاباند.',
    hours: 'همه‌روزه ۷:۳۰ تا ۱۷:۰۰',
    bestTime: 'صبح زود (۸:۰۰ تا ۱۰:۳۰) برای اوج رقص نور در شبستان',
    feature: 'پنجره‌های ارسی هفت‌رنگ و ستون‌های سنگی مارپیچ',
    caption: 'شبستان رنگارنگ مسجد نصیرالملک با پرتوهای نور بر قالی ایرانی',
    photos: [
      { src: './assets/landmarks/nasir-al-mulk.jpg', caption: 'شبستان غربی مسجد نصیرالملک با نورهای رنگین‌کمانی' },
      { src: './assets/landmarks/nasir-al-mulk-2.jpg', caption: 'حیاط، حوض آیینه‌ای و گلدسته‌های کاشی‌کاری مسجد صورتی' },
      { src: './assets/landmarks/nasir-al-mulk-3.jpg', caption: 'کاشی‌کاری صورتی و طاق‌های مقرنس‌کاری‌شده مسجد نصیرالملک' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#1b142d"/>
        <rect x="0" y="210" width="640" height="150" fill="#6b1d37"/>
        <path d="M90 210 L90 105 Q140 42 190 105 L190 210 Z" fill="#eb5e7d" opacity="0.88"/>
        <path d="M240 210 L240 90 Q315 24 390 90 L390 210 Z" fill="#2ec4b6" opacity="0.88"/>
        <path d="M440 210 L440 105 Q490 42 540 105 L540 210 Z" fill="#f4c552" opacity="0.88"/>
        <polygon points="105,210 175,210 290,360 120,360" fill="#ff5d8f" opacity="0.34"/>
        <polygon points="255,210 375,210 470,360 295,360" fill="#2ec4b6" opacity="0.34"/>
        <polygon points="450,210 525,210 615,360 475,360" fill="#f7d060" opacity="0.35"/>
        <rect x="195" y="75" width="26" height="160" rx="6" fill="#e7cfa8"/>
        <rect x="405" y="75" width="26" height="160" rx="6" fill="#e7cfa8"/>
      </svg>
    `,
  },
  {
    id: 'narenjestan',
    category: 'garden',
    orderLabel: '۵ از ۱۵',
    title: 'نارنجستان قوام',
    subtitle: 'باغ-عمارت قاجاری با ایوان آینه‌کاری و عطر نارنج',
    era: '۱۲۹۵ هجری قمری • دوره قاجار',
    swatch: '#f48c25',
    ...computePlazaPlacement(17.2, 0.25, 20.5, { dist: 9.0, height: 5.0, rightBias: 2.8, targetY: 1.5 }),
    pinOffset: [0, 4.3, 0],
    quote: '«در حیاط نارنجستان، انعکاس آینه‌کاری ایوان در حوض فیروزه‌ای و سایه درختان نارنج جان را تازه می‌کند.»',
    description:
      'باغ نارنجستان قوام با ایوان آینه‌کاری‌شده درخشان، سقف‌های نقاشی‌شده چوبی، کاشی‌کاری‌های هفت‌رنگ و حیاطی آراسته به درختان کهن‌سال نارنج و حوض آب، یکی از ظریف‌ترین خانه‌باغ‌های تاریخی شیراز است.',
    hours: 'همه‌روزه ۸:۰۰ تا ۱۹:۳۰',
    bestTime: 'بهار هنگام شکوفایی نارنج و صبح‌های آفتابی',
    feature: 'ایوان آینه‌کاری، سقف نقاشی و حیاط درختان نارنج',
    caption: 'ایوان آینه‌کاری و حیاط پر از نارنج در عمارت نارنجستان قوام',
    photos: [
      { src: './assets/landmarks/narenjestan.jpg', caption: 'نمای بیرونی عمارت و حیاط نارنجستان قوام' },
      { src: './assets/landmarks/narenjestan-2.jpg', caption: 'پنجره‌های ارسی شیشه‌رنگی و تالار داخلی نارنجستان' },
      { src: './assets/landmarks/narenjestan-3.jpg', caption: 'باغچه نارنج، نخل‌ها و حوض مرکزی حیاط قوام' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#1e3c5c"/>
        <rect x="120" y="95" width="400" height="145" rx="4" fill="#dfbe92"/>
        <rect x="245" y="108" width="150" height="132" fill="#d9eef7" opacity="0.88"/>
        <circle cx="95" cy="185" r="44" fill="#236b4a"/>
        <circle cx="545" cy="185" r="44" fill="#236b4a"/>
        <rect x="0" y="240" width="640" height="120" fill="#2c4e43"/>
        <rect x="220" y="265" width="200" height="60" rx="8" fill="#2ec4b6" opacity="0.85"/>
      </svg>
    `,
  },
  {
    id: 'zinat-ol-molk',
    category: 'garden',
    orderLabel: '۶ از ۱۵',
    title: 'خانه زینت‌الملک',
    subtitle: 'عمارت قاجاری با کاشی‌کاری هفت‌رنگ و پیشانی هلالی',
    era: '۱۲۹۰ تا ۱۳۰۲ هجری قمری • قاجار',
    swatch: '#e87fa0',
    ...computePlazaPlacement(6.2, 0.25, 26.0, { dist: 9.0, height: 4.9, rightBias: 2.6, targetY: 1.5 }),
    pinOffset: [0, 4.3, 0],
    quote: '«در پس دیوارهای آجری زینت‌الملک، حیاطی پر از کاشی‌های گل‌ومرغ و پنجره‌های رنگی پنهان است.»',
    description:
      'خانه تاریخی زینت‌الملک در مجاورت نارنجستان قوام با پیشانی هلالی‌شکل کاشی‌کاری‌شده، حیاط باصفای پوشیده از باغچه‌های نارنج و حوض سنگی و همچنین تالار زیرزمینی مجسمه‌های مشاهیر فارس، نگین معماری مسکونی دوره قاجار در شیراز است.',
    hours: 'همه‌روزه ۸:۳۰ تا ۱۹:۳۰',
    bestTime: 'صبح و عصر؛ تماشای بازتاب کاشی‌ها در حوض حیاط',
    feature: 'پیشانی هلالی کاشی هفت‌رنگ و پنجره‌های ارسی قاجاری',
    caption: 'عمارت زینت‌الملک قوامی با پیشانی کاشی‌کاری‌شده و حوض حیاط',
    photos: [
      { src: './assets/landmarks/zinat-ol-molk.jpg', caption: 'نمای خانه زینت‌الملک با کاشی‌کاری هفت‌رنگ قاجاری' },
      { src: './assets/landmarks/zinat-ol-molk-2.jpg', caption: 'مسیر باغچه و جوی آب عمارت تاریخی خاندان قوام' },
      { src: './assets/landmarks/zinat-ol-molk-3.jpg', caption: 'سنتوری هلالی کاشی‌کاری‌شده و حیاط مجموعه قوام' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#213c5e"/>
        <rect x="130" y="108" width="380" height="132" rx="4" fill="#d9966e"/>
        <path d="M245 108 Q320 55 395 108 Z" fill="#2ec4b6"/>
        <rect x="220" y="138" width="44" height="72" rx="6" fill="#eb5e7d" opacity="0.88"/>
        <rect x="298" y="138" width="44" height="72" rx="6" fill="#f0c45d" opacity="0.88"/>
        <rect x="376" y="138" width="44" height="72" rx="6" fill="#2ec4b6" opacity="0.88"/>
        <rect x="0" y="240" width="640" height="120" fill="#27473c"/>
        <ellipse cx="320" cy="296" rx="95" ry="26" fill="#2ec4b6" opacity="0.85"/>
      </svg>
    `,
  },
  {
    id: 'hafezieh',
    category: 'sacred',
    orderLabel: '۷ از ۱۵',
    title: 'حافظیه',
    subtitle: 'میعادگاه عشق، غزل و سروهای همیشه سبز',
    era: '۱۳۱۶ خورشیدی • طراحی آندره گدار',
    swatch: '#2ec4b6',
    ...computePlazaPlacement(-6.2, 0.25, 26.0, { dist: 9.2, height: 5.2, rightBias: 2.6, targetY: 1.7 }),
    pinOffset: [0, 4.7, 0],
    quote: '«به بوی زلف تو گر جان به باد رفت چه شد / هزار جان گرامی فدای جانانه»',
    description:
      'آرامگاه خواجه شمس‌الدین محمد حافظ شیرازی در میان باغ مصفای گلستان و عطر بهار نارنج آرمیده است. گنبد مسین هشت‌ضلعی به شکل کلاه درویشان با کاشی‌کاری معرق فیروزه‌ای و لاجوردی بر فراز هشت ستون سنگی، نماد جاودانه فرهنگ و ادب شیراز است.',
    hours: 'همه‌روزه ۸:۰۰ تا ۲۲:۳۰',
    bestTime: 'شب‌هنگام؛ زیر نور گرم گنبد و نوای غزل‌خوانی',
    feature: 'گنبد کلاه‌فرنگی هشت‌ضلعی با کاشی‌کاری معرق',
    caption: 'بارگاه هشت‌ستونی حافظیه در میان سروهای شیراز و گلستان بهار نارنج',
    photos: [
      { src: './assets/landmarks/hafezieh.jpg', caption: 'سنگ مزار حافظ و سایبان هشت‌ستونی در باغ گلستان' },
      { src: './assets/landmarks/hafezieh-2.jpg', caption: 'نمای شبانه زیر سقف معرق فیروزه‌ای و آسمان پرستاره حافظیه' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#173054"/>
        <path d="M95 270 Q118 115 130 95 Q142 115 165 270 Z" fill="#184e4a"/>
        <path d="M475 270 Q498 115 510 95 Q522 115 545 270 Z" fill="#184e4a"/>
        <path d="M210 142 Q320 55 430 142 Z" fill="#2ec4b6"/>
        <rect x="200" y="140" width="240" height="14" rx="4" fill="#e9d1aa"/>
        <g fill="#f5e6cc">
          <rect x="224" y="154" width="12" height="92"/>
          <rect x="276" y="154" width="12" height="92"/>
          <rect x="352" y="154" width="12" height="92"/>
          <rect x="404" y="154" width="12" height="92"/>
        </g>
        <rect x="165" y="246" width="310" height="24" rx="3" fill="#cfa474"/>
        <rect x="220" y="286" width="200" height="50" rx="6" fill="#18a999" opacity="0.65"/>
      </svg>
    `,
  },
  {
    id: 'shah-cheragh',
    category: 'sacred',
    orderLabel: '۱۵ از ۱۵',
    title: 'شاهچراغ',
    subtitle: 'گنبد زرین-فیروزه‌ای، گلدسته‌ها و ایوان آینه‌کاری',
    era: 'سده ششم تا چهاردهم قمری',
    swatch: '#f0c45d',
    ...computePlazaPlacement(-9.6, 0.25, 9.6, { dist: 9.6, height: 5.8, rightBias: 3.2, targetY: 2.2 }),
    pinOffset: [0, 6.2, 0],
    quote: '«گنبد فیروزه‌ای و آینه‌کاری‌های درخشان آستان احمدی، قلب معنوی شیراز را روشن نگاه داشته‌اند.»',
    description:
      'آستان مقدس حضرت احمد بن موسی (شاهچراغ) باشکوه‌ترین بنای مذهبی جنوب ایران در بافت تاریخی شیراز است. گنبد بلند با کاشی‌کاری معرق و طلاکاری، دو گلدسته کاشی‌کاری‌شده، ایوان آینه‌کاری درخشان و صحن وسیع با حوض مرکزی از شاخصه‌های بی‌بدیل آن هستند.',
    hours: 'شبانه روزی (موزه ۸:۰۰ تا ۲۰:۰۰)',
    bestTime: 'شب‌هنگام؛ تلالو نور بر گنبد و آینه‌کاری ایوان',
    feature: 'گنبد عظیم فیروزه‌ای-زرین، دو گلدسته و ایوان آینه‌کاری',
    caption: 'حرم شاهچراغ با گنبد بزرگ، گلدسته‌های بلند و صحن حوض مرکزی',
    photos: [
      { src: './assets/landmarks/shah-cheragh.jpg', caption: 'نمای کلی گنبد، گلدسته‌ها و صحن آستان شاهچراغ' },
      { src: './assets/landmarks/shah-cheragh-2.jpg', caption: 'سقف و قوس‌های کاشی‌کاری هندسی حرم شاهچراغ' },
      { src: './assets/landmarks/shah-cheragh-3.jpg', caption: 'صحن وسیع، حوض مرکزی و گنبد آستان احمدی' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#102242"/>
        <rect x="165" y="90" width="26" height="175" fill="#2ec4b6"/>
        <rect x="449" y="90" width="26" height="175" fill="#2ec4b6"/>
        <circle cx="178" cy="82" r="14" fill="#f0c45d"/>
        <circle cx="462" cy="82" r="14" fill="#f0c45d"/>
        <path d="M235 160 Q320 40 405 160 Z" fill="#2ec4b6"/>
        <path d="M275 160 Q320 70 365 160 Z" fill="#f0c45d" opacity="0.72"/>
        <rect x="195" y="160" width="250" height="105" fill="#dfbe92"/>
        <rect x="275" y="175" width="90" height="90" fill="#c9ecff" opacity="0.82"/>
        <rect x="0" y="265" width="640" height="95" fill="#22354d"/>
        <ellipse cx="320" cy="312" rx="115" ry="26" fill="#2ec4b6" opacity="0.85"/>
      </svg>
    `,
  },
  {
    id: 'afif-abad-garden',
    category: 'garden',
    orderLabel: '۸ از ۱۵',
    title: 'باغ عفیف‌آباد',
    subtitle: 'کاخ‌موزه با ایوان ستون‌دار بلند و استخر بزرگ',
    era: '۱۲۸۴ هجری قمری • قاجار',
    swatch: '#d9b280',
    ...computePlazaPlacement(-17.2, 0.25, 20.5, { dist: 9.6, height: 5.5, rightBias: 3.0, targetY: 1.8 }),
    pinOffset: [0, 4.9, 0],
    quote: '«باغ گلشن با کاخ دوطبقه و ایوان ستون‌دارش، پیوند شکوه هخامنشی و ظرافت قاجاری است.»',
    description:
      'باغ عفیف‌آباد از وسیع‌ترین باغ‌های تاریخی شیراز است. عمارت دوطبقه آن با چهار ستون بلند با سرستون‌های برگرفته از تخت جمشید، سنتوری کاشی‌کاری‌شده تاجگذاری و حوض بزرگ مستطیلی در برابرش، یکی از باصلابت‌ترین مناظر شیراز را می‌سازد.',
    hours: 'همه‌روزه ۸:۳۰ تا ۱۹:۳۰',
    bestTime: 'عصر هنگام و سایه‌روشن ستون‌ها در آب استخر',
    feature: 'ایوان چهارستونی بلند، سنتوری کاشی‌کاری و استخر بزرگ',
    caption: 'کاخ دوطبقه باغ عفیف‌آباد با ستون‌های بلند و استخر مرکزی',
    photos: [
      { src: './assets/landmarks/afif-abad-garden.jpg', caption: 'نمای کاخ‌موزه باغ عفیف‌آباد و استخر بزرگ مقابل آن' },
      { src: './assets/landmarks/afif-abad-garden-2.jpg', caption: 'ایوان ستون‌دار و سنتوری کاشی‌کاری باغ گلشن (عفیف‌آباد)' },
      { src: './assets/landmarks/afif-abad-garden-3.jpg', caption: 'محوطه درختکاری و گردشگاه باغ تاریخی عفیف‌آباد' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#224468"/>
        <rect x="140" y="102" width="360" height="128" rx="4" fill="#ebd5b3"/>
        <path d="M235 102 Q320 55 405 102 Z" fill="#2ec4b6"/>
        <g fill="#f5e6cc">
          <rect x="245" y="112" width="16" height="118"/>
          <rect x="292" y="112" width="16" height="118"/>
          <rect x="332" y="112" width="16" height="118"/>
          <rect x="379" y="112" width="16" height="118"/>
        </g>
        <rect x="0" y="230" width="640" height="130" fill="#295240"/>
        <rect x="190" y="255" width="260" height="75" rx="6" fill="#2ec4b6" opacity="0.82"/>
      </svg>
    `,
  },
  {
    id: 'eram-garden',
    category: 'garden',
    orderLabel: '۹ از ۱۵',
    title: 'باغ ارم',
    subtitle: 'نگین باغ‌های ایرانی و زیستگاه سرو ناز',
    era: 'ثبت جهانی یونسکو • دوره قاجار و سلجوقی',
    swatch: '#3bbf9c',
    ...computePlazaPlacement(-24.8, 0.25, 10.4, { dist: 9.5, height: 5.4, rightBias: 3.0, targetY: 1.5 }),
    pinOffset: [0, 4.7, 0],
    quote: '«باغ ارم آیینه بهشت ایرانی است؛ جایی که آب روان، سرو بلند و عطر نارنج به هم می‌آمیزند.»',
    description:
      'باغ گیاه‌شناسی ارم با عمارت سه‌طبقه منقوش، پیشانی هلالی‌شکل کاشی‌کاری‌شده و حوض آینه‌گون مقابلش، یکی از زیباترین نمونه‌های باغ‌سازی ایرانی در فهرست میراث جهانی یونسکو است.',
    hours: 'همه‌روزه ۸:۰۰ تا ۲۰:۰۰',
    bestTime: 'اواخر بهار و عصر هنگام؛ زمان شکوفایی بهار نارنج',
    feature: 'حوض آیینه‌ای مرکزی و عمارت سه‌طبقه کاشی‌کاری',
    caption: 'عمارت باغ ارم با حوض مرکزی و خیابان سروهای سربلند شیراز',
    photos: [
      { src: './assets/landmarks/eram-garden.jpg', caption: 'عمارت سه‌طبقه باغ ارم و بازتاب آن در حوض آیینه‌ای' },
      { src: './assets/landmarks/eram-garden-2.jpg', caption: 'خیابان سروهای ناز و باغ گیاه‌شناسی ارم' },
      { src: './assets/landmarks/eram-garden-3.jpg', caption: 'نمای سنتوری هلالی و ایوان کاشی‌کاری‌شده باغ ارم' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#284c6b"/>
        <rect x="170" y="110" width="300" height="110" rx="4" fill="#f1d9b5"/>
        <path d="M240 110 Q320 55 400 110 Z" fill="#2ec4b6"/>
        <path d="M275 220 L275 135 Q320 100 365 135 L365 220 Z" fill="#163360"/>
        <path d="M70 250 Q92 85 104 60 Q116 85 138 250 Z" fill="#11463c"/>
        <path d="M502 250 Q524 85 536 60 Q548 85 570 250 Z" fill="#11463c"/>
        <rect x="0" y="220" width="640" height="140" fill="#2c5342"/>
        <polygon points="245,225 395,225 465,355 175,355" fill="#2ec4b6" opacity="0.82"/>
      </svg>
    `,
  },
  {
    id: 'shapouri-mansion',
    category: 'garden',
    orderLabel: '۱۰ از ۱۵',
    title: 'عمارت شاپوری',
    subtitle: 'باغ‌عمارت خاطره‌انگیز با بالکن نیم‌دایره‌ای و پلکان دوقلو',
    era: '۱۳۱۰ خورشیدی • پهلوی اول',
    swatch: '#f2b880',
    ...computePlazaPlacement(-24.6, 0.25, -10.8, { dist: 9.2, height: 5.0, rightBias: 2.8, targetY: 2.15 }),
    pinOffset: [0, 5.1, 0],
    quote: '«در ایوان نیم‌دایره‌ای عمارت شاپوری، نسیم بهار نارنج از میان باغ و حوض روبرو می‌وزد.»',
    description:
      'عمارت و باغ شاپوری در بافت قدیمی انوری شیراز، با ایوان ستون‌دار نیم‌دایره‌ای، پلکان قرینه باشکوه و حوض چهارگوش در میان درختان نارنج، پیوند دلنشینی میان معماری سنتی شیراز و سبک معاصر برقرار کرده است.',
    hours: 'همه‌روزه ۹:۰۰ تا ۲۲:۰۰',
    bestTime: 'بعدازظهر و شب؛ هنگام صرف چای و عطر باغ',
    feature: 'ایوان ستون‌دار نیم‌دایره‌ای و پلکان قرینه باغ',
    caption: 'عمارت شاپوری شیراز با بالکن نیم‌دایره‌ای و حوض باغ',
    photos: [
      { src: './assets/landmarks/shapouri-mansion.jpg', caption: 'ایوان نیم‌دایره‌ای و پلکان قرینه عمارت شاپوری' },
      { src: './assets/landmarks/shapouri-mansion-2.jpg', caption: 'چشم‌انداز باغ، حوض فیروزه‌ای و نمای کامل عمارت شاپوری' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#224262"/>
        <rect x="130" y="105" width="380" height="135" rx="6" fill="#eed7b8"/>
        <ellipse cx="320" cy="185" rx="95" ry="26" fill="#d3ab78"/>
        <g fill="#f7ebda">
          <rect x="240" y="122" width="12" height="62"/>
          <rect x="280" y="122" width="12" height="62"/>
          <rect x="348" y="122" width="12" height="62"/>
          <rect x="388" y="122" width="12" height="62"/>
        </g>
        <rect x="0" y="240" width="640" height="120" fill="#2c5342"/>
        <rect x="230" y="268" width="180" height="58" rx="6" fill="#2ec4b6" opacity="0.8"/>
      </svg>
    `,
  },
  {
    id: 'vakil-mosque',
    category: 'sacred',
    orderLabel: '۱۲ از ۱۵',
    title: 'مسجد وکیل',
    subtitle: 'شبستان چهل‌ستون سنگی مارپیچ و گنبدهای حمام زندیه',
    era: '۱۱۸۷ هجری قمری • دوره زندیه',
    swatch: '#2bb0a5',
    ...computePlazaPlacement(-9.6, 0.25, -9.6, { dist: 9.0, height: 5.4, rightBias: 3.1, targetY: 1.7 }),
    pinOffset: [0, 4.9, 0],
    quote: '«در شبستان چهل‌ستون وکیل، چهل‌وهشت ستون سنگی یکپارچه سقف آرامش زندیه را بر دوش کشیده‌اند.»',
    description:
      'مسجد وکیل در قلب مجموعه تاریخی زندیه با طاق ورودی بلند، دو گلدسته کاشی‌کاری‌شده، شبستان عظیم با ۴۸ ستون سنگی مارپیچ یک‌تکه و حوض سنگی حیاط، شاهکار معماری کریمخان زند است. در کنار آن حمام تاریخی وکیل با گنبدهای نورگیر و آهک‌بری‌های ظریف قرار دارد.',
    hours: 'همه‌روزه ۸:۰۰ تا ۲۰:۰۰',
    bestTime: 'صبح و بعدازظهر؛ سایه‌روشن ستون‌های مارپیچ شبستان',
    feature: 'شبستان ۴۸ ستون مارپیچ و گنبدهای نورگیر حمام وکیل',
    caption: 'مسجد وکیل با طاق ورودی دوگلدسته، شبستان ستون‌دار و حمام وکیل',
    photos: [
      { src: './assets/landmarks/vakil-mosque.jpg', caption: 'صحن، حوض سنگی و ایوان ورودی مسجد تاریخی وکیل' },
      { src: './assets/landmarks/vakil-mosque-2.jpg', caption: 'مقرنس‌کاری و کاشی‌کاری هفت‌رنگ زیر طاق مسجد وکیل' },
      { src: './assets/landmarks/vakil-mosque-3.jpg', caption: 'شبستان باشکوه ۴۸ ستون سنگی مارپیچ دوره زندیه' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#173457"/>
        <rect x="180" y="105" width="280" height="150" fill="#d99a6c"/>
        <rect x="260" y="95" width="120" height="160" fill="#2ec4b6" opacity="0.88"/>
        <rect x="245" y="65" width="22" height="55" fill="#f0c45d"/>
        <rect x="373" y="65" width="22" height="55" fill="#f0c45d"/>
        <path d="M285 255 L285 160 Q320 120 355 160 L355 255 Z" fill="#15243d"/>
        <rect x="0" y="255" width="640" height="105" fill="#20313d"/>
      </svg>
    `,
  },
  {
    id: 'arg-karim-khan',
    category: 'heritage',
    orderLabel: '۱۱ از ۱۵',
    title: 'ارگ کریمخان',
    subtitle: 'دژ آجری زندیه و تپش قلب تاریخ در شیراز',
    era: '۱۱۸۰ هجری قمری • دوره زندیه',
    swatch: '#d68255',
    ...computePlazaPlacement(-15.8, 0.25, -21.7, { dist: 9.8, height: 6.0, rightBias: 3.2, targetY: 1.8 }),
    pinOffset: [0, 5.0, 0],
    quote: '«به فرمان وکیل‌الرعایا، دژی از آجرهای نقش‌دار و بازاری طاق‌دار برای آسایش مردمان بنا شد.»',
    description:
      'ارگ کریمخان با دیوارهای بلند آجری، چهار برج استوانه‌ای کنگره‌دار و نقوش هندسی آجری خوشته‌چینی (و برج کج مشهورش در ضلع جنوب شرقی) یادگار شکوه دوره زندیه است. در همسایگی آن، گنبدهای طاق‌دار بازار وکیل با نورگیرهای دایره‌ای تپش زندگی اصیل شیرازی را زنده نگه داشته‌اند.',
    hours: 'همه‌روزه ۸:۳۰ تا ۲۰:۳۰',
    bestTime: 'عصر و شب؛ درخشش نورهای گرم بر بافت آجرهای زندیه',
    feature: 'چهار برج آجری هندسی‌نقش و گنبدهای بازار وکیل',
    caption: 'نمای دژ آجری ارگ کریمخان زند همراه با طاق‌های بازار وکیل',
    photos: [
      { src: './assets/landmarks/arg-karim-khan.jpg', caption: 'برج‌ها و باروی آجری ارگ کریمخان زند' },
      { src: './assets/landmarks/arg-karim-khan-2.jpg', caption: 'نمای جانبی دیوارها و نقوش آجری خوشته‌چینی ارگ' },
      { src: './assets/landmarks/arg-karim-khan-3.jpg', caption: 'طاق‌های قوسی آجری بازار سنتی وکیل در مجموعه زندیه' },
    ],
    svgArtwork: `
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#1c3659"/>
        <rect x="145" y="135" width="350" height="135" fill="#c7784e"/>
        <rect x="108" y="88" width="58" height="186" rx="10" fill="#b8663e"/>
        <rect x="474" y="88" width="58" height="186" rx="10" transform="rotate(2.2 503 260)" fill="#b8663e"/>
        <rect x="265" y="148" width="110" height="122" fill="#2ec4b6" opacity="0.88"/>
        <path d="M285 270 L285 185 Q320 150 355 185 L355 270 Z" fill="#18253f"/>
        <rect x="0" y="270" width="640" height="90" fill="#1b2b29"/>
      </svg>
    `,
  },
];

const SPIRAL_TOUR_ORDER = [
  'persepolis',
  'quran-gate',
  'saadiyeh',
  'delgosha-garden',
  'narenjestan',
  'zinat-ol-molk',
  'hafezieh',
  'afif-abad-garden',
  'eram-garden',
  'shapouri-mansion',
  'arg-karim-khan',
  'vakil-mosque',
  'jahan-nama-garden',
  'nasir-al-mulk',
  'shah-cheragh',
];

LANDMARKS.sort(
  (a, b) => SPIRAL_TOUR_ORDER.indexOf(a.id) - SPIRAL_TOUR_ORDER.indexOf(b.id)
);
