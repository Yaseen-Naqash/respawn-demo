"use strict";

let joinStep = 0,
  chosenClass = 0,
  chosenStage = 0,
  newName = "",
  loginNumber = "",
  questTab = "all",
  awardTab = "all",
  shopCat = "all",
  archiveCat = 0,
  friendQuery = "",
  friendTab = "all";
// A null selection follows the account's actual level as XP changes.
let selectedAppearanceLevel = null;
const head = (en, n, desc = "") =>
  renderTemplate("components/head.html", {
    desc,
    en,
    n,
  });
const needsProfile = () =>
  empty(
    "برای دیدن این بخش، اول کاراکترت رو بساز یا با حساب دمو وارد شو.",
    link("ساخت کاراکتر", "join", "primary", "user") +
      " " +
      btn("حساب نمونه", "demo-login", "", "line", "enter"),
  );
function selector(classIndex, stageIndex, selectAction, {
  locked = false,
  appearanceLevel = null,
  currentLevel = null,
} = {}) {
  const classInfo = classData[classIndex];
  return renderTemplate("components/selector.html", {
    classIndex,
    classInfo,
    locked,
    selectAction,
    stageIndex,
    appearanceLevel,
    currentLevel,
  });
}
function joinPage() {
  if (player() && db.role === "player") return dashboard();
  const stagesFa = ["اتصال", "کد ورود", "شناسه بازیکن", "انتخاب کلاس", "تأیید نهایی"];
  return renderTemplate("pages/registration.html", {
    stagesFa,
  });
}
function character() {
  const account = player();
  const classIndex = account ? account.cls : chosenClass;
  const currentLevel = account ? levelOf(account.xp) : null;
  return renderTemplate("pages/character.html", {
    account,
    classIndex,
    currentLevel,
    appearanceLevel: selectedAppearanceLevel ?? currentLevel ?? 1,
  });
}
function dashboard() {
  const account = player();
  if (!account)
    return accountShell("dashboard", head("COMMAND CENTER", "مرکز فرماندهی") + needsProfile());
  const level = levelOf(account.xp);
  const nextLevelXP = thresholds[level];
  const guild = allGuilds().find((guild) => guild.id === account.guild);
  return accountShell(
    "dashboard",
    head("COMMAND CENTER", "مرکز فرماندهی") +
      renderTemplate("pages/dashboard.html", {
        account,
        guild,
        level,
        nextLevelXP,
      }),
  );
}
function missionList(isAward = false) {
  const account = player();
  const data = isAward ? allAwards() : allQuests();
  const tab = isAward ? awardTab : questTab;
  const claimed = account ? (isAward ? account.awards : account.claims) : [];
  const list = data.filter(
    (quest) =>
      (tab === "all" ||
        (tab === "claimed"
          ? claimed.includes(quest.id)
          : tab === "ready"
            ? account &&
              progress(account, quest.metric) >= quest.target &&
              !claimed.includes(quest.id)
            : !claimed.includes(quest.id))) &&
      (!quest.audience ||
        quest.audience === "all" ||
        (account && quest.audience === classData[account.cls][0])),
  );
  return accountShell(
    isAward ? "achievements" : "missions",
    head(
      isAward ? "TROPHY ROOM" : "MISSION CONTROL",
      isAward ? "نشان‌ها و دستاوردها" : "مأموریت‌ها",
      isAward
        ? "ببین هر نشان چطوری باز می‌شه."
        : "مأموریتت رو انجام بده و پاداشش رو بگیر.",
    ) +
      chips(
        [
          ["all", "همه"],
          ["active", "در جریان"],
          ["ready", "آماده دریافت"],
          ["claimed", "دریافت شده"],
        ],
        isAward ? "award-tab" : "quest-tab",
        tab,
      ) +
      renderTemplate("pages/missions.html", {
        account,
        claimed,
        isAward,
        list,
      }),
  );
}
function objective(id) {
  const query = [...allQuests(), ...allAwards()].find((item) => item.id === id);
  if (!query) return;
  const destination = {
    coffee: "menu",
    order: "menu",
    collect: "menu",
    tea: "menu",
    dessert: "menu",
    events: "events",
    tourney: "events",
    guildEvent: "events",
    friends: "friends",
    guild: "squads",
    lounge: "lounge",
    set: "archive",
    level: "menu",
    quest: "missions",
    achieve: "achievements",
    memory: "chronicles",
    founder: "squads",
    winner: "events",
    member: "join",
  }[query.metric];
  modal(
    renderTemplate("components/objective.html", {
      destination,
      query,
    }),
  );
}
function shop() {
  const account = player();
  return accountShell(
    "shop",
    renderTemplate("pages/shop.html", {
      account,
    }),
  );
}
function rewardDetail(id) {
  const r = allRewards().find((r) => r.id === id);
  const account = player();
  if (!r) return;
  const available = r.stock > (db.sold[id] || 0);
  const ok = !account || (available && account.rc >= r.price && levelOf(account.xp) >= r.min);
  modal(
    renderTemplate("components/reward-detail.html", {
      account,
      available,
      id,
      ok,
      r,
    }),
  );
}
function myRewards() {
  const account = player();
  return accountShell(
    "rewards",
    head("MY REWARDS", "جوایز من", "برای تحویل آزمایشی جایزه، کدش رو به صندوقدار بده.") +
      (!account
        ? needsProfile()
        : account.redeemed.length
          ? renderTemplate("pages/my-rewards.html", {
              account,
            })
          : empty("هنوز جایزه‌ای نگرفتی.", link("جایزه‌ها رو ببین", "shop", "line"))),
  );
}
function classified() {
  const account = player();
  return accountShell(
    "classified",
    head("CLASSIFIED MENU", "پرونده‌های محرمانه", "AUTHORIZED PERSONNEL ONLY") +
      renderTemplate("pages/classified.html", {
        account,
      }),
  );
}
function archive() {
  const account = player();
  const part = allProducts().filter((item) => item.cat === +archiveCat);
  const found = part.filter((item) => account?.discovered.includes(item.id)).length;
  return accountShell(
    "archive",
    head(
      "DISCOVERY ARCHIVE",
      "دفتر اکتشاف",
      "هر محصولی رو برای اولین بار سفارش بدی، عکسش توی دفترت باز می‌شه.",
    ) +
      chips(
        [...cats, "منوی مخفی"].map((n, index) => [index, n]),
        "archive-cat",
        archiveCat,
      ) +
      renderTemplate("pages/archive.html", {
        account,
        found,
        part,
      }),
  );
}
function activity() {
  const account = player();
  return accountShell(
    "activity",
    head("ACTIVITY LOG", "تاریخچه بازیکن") +
      (!account
        ? needsProfile()
        : renderTemplate("pages/activity.html", {
            account,
          })),
  );
}
function settings() {
  const account = player();
  return accountShell(
    "settings",
    head("PLAYER SETTINGS", "تنظیمات بازیکن") +
      (account
        ? renderTemplate("pages/settings.html", {
            account,
          })
        : needsProfile()),
  );
}
function friendRows() {
  const account = player();
  return (
    allPlayers()
      .filter(
        (profile) =>
          profile.public !== false &&
          profile.name.toLowerCase().includes(friendQuery.toLowerCase()) &&
          (friendTab === "all" ||
            (friendTab === "friends"
              ? account.friends
              : friendTab === "requests"
                ? account.requests
                : account.sent
            ).includes(profile.id)),
      )
      .map((profile) =>
        renderTemplate("components/friend-rows.html", {
          account,
          profile,
        }),
      )
      .join("") || empty("توی این لیست بازیکنی نیست.")
  );
}
function friends() {
  const account = player();
  return accountShell(
    "friends",
    head("SOCIAL NETWORK", "بازیکنان و دوستان") +
      (account ? renderTemplate("pages/friends.html", {}) : needsProfile()),
  );
}
function squads() {
  const account = player();
  return accountShell(
    "squads",
    head(
      "RESPAWN SQUADS",
      "گروه‌های ریسپان",
      "با گروهت توی رویدادها شرکت کن و مأموریت انجام بده تا Guild XP بگیرین.",
    ) +
      btn("ساخت گروه", "create-guild", "", "primary", "hex") +
      renderTemplate("pages/squads.html", {
        account,
      }),
  );
}
function guildDetail(id) {
  const guild = allGuilds().find((guild) => guild.id === id);
  const account = player();
  if (!guild) return;
  const members = [
    ...allPlayers().filter((profile) => profile.guild === id),
    ...Object.values(db.accounts).filter((classInfo) => classInfo.guild === id),
  ];
  const gx = guild.xp + (db.guildXP[id] || 0);
  modal(
    renderTemplate("components/guild-detail.html", {
      account,
      guild,
      gx,
      id,
      members,
    }),
  );
}
