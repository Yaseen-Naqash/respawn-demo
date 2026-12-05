"use strict";
// Brand content and demo catalog. All values in this file are fictional.

const classData = [
  [
    "cyber-warrior",
    "CYBER WARRIOR",
    "جنگجوی سایبری",
    "#ff304a",
    "سامورایی کوچه‌های بارونی. خط‌های قرمز روی زره مشکی‌ش با ضربان شهر روشن می‌شن.",
  ],
  [
    "neon-mage",
    "NEON MAGE",
    "جادوگر نئون",
    "#bd79ff",
    "از دل داده‌ها الگو پیدا می‌کنه و با نور بنفش، شهر رو به یه هولوگرام زنده تبدیل می‌کنه.",
  ],
  [
    "bio-druid",
    "BIO DRUID",
    "نگهبان زیست‌فناوری",
    "#84d887",
    "روی پشت‌بوم‌های فراموش‌شده، ریشه‌ها و مدارها رو به هم وصل می‌کنه.",
  ],
  [
    "neon-hunter",
    "NEON HUNTER",
    "شکارچی نئون",
    "#54dddb",
    "از پشت نقاب فیروزه‌ای‌ش، رد نشونه‌های مخفی منطقه رو می‌گیره.",
  ],
  [
    "titan-guardian",
    "TITAN GUARDIAN",
    "محافظ تایتان",
    "#fac64a",
    "نگهبان طلایی ورودی شهره. با سپرهای نورانی‌ش از هم‌تیمی‌هاش محافظت می‌کنه.",
  ],
  [
    "tech-rogue",
    "TECH ROGUE",
    "مهندس سایبری",
    "#ff9156",
    "از قطعه‌های خراب، ربات‌های تازه برای محله می‌سازه.",
  ],
];
const stages = ["recruit", "advanced", "elite"];
const charImage = (c, s = 2) => `assets/characters/${classData[c][0]}-${stages[s]}.webp`;
const thresholds = [0, 200, 500, 1000, 2000, 3500, 5500, 8000, 11000, 15000];
const titles = [
  "Initiate",
  "Rookie",
  "Runner",
  "Operator",
  "Veteran",
  "Elite",
  "Champion",
  "Master",
  "Overlord",
  "Respawn Legend",
];
const existingPortraits = { 1: "recruit", 4: "advanced", 7: "elite" };

