"use strict";

const KEY = "respawn.district.v1";
// Thresholds and persisted field names remain compatible with existing demo accounts.
const levelOf = (xp) => thresholds.filter((t) => xp >= t).length;
const stageOf = (xp) => (levelOf(xp) >= 7 ? 2 : levelOf(xp) >= 4 ? 1 : 0);
const uid = (prefix) =>
  prefix +
  "-" +
  (crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
const now = () => Date.now();
const day = 86400000;
function newPlayer(name, cls = 0) {
  return {
    name,
    cls,
    xp: 0,
    rc: 0,
    orders: [],
    claims: [],
    awards: [],
    discovered: [],
    redeemed: [],
    wallet: [],
    activity: [],
    friends: [],
    requests: ["u5"],
    sent: [],
    invites: [],
    guild: null,
    events: [],
    bookings: [],
    flags: {},
    public: true,
  };
}
function seedPlayer(mode) {
  const legend = mode === "legend",
    account = newPlayer(legend ? "Lyra_Neon" : "Ghost_2077", legend ? 1 : 0);
  account.xp = legend ? 15600 : 6800;
  account.rc = legend ? 1200 : 340;
  account.guild = legend ? "g1" : "g0";
  account.friends = ["u0", "u2", "u4"];
  account.discovered = products.slice(0, legend ? 36 : 24).map((entry) => entry.id);
  account.orders = account.discovered.map((id, product) => ({
    id: uid("o"),
    items: [id],
    total: products[product].cost,
    xp: products[product].xp,
    at: now() - (product + 1) * day,
  }));
  account.claims = legend
    ? missions.slice(0, 14).map((quest) => quest.id)
    : ["q0", "q4", "q7", "q8", "q9", "q13"];
  account.awards = (
    legend
      ? [0, 1, 2, 3, 4, 5, 7, 9, 10, 11, 13, 14, 15, 16, 19, 21, 23, 24, 26, 27]
      : [0, 1, 2, 4, 5, 13, 15, 19, 21, 23, 24, 26, 27]
  ).map((product) => "a" + product);
  account.wallet = [
    {
      note: "پاداش مأموریت‌های قبلی",
      amount: account.rc,
      source: "quest",
      at: now() - day,
    },
  ];
  account.activity = [
    {
      text: "اتصال بازیکن به شبکه ریسپان",
      at: now() - 3600000,
    },
  ];
  if (legend) account.flags.winner = 1;
  return account;
}
function freshState() {
  return {
    version: 1,
    start: now(),
    current: null,
    role: "guest",
    sound: false,
    accounts: {
      active: seedPlayer("active"),
      legend: seedPlayer("legend"),
    },
    menuEdits: {},
    extraMenu: [],
    extraQuests: [],
    extraAwards: [],
    rewardEdits: {},
    sold: {},
    squads: [],
    guildXP: {},
    submissions: [],
    winners: {},
    eventEdits: {},
    hallEdits: {},
    playerEdits: {},
    guildEdits: {},
    notices: [],
  };
}
let db;
try {
  db = JSON.parse(localStorage.getItem(KEY));
} catch {}
if (!db || db.version !== 1) db = freshState();
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    notify("مرورگرت جا نداره. این تغییرها تا وقتی صفحه بازه می‌مونن.");
  }
}
let guidePreviewAccount = null;
const player = () => guidePreviewAccount || db.accounts[db.current];
const allProducts = () =>
  [...products, ...secrets, ...db.extraMenu].map((record) => ({
    ...record,
    ...db.menuEdits[record.id],
  }));
const allQuests = () =>
  [...missions, ...db.extraQuests].map((quest) => ({
    ...quest,
    ...db.questEdits?.[quest.id],
  }));
const allAwards = () =>
  [...achievements, ...db.extraAwards].map((a) => ({
    ...a,
    ...db.awardEdits?.[a.id],
  }));
const allRewards = () =>
  rewards.map((record) => ({
    ...record,
    ...db.rewardEdits[record.id],
  }));
const allGuilds = () =>
  [...guilds, ...db.squads].map((record) => ({
    ...record,
    ...db.guildEdits[record.id],
  }));
const allPlayers = () =>
  players.map((record) => ({
    ...record,
    ...db.playerEdits[record.id],
  }));
