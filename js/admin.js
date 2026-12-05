"use strict";

let adminTab = "overview",
  staffAccount = "active",
  cart = [],
  verifyCode = "";
const adminNav = [
  ["overview", "نمای کلی"],
  ["products", "مدیریت منو"],
  ["quests", "مأموریت‌ساز"],
  ["badges", "دستاوردها"],
  ["rewards", "فروشگاه جوایز"],
  ["community", "جامعه و رویداد"],
  ["memories", "خاطرات و افتخارات"],
];
const adminOK = () => db.role === "admin";
function staffPage() {
  if (!["staff", "admin"].includes(db.role)) return renderTemplate("admin/staff-access.html", {});
  if (!db.accounts[staffAccount]) staffAccount = "active";
  const account = db.accounts[staffAccount];
  const items = cart.map(itemBy).filter(Boolean);
  return renderTemplate("pages/staff.html", {
    account,
    items,
  });
}
function receipt(code) {
  const account = Object.values(db.accounts).find((account) =>
    account.redeemed.some((r) => r.code === code),
  );
  const r = account?.redeemed.find((r) => r.code === code);
  return r
    ? renderTemplate("admin/receipt.html", {
        account,
        r,
      })
    : "<p>کد دریافت پیدا نشد.</p>";
}
function adminPage() {
  if (!adminOK()) return renderTemplate("admin/admin-access.html", {});
  let body = "";
  const ac = Object.values(db.accounts);
  const orders = ac.flatMap((account) => account.orders);
  const redemptions = ac.flatMap((account) => account.redeemed);
  if (adminTab === "overview") {
    const topMenu = allProducts()
      .map((item) => [
        item.name,
        orders.flatMap((record) => record.items).filter((kind) => kind === item.id).length,
      ])
      .sort((a, b) => b[1] - a[1]);
    body = renderTemplate("admin/overview.html", {
      ac,
      orders,
      redemptions,
      topMenu,
    });
  }
  if (adminTab === "products")
    body = adminTable(
      "product",
      "محصول",
      allProducts(),
      (account) =>
        `${fa(account.cost)} تومان · ${account.xp} XP · ${account.available ? "موجود" : "ناموجود"}`,
    );
  if (adminTab === "quests")
    body = adminTable(
      "quest",
      "مأموریت",
      allQuests(),
      (quest) => `${quest.xp} XP · ${quest.rc} RC · ${fa(quest.target)} ${metrics[quest.metric]}`,
    );
  if (adminTab === "badges")
    body = adminTable(
      "award",
      "دستاورد",
      allAwards(),
      (a) => `${a.rarity} · ${a.xp} XP · ${a.rc} RC`,
    );
  if (adminTab === "rewards")
    body =
      adminTable(
        "reward",
        "جایزه",
        allRewards(),
        (r) => `${r.price} RC · ${fa(r.stock - (db.sold[r.id] || 0))} موجود`,
        false,
      ) +
      renderTemplate("admin/redemptions.html", {
        redemptions,
      });
  if (adminTab === "community")
    body =
      adminTable("event", "رویداد", allEvents(), (e) => date(e.at), false) +
      adminTable("guild", "گروه", allGuilds(), (guild) => guild.xp + " GXP", false) +
      adminTable("user", "بازیکن", allPlayers(), (profile) => classData[profile.cls][2], false);
  if (adminTab === "memories")
    body =
      renderTemplate("admin/moderation.html", {}) +
      adminTable(
        "fame",
        "رکورد افتخارات",
        Array.from(
          {
            length: 10,
          },
          (_, index) => ({
            id: "f" + index,
            name: db.hallEdits["f" + index]?.name || fameTypes[index % 7],
          }),
        ),
        () => "",
        false,
      );
  return renderTemplate("pages/admin.html", {
    body,
  });
}
function adminTable(kind, n, rows, detail, add = true) {
  return renderTemplate("admin/admin-table.html", {
    add,
    detail,
    kind,
    n,
    rows,
  });
}
const metricOptions = Object.entries(metrics);
const picOptions = () => [
  ...allProducts()
    .slice(0, 40)
    .map((item) => [item.img, item.name]),
  ...["hero", "lounge", "cafe", "arena", "district", "chronicle", "trophy"].map((values) => [
    world(values),
    values,
  ]),
];
const localDate = (d) =>
  new Date(d - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
function editAdmin(token) {
  if (!adminOK()) return;
  const [kind, id] = token.split(":");
  const sets = {
    product: allProducts(),
    quest: allQuests(),
    award: allAwards(),
    reward: allRewards(),
    event: allEvents(),
    guild: allGuilds(),
    user: allPlayers(),
  };
  const record = sets[kind]?.find((r) => r.id === id) || db.hallEdits[id] || {};
  modal(
    renderTemplate("admin/edit-admin.html", {
      id,
      kind,
      record,
      token,
    }),
  );
}
function saveAdmin(token, formData) {
  if (!adminOK()) return;
  const [kind, id] = token.split(":");
  const values = Object.fromEntries(formData);
  const data = {
    ...values,
  };
  for (const key of ["cat", "cost", "xp", "target", "rc", "price", "stock", "min", "capacity"])
    if (key in data) data[key] = Number(data[key]);
  if (kind === "product") {
    data.available = data.available === "yes";
    data.gate = data.cat === 10 ? [values.gateMetric, +values.gateTarget] : null;
    if (id)
      db.menuEdits[id] = {
        ...db.menuEdits[id],
        ...data,
      };
    else
      db.extraMenu.push({
        ...data,
        id: uid("product"),
      });
  }
  if (kind === "quest" || kind === "award") {
    const isQ = kind === "quest";
    if (isQ) {
      data.start = new Date(values.start).getTime();
      data.end = new Date(values.end).getTime();
      if (data.end <= data.start) return notify("زمان پایان باید بعد از شروع باشه.");
      data.duration = 14;
      data.type = "اختصاصی";
      data.difficulty = "متوسط";
    }
    const extras = isQ ? db.extraQuests : db.extraAwards;
    const store = isQ ? "questEdits" : "awardEdits";
    if (id) {
      db[store] ??= {};
      db[store][id] = data;
    } else {
      data.id = uid(kind);
      extras.push(data);
    }
    if (isQ) {
      db.notices.unshift({
        text: "مأموریت منتشر شد · " + data.name,
        audience: data.audience,
        at: now(),
      });
      notify("پیش‌نمایش پیامک · مأموریت «" + data.name + "» منتشر شد.");
    }
  }
  if (kind === "reward") {
    if (data.min > 10) return notify("بالاترین سطح ۱۰ه.");
    db.rewardEdits[id] = data;
  }
  if (kind === "guild") db.guildEdits[id] = data;
  if (kind === "user")
    db.playerEdits[id] = {
      ...data,
      public: values.public === "yes",
    };
  if (kind === "fame") db.hallEdits[id] = data;
  if (kind === "event") {
    const at = new Date(values.at).getTime();
    if (values.winner && at > now()) return notify("وقتی رویداد تموم شد، برنده رو ثبت کن.");
    db.eventEdits[id] = {
      ...data,
      at,
    };
    if (values.winner) db.winners[id] = values.winner;
    else delete db.winners[id];
    for (const [key, account] of Object.entries(db.accounts))
      account.flags.winner =
        Object.values(db.winners).filter((w) => w === "account-" + key).length +
        (key === "legend" ? 1 : 0);
  }
  persist();
  closeModal();
  draw(false);
  notify("تغییرات ذخیره شد.");
}
function demoPanel() {
  modal(renderTemplate("admin/demo-panel.html", {}));
}