function hologramPortrait(classIndex, level) {
  const [classId] = classData[classIndex];
  const form = existingPortraits[level] ?? `level-${String(level).padStart(2, "0")}`;
  return `assets/characters/holograms/${classId}-${form}.webp`;
}
const cats = [
  "قهوه",
  "نوشیدنی گرم",
  "چای و دمنوش",
  "نوشیدنی سرد",
  "ماکتل",
  "میلک‌شیک",
  "آبمیوه طبیعی",
  "دسر",
  "اسنک",
  "غذا",
];
const catEn = [
  "COFFEE",
  "HOT DRINKS",
  "TEA & HERBS",
  "COLD DRINKS",
  "MOCKTAILS",
  "MILKSHAKES",
  "JUICES",
  "DESSERTS",
  "SNACKS",
  "FOOD",
];
const menuRows = `
اسپرسو|Espresso|85|دانه عربیکا و روبوستا
آمریکانو|Americano|110|اسپرسو، آب داغ
کاپوچینو|Cappuccino|150|اسپرسو، شیر و فوم مخملی
کارامل ماکیاتو|Caramel Macchiato|185|اسپرسو، شیر، وانیل و کارامل
هات چاکلت|Hot Chocolate|165|شکلات تلخ، شیر و کاکائو
شکلات سفید داغ|White Hot Chocolate|175|شکلات سفید، شیر و وانیل
ماچا لاته|Matcha Latte|195|ماچای ژاپنی و شیر
چای ماسالا|Masala Chai|155|چای سیاه، هل، زنجبیل و شیر
چای ایرانی|Persian Tea|70|چای لاهیجان و نبات
ارل گری|Earl Grey|90|چای سیاه و ترنج
دمنوش بابونه|Chamomile|95|گل بابونه و عسل
چای ترش|Hibiscus Tea|95|هیبیسکوس و لیمو
آیس لاته|Iced Latte|180|اسپرسو، شیر سرد و یخ
کلد برو|Cold Brew|170|عصاره سرد قهوه و یخ
آیس موکا|Iced Mocha|195|اسپرسو، شکلات و شیر سرد
اسپرسو تونیک|Espresso Tonic|190|اسپرسو، تونیک و لیمو
موهیتو|Mojito|160|لایم، نعنا، سودا و یخ
بلو لاگون|Blue Lagoon|185|سیروپ بلو کاراسائو، لیمو و سودا
بری فیز|Berry Fizz|185|توت‌فرنگی، تمشک و سودا
پشن کولر|Passion Cooler|205|پشن‌فروت، پرتقال و یخ
شیک شکلات|Chocolate Shake|215|بستنی و شکلات بلژیکی
شیک اورئو|Oreo Shake|230|بیسکویت اورئو، بستنی و شیر
شیک توت‌فرنگی|Strawberry Shake|220|توت‌فرنگی، شیر و بستنی
شیک پسته|Pistachio Shake|260|پسته، شیر و بستنی وانیلی
آب پرتقال|Orange Juice|145|پرتقال تازه
آب هندوانه|Watermelon Juice|120|هندوانه تازه و یخ
آب انار|Pomegranate Juice|170|انار تازه
آب هویج|Carrot Juice|125|هویج تازه
چیزکیک|Cheesecake|175|پنیر خامه‌ای، بیسکویت و سس توت
براونی|Brownie|150|شکلات تلخ، گردو و کره
تیرامیسو|Tiramisu|190|ماسکارپونه، اسپرسو و بیسکویت
کیک شکلاتی|Chocolate Cake|165|کاکائو، گاناش و خامه
سیب‌زمینی سرخ‌شده|French Fries|165|سیب‌زمینی، نمک و سس اختصاصی
حلقه پیاز|Onion Rings|160|پیاز سوخاری و دیپ
ناچو|Nachos|195|چیپس ذرت، سالسا و پنیر
نان سیر|Garlic Bread|150|باگت، سیر، کره و موزارلا
گیمینگ برگر|Gaming Burger|345|گوشت گریل، چدار و خیارشور
پنینی مرغ|Chicken Panini|290|مرغ گریل، ریحان و پنیر
پیتزا پپرونی|Pepperoni Pizza|360|پپرونی، موزارلا و سس گوجه
پاستا آلفردو|Alfredo Pasta|310|فتوچینی، مرغ، خامه و پارمزان`
  .trim()
  .split("\n");