const itemBy = (id) => allProducts().find((entry) => entry.id === id);
const allEvents = () =>
  eventDefs.map(([en, name, type], product) => ({
    id: "e" + product,
    name,
    en,
    type,
    at: db.start + [3, 5, 8, 10, 12, 16, 19, -2, -12, -30][product] * day,
    capacity: 16 + 4 * (product % 4),
    filled: 6 + (product % 7),
    img: `assets/catalog/event-${String([4, 8, 2, 6, 9, 1, 5, 3, 7, 10][product]).padStart(2, "0")}.webp`,
    winner: "u" + Math.max(0, product - 7),
    prize: ["نشان قهرمان منطقه", "دعوت اختصاصی به شب بازی", "یادگاری ریسپان"][product % 3],
    ...db.eventEdits["e" + product],
  }));
function progress(account, metric) {
  const byCat = (c) => account.discovered.filter((id) => itemBy(id)?.cat === c).length;
  const stats = {
    member: 1,
    order: account.orders.length,
    coffee: byCat(0),
    tea: byCat(2),
    dessert: byCat(7),
    events: account.events.length,
    collect: account.discovered.length,
    tourney: account.events.filter((id) => allEvents().find((e) => e.id === id)?.type === "tourney")
      .length,
    friends: account.friends.length,
    guild: Number(!!account.guild),
    lounge: account.bookings.length,
    quest: account.claims.length,
    level: levelOf(account.xp),
    achieve: account.awards.length,
    set: [...cats, "مخفی"].filter((_, c) => {
      const part = allProducts().filter((product) => product.cat === c);
      return part.length && part.every((product) => account.discovered.includes(product.id));
    }).length,
  };
  return stats[metric] ?? account.flags[metric] ?? 0;
}
function unlocked(account, item) {
  return !item.gate || (!!account && progress(account, item.gate[0]) >= item.gate[1]);
}
function log(account, text) {
  account.activity.unshift({
    text,
    at: now(),
  });
}
function questOpen(account, quest) {
  return (
    (!quest.start || now() >= quest.start) &&
    now() < (quest.end || db.start + quest.duration * day) &&
    (!quest.audience || quest.audience === "all" || quest.audience === classData[account.cls][0])
  );
}
let effects = [];
function effect(title, detail, icon = "pulse", img = "") {
  effects.push({
    title,
    detail,
    icon,
    img,
  });
}
function mutate(account, operation) {
  const before = {
    level: levelOf(account.xp),
    stage: stageOf(account.xp),
    secrets: allProducts().filter((entry) => entry.gate && unlocked(account, entry)).length,
    sets: progress(account, "set"),
    ready: allQuests()
      .filter((quest) => progress(account, quest.metric) >= quest.target)
      .map((quest) => quest.id),
    awards: allAwards()
      .filter((a) => progress(account, a.metric) >= a.target)
      .map((a) => a.id),
  };
  const result = operation();
  if (result === false) return false;
  const level = levelOf(account.xp),
    stage = stageOf(account.xp);
  if (level > before.level) {
    log(account, "رسیدن به سطح " + level);
    effect(
      "LEVEL UP",
      "LEVEL " + String(level).padStart(2, "0") + "  /  " + titles[level - 1],
      "level",
      hologramPortrait(account.cls, level),
    );
  }
  if (stage > before.stage)
    effect(
      "CHARACTER EVOLUTION COMPLETE",
      "فرم تازه کاراکتر باز شد · " + titles[level - 1],
      "scan",
      hologramPortrait(account.cls, level),
    );
  if (progress(account, "set") > before.sets)
    effect("COLLECTION COMPLETE", "مجموعهٔ محصول‌هات کامل شد.", "layers");
  if (
    allProducts().filter((entry) => entry.gate && unlocked(account, entry)).length > before.secrets
  )
    effect("ACCESS GRANTED", "یه پروندهٔ تازه توی منوی مخفی باز شد.", "unlock");
  const ready = allQuests().find(
    (quest) =>
      questOpen(account, quest) &&
      !before.ready.includes(quest.id) &&
      !account.claims.includes(quest.id) &&
      progress(account, quest.metric) >= quest.target,
  );
  if (ready) {
    log(account, "تکمیل مأموریت " + ready.name);
    effect("MISSION COMPLETE", ready.name + " · پاداشت آماده‌ست.", "target");
  }
  const award = allAwards().find(
    (a) =>
      !before.awards.includes(a.id) &&
      !account.awards.includes(a.id) &&
      progress(account, a.metric) >= a.target,
  );
  if (award) {
    log(account, "باز شدن نشان " + award.name);
    effect("ACHIEVEMENT UNLOCKED", award.name, "award");
  }
  persist();
  return true;
}
function placeOrder(account, ids) {
  // Orders add permanent XP and discoveries. RC is only awarded by claim().
  const list = ids.map(itemBy);
  if (
    !list.length ||
    list.some((product) => !product || !product.available || !unlocked(account, product))
  ) {
    notify("فعلاً نمی‌تونی این سفارش رو ثبت کنی.");
    return false;
  }
  return mutate(account, () => {
    const cost = list.reduce((s, product) => s + product.cost, 0),
      xp = list.reduce((s, product) => s + product.xp, 0);
    account.orders.unshift({
      id: uid("order"),
      items: ids,
      total: cost,
      xp,
      at: now(),
    });
    account.xp += xp;
    const found = [...new Set(ids.filter((id) => !account.discovered.includes(id)))];
    account.discovered.push(...found);
    log(account, "سفارش " + list.map((product) => product.name).join("، ") + " · " + xp + " XP");
    if (found.length)
      effect("NEW DISCOVERY", found.map((id) => itemBy(id).name).join("، "), "layers");
    notify("سفارش آزمایشی‌ت ثبت شد · " + xp + " XP");
  });
}
function claim(account, id) {
  // Validate eligibility and prior claims before issuing the reward.
  const isQ = allQuests().some((entry) => entry.id === id),
    quest = (isQ ? allQuests() : allAwards()).find((entry) => entry.id === id),
    claimed = isQ ? account.claims : account.awards;
  if (
    !quest ||
    claimed.includes(id) ||
    progress(account, quest.metric) < quest.target ||
    (isQ && !questOpen(account, quest))
  )
    return false;
  return mutate(account, () => {
    claimed.push(id);
    account.xp += quest.xp;
    account.rc += quest.rc;
    if (quest.rc)
      account.wallet.unshift({
        source: isQ ? "quest" : "achievement",
        note: quest.name,
        amount: quest.rc,
        at: now(),
      });
    if (quest.physical)
      account.redeemed.unshift({
        code: uid("RSP").slice(0, 12).toUpperCase(),
        name: quest.physical,
        at: now(),
        delivered: false,
      });
    if (isQ && quest.metric === "guildEvent" && account.guild)
      db.guildXP[account.guild] = (db.guildXP[account.guild] || 0) + 100;
    log(account, "دریافت پاداش " + quest.name);
    effect(
      isQ ? "MISSION COMPLETE" : "ACHIEVEMENT UNLOCKED",
      `${quest.name} · ${quest.xp} XP + ${quest.rc} RC`,
      isQ ? "target" : "award",
    );
    if (quest.rc) effect("RC EARNED", `+${quest.rc} RC · ${quest.name}`, "coin");
  });
}
function redeem(account, id) {
  // Check balance, level and stock together before debiting RC.
  const reward = allRewards().find((reward) => reward.id === id);
  if (
    !reward ||
    account.rc < reward.price ||
    levelOf(account.xp) < reward.min ||
    reward.stock <= (db.sold[id] || 0)
  ) {
    notify("شرایط گرفتن این جایزه رو نداری یا موجودیش تموم شده.");
    return false;
  }
  return mutate(account, () => {
    account.rc -= reward.price;
    db.sold[id] = (db.sold[id] || 0) + 1;
    const code = uid("RSP").slice(0, 12).toUpperCase();
    account.redeemed.unshift({
      name: reward.name,
      id,
      code,
      at: now(),
      delivered: false,
    });
    account.wallet.unshift({
      note: reward.name,
      amount: -reward.price,
      source: "shop",
      at: now(),
    });
    log(account, "دریافت " + reward.name);
    effect("TRANSACTION COMPLETE", reward.name + " · " + code, "gift");
  });
}