const catalogImg = (i) => `assets/catalog/menu-${String(i + 1).padStart(2, "0")}.webp`;
const products = menuRows.map((row, i) => {
  const [name, en, cost, ingredients] = row.split("|");
  return {
    id: `p${i}`,
    name,
    en,
    cost: +cost * 1000,
    xp: +cost,
    ingredients,
    desc: [
      "وقتی سفارش بدی، تازه برات درستش می‌کنیم.",
      "پیشنهاد کافه برای یه استراحت کوتاه بین بازی‌ها.",
      "با دستور خودمون توی آشپزخونهٔ ریسپان درستش می‌کنیم.",
    ][i % 3],
    cat: Math.floor(i / 4),
    img: catalogImg(i),
    available: ![11, 23, 26].includes(i),
    popular: [2, 12, 17, 21, 28, 36].includes(i),
    fresh: [3, 15, 19, 30, 38].includes(i),
  };
});
const secrets = [
  "Red Protocol",
  "Black Ice",
  "Ghost Latte",
  "Overclock Espresso",
  "Neon Venom",
  "Cyber Phoenix",
  "Midnight Glitch",
  "Liquid Firewall",
  "Bio Reactor",
  "Legendary Mocha",
].map((en, i) => ({
  ...products[[18, 13, 12, 0, 16, 19, 15, 4, 6, 14][i]],
  id: "s" + i,
  img: "assets/catalog/secret-" + String(i + 1).padStart(2, "0") + ".webp",
  en,
  name: [
    "پروتکل سرخ",
    "یخ سیاه",
    "گوست لاته",
    "اسپرسوی اورکلاک",
    "زهر نئون",
    "ققنوس سایبری",
    "گلیچ نیمه‌شب",
    "دیوار آتش",
    "راکتور سبز",
    "موکای افسانه‌ای",
  ][i],
  available: true,
  cat: 10,
  cost: 180000 + i * 7000,
  xp: 180 + i * 7,
  gate: [
    ["level", 2],
    ["level", 4],
    ["quest", 1],
    ["level", 5],
    ["collect", 6],
    ["achieve", 4],
    ["level", 7],
    ["quest", 5],
    ["set", 1],
    ["level", 10],
  ][i],
}));
const metrics = {
  order: "سفارش ثبت‌شده",
  coffee: "قهوه متفاوت",
  events: "حضور در رویداد",
  puzzle: "حل رمز منطقه",
  guildEvent: "رویداد با عضویت در گروه",
  collect: "محصول کشف‌شده",
  tourney: "ثبت‌نام مسابقه",
  signal: "کشف پیام مخفی",
  friends: "دوست",
  guild: "عضویت در گروه",
  lounge: "رزرو سالن",
  quest: "مأموریت دریافت‌شده",
  set: "مجموعه کامل",
  level: "سطح بازیکن",
  achieve: "نشان دریافت‌شده",
  founder: "ساخت گروه",
  dessert: "دسر متفاوت",
  tea: "چای متفاوت",
  memory: "خاطره ارسال‌شده",
  winner: "قهرمانی ثبت‌شده",
  member: "ساخت کاراکتر",
};
const missions = [
  ["Coffee Protocol", "پروتکل قهوه", "coffee", 3, 150, 30],
  ["Operation Midnight", "عملیات نیمه‌شب", "events", 1, 200, 40],
  ["Code Breaker", "رمزگشا", "puzzle", 1, 100, 20],
  ["Squad Assembly", "گردهمایی گروه", "guildEvent", 1, 300, 60],
  ["Neon Discovery", "کشف نئونی", "collect", 1, 100, 15],
  ["Cyber Tournament", "جام سایبری", "tourney", 1, 250, 50],
  ["Secret Transmission", "سیگنال مخفی", "signal", 1, 100, 25],
  ["First Contact", "تماس اول", "friends", 1, 100, 0],
  ["District Runner", "مسافر منطقه", "order", 4, 180, 25],
  ["Green Circuit", "مدار سبز", "tea", 3, 150, 0],
  ["Sugar Rush", "مسیر شیرین", "dessert", 3, 150, 25],
  ["Arena Access", "مجوز آرنا", "lounge", 1, 120, 0],
  ["Archive Hunter", "شکارچی آرشیو", "set", 1, 220, 35],
  ["Together Online", "همراهان آنلاین", "guild", 1, 120, 10],
  ["City Chronicler", "راوی شهر", "memory", 1, 90, 15],
].map(([en, name, metric, target, xp, rc], i) => ({
  id: "q" + i,
  en,
  name,
  metric,
  target,
  xp,
  rc,
  img: [
    catalogImg(2),
    "assets/world/arena.webp",
    "assets/world/district.webp",
    "assets/world/lounge.webp",
    catalogImg(12),
  ][i % 5],
  difficulty: ["آسان", "متوسط", "ویژه"][i % 3],
  duration: 7 + (i % 4) * 3,
  type: ["فردی", "هفتگی", "معمایی", "گروهی", "اکتشاف", "گیمینگ", "محرمانه", "اجتماعی"][i % 8],
}));
const achievementRows = [
  ["First Respawn", "member", 1],
  ["First Order", "order", 1],
  ["Coffee Explorer", "coffee", 3],
  ["Sweet Tooth", "dessert", 3],
  ["Tea Master", "tea", 4],
  ["Veteran Customer", "order", 12],
  ["Night Owl", "events", 2],
  ["Quest Master", "quest", 8],
  ["Collection Master", "collect", 40],
  ["Guild Founder", "founder", 1],
  ["Social Hero", "friends", 5],
  ["Tournament Champion", "winner", 1],
  ["Cyber Legend", "achieve", 15],
  ["Founding Member", "guild", 1],
  ["Level 10 Master", "level", 10],
  ["Character Evolution", "level", 4],
  ["Respawn Legend", "level", 10],
  ["First Signal", "signal", 1],
  ["Cipher Reader", "puzzle", 1],
  ["Regular Visitor", "order", 6],
  ["Arena Regular", "lounge", 3],
  ["Neon Champion", "level", 7],
  ["Chronicle Keeper", "memory", 1],
  ["Full Shelf", "set", 1],
  ["Coffee Archivist", "coffee", 4],
  ["Party Starter", "guildEvent", 1],
  ["Community Voice", "friends", 3],
  ["Mission Runner", "quest", 3],
  ["Cup Contender", "tourney", 2],
  ["City Explorer", "collect", 15],
];
const rarities = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
const achievements = achievementRows.map(([name, metric, target], i) => ({
  id: "a" + i,
  name,
  en: name,
  metric,
  target,
  rarity: rarities[[11, 14, 16].includes(i) ? 4 : i % 4],
  xp: i % 3 === 0 ? 80 : 0,
  rc: i % 4 === 0 ? 40 : 0,
  badge: ["award", "hex", "trophy", "diamond", "star"][i % 5],
}));
const rewardGroups = ["کافه", "گیمینگ", "کلکسیونی", "تجهیزات", "دیجیتال", "تجربه ویژه"];
const rewardRows = [
  ["تاپینگ اضافه", 10, 0],
  ["شات اسپرسو", 10, 0],
  ["سیروپ دلخواه", 15, 0],
  ["ارتقای سایز", 20, 0],
  ["اسپرسوی مهمان", 40, 0],
  ["دسر ویژه", 80, 0],
  ["نوشیدنی ویژه", 100, 0],
  ["۱۵ دقیقه PS5", 30, 1],
  ["۳۰ دقیقه PS5", 60, 1],
  ["یک ساعت Gaming PC", 100, 1],
  ["یک ساعت VIP", 180, 1],
  ["بازی گروهی", 250, 1],
  ["ورود به رویداد ویژه", 150, 1],
  ["استیکر ریسپان", 20, 2],
  ["پین فلزی", 45, 2],
  ["جاکلیدی ریسپان", 70, 2],
  ["کارت کلکسیونی", 40, 2],
  ["زیرلیوانی", 50, 2],
  ["مچ‌بند گیمینگ", 75, 2],
  ["کی‌کپ کلکسیونی", 100, 2],
  ["ماگ ریسپان", 150, 2],
  ["پوستر سایبرپانک", 120, 2],
  ["ماوس‌پد اختصاصی", 250, 2],
  ["تی‌شرت ریسپان", 500, 2],
  ["نشان لجندری", 800, 2],
  ["ماوس گیمینگ", 1000, 3],
  ["هدست گیمینگ", 1500, 3],
  ["کیبورد مکانیکی", 2500, 3],
  ["دسته DualSense", 3500, 3],
  ["قاب پروفایل", 90, 4],
  ["عنوان اختصاصی", 120, 4],
  ["بنر متحرک", 160, 4],
  ["آواتار ویژه", 200, 4],
  ["تست منوی جدید", 120, 5],
  ["ورود به شب خصوصی", 220, 5],
  ["اولویت ثبت‌نام مسابقات", 180, 5],
];
const rewards = rewardRows.map(([name, price, cat], i) => ({
  id: "r" + i,
  name,
  price,
  cat,
  min: price >= 800 ? 7 : price >= 150 ? 4 : 1,
  stock: 5 + (i % 12),
  desc: [
    "کد رو به باریستا بده تا جایزه رو به سفارشت اضافه کنه.",
    "کد رو توی سالن بازی نشون بده تا نوبت بازیت فعال بشه.",
    "با کد دریافت، یادگاری‌ت رو از پیشخوان ریسپان بگیر.",
    "کد دریافتت رو بده و جایزه‌ت رو از پیشخوان تحویل بگیر.",
    "می‌تونی از این جایزه توی پروفایل بازیکنت استفاده کنی.",
    "کدت رو نشون بده و توی برنامهٔ ویژهٔ ریسپان شرکت کن.",
  ][cat],
}));
const aliases =
  "ZeroTrace NovaHex Vanta_9 PixelKian NeonArya EchoFlux NikaByte RiftRunner LunarAsh VoidPulse SabaWave IonBlade MinaVolt SamCircuit HexaRay ArmanX GhostByte RanaFox Atlas_9 KianZero LunaOps NiloNova VexShade AryaLink NightOwl ParhamX ZeroHaze NeonNima SaraLoop AshEcho".split(
    " ",
  );
const guildNames = [
  "Red Syndicate",
  "Neon Wolves",
  "Midnight Protocol",
  "Ghost Division",
  "Black Circuit",
  "Cyber Legion",
];
const players = aliases.map((name, i) => ({
  id: "u" + i,
  name,
  cls: i % 6,
  xp: Math.max(180, 17200 - i * 510),
  guild: "g" + (i % 6),
  quests: 32 - i,
  awards: 26 - (i % 23),
  col: 40 - (i % 35),
  wins: i < 10 ? 4 - (i % 4) : 0,
  friends: 4 + ((i * 7) % 27),
  online: i % 3 !== 1,
}));
const guilds = guildNames.map((name, i) => ({
  id: "g" + i,
  name,
  leader: "u" + i,
  xp: 4100 - i * 430,
  desc: [
    "برای مسابقه‌های تیمی و شب‌های آرنا دور هم جمع می‌شیم.",
    "دنبال دوست‌های تازه‌ایم و گوشه‌وکنار شهر نئون رو می‌گردیم.",
    "قرارمون بعد از غروب، سر میز بازی‌های گروهیه.",
  ][i % 3],
  icon: ["flame", "wolf", "pulse", "ghost", "cpu", "hex"][i],
  color: classData[i][3],
}));
const eventDefs = [
  ["Respawn Gaming Cup", "جام ریسپان", "tourney"],
  ["Neon Gaming Festival", "جشنواره نئون", "community"],
  ["Tekken Championship", "قهرمانی تکن", "tourney"],
  ["Board Game Night", "شب بازی رومیزی", "community"],
  ["Coffee Tasting", "دورهمی قهوه", "coffee"],
  ["FC Tournament", "جام فوتبال FC", "tourney"],
  ["Multiplayer Night", "شب چندنفره", "community"],
  ["Mortal Kombat Night", "شب مورتال کامبت", "tourney"],
  ["Community Meetup", "گردهمایی بازیکنان", "community"],
  ["Founders Cup", "جام بنیان‌گذاران", "tourney"],
];
const world = (n) => "assets/world/" + n + ".webp";
const spaces = [
  [
    "PlayStation 5 Arena",
    "آرنای پلی‌استیشن",
    "arena",
    170,
    8,
    "FC · Tekken 8",
    "نمایشگر ۱۲۰ هرتز، دسته DualSense و هدست",
  ],
  [
    "High-End Gaming PCs",
    "ایستگاه‌های گیمینگ",
    "lounge",
    140,
    12,
    "Valorant · CS2",
    "صندلی ارگونومیک، نمایشگر ۲۴۰ هرتز و کیبورد مکانیکی",
  ],
  [
    "Multiplayer Stations",
    "ایستگاه چندنفره",
    "lounge",
    240,
    6,
    "It Takes Two · Overcooked",
    "میز گروهی، شبکه محلی و صدای محیطی",
  ],
  [
    "VIP Gaming Rooms",
    "اتاق خصوصی",
    "district",
    350,
    4,
    "Gran Turismo · FC",
    "فضای خصوصی، مبل و نمایشگر بزرگ",
  ],
  [
    "Competitive Arena",
    "سالن رقابت",
    "arena",
    210,
    10,
    "Tekken 8 · FC",
    "جایگاه تماشا، سیستم ثبت امتیاز و زمان‌سنج",
  ],
  [
    "Board Games",
    "میز بازی رومیزی",
    "cafe",
    95,
    6,
    "Catan · Dixit",
    "میز گروهی، کتابخانه بازی و راهنمای بازی",
  ],
];
const memoryTitles = [
  "شب افتتاح منطقه",
  "فینال نفس‌گیر آرنا",
  "اولین گردهمایی گرگ‌های نئون",
  "روی میز باریستا",
  "رکورد تازه در سالن",
  "چراغ‌های آخر شب",
  "جمعه با دوستان",
  "جشن قهرمان محله",
  "پشت صحنه جام",
  "آخرین دست بازی",
];
const memories = Array.from(
  {
    length: 30,
  },
  (_, i) => ({
    id: "m" + i,
    name: memoryTitles[i % 10],
    date: new Date(2026 - Math.floor(i / 10), 10 - (i % 10), 6 + (i % 18)).getTime(),
    type: ["گردهمایی", "مسابقه", "گروه", "کافه", "رکورد"][i % 5],
    img: world(["chronicle", "arena", "lounge", "cafe", "trophy", "hero"][i % 6]),
    uid: "u" + (i % 10),
    gid: "g" + ((i % 10) % 6),
    eid: "e" + (7 + (i % 3)),
    video: i % 9 === 5,
    desc: [
      "بچه‌های منطقه دوباره دور هم جمع شدن. این عکس هم از اون شب بازی موند.",
      "بعد از دور آخر، بازیکن‌ها و تماشاچی‌ها کنار سکو یه عکس دسته‌جمعی گرفتن.",
      "یه عصر توی کافه، با صدای دستگاه اسپرسو و بازی بچه‌ها.",
    ][i % 3],
  }),
);
