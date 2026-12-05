"use strict";

const filters = {
  cat: "all",
  menuFlag: "all",
  search: "",
  event: "all",
  year: "all",
  month: "all",
  memory: "all",
  hall: "all",
  rank: "top",
  period: "all",
  rankClass: "all",
};
const chips = (options, action, value) =>
  renderTemplate("components/chips.html", {
    action,
    options,
    value,
  });
function filteredProducts() {
  const query = filters.search.trim().toLowerCase();
  return allProducts().filter(
    (item) =>
      !item.gate &&
      (filters.cat === "all" || item.cat === +filters.cat) &&
      (filters.menuFlag === "all" || item[filters.menuFlag]) &&
      [item.name, item.en, item.ingredients].join(" ").toLowerCase().includes(query),
  );
}
function menuCards() {
  const list = filteredProducts();
  return list.length
    ? renderTemplate("components/menu-cards.html", {
        list,
      })
    : empty("با این جستجو و فیلترها چیزی پیدا نشد.", btn("پاک کردن فیلترها", "clear-menu"));
}
function menuPage() {
  return renderTemplate("pages/menu.html", {});
}
function productDetail(id) {
  const item = itemBy(id);
  const account = player();
  if (!item || !unlocked(account, item)) return notify("این محصول هنوز برات باز نشده.");
  modal(
    renderTemplate("components/product-detail.html", {
      account,
      id,
      item,
    }),
  );
}
function loungePage() {
  return renderTemplate("pages/lounge.html", {});
}
function participantCount(cafeEvent) {
  return (
    cafeEvent.filled +
    Object.values(db.accounts).filter((account) => account.events.includes(cafeEvent.id)).length
  );
}
function countdown(at) {
  const d = at - now();
  if (d <= 0) return "تموم‌شده";
  return `${fa(Math.floor(d / day))} روز و ${fa(Math.floor((d % day) / 3600000))} ساعت و ${fa(Math.floor((d % 3600000) / 60000))} دقیقه`;
}
function eventPage() {
  const list = allEvents().filter(
    (cafeEvent) =>
      filters.event === "all" ||
      (filters.event === "past" ? cafeEvent.at < now() : cafeEvent.at >= now()),
  );
  return renderTemplate("pages/events.html", {
    list,
  });
}
function eventDetail(id) {
  const cafeEvent = allEvents().find((v) => v.id === id);
  if (!cafeEvent) return;
  const past = cafeEvent.at < now();
  const winner = allPlayers().find(
    (account) => account.id === (db.winners[id] || cafeEvent.winner),
  );
  modal(
    renderTemplate("components/event-detail.html", {
      cafeEvent,
      id,
      past,
      winner,
    }),
  );
}
const rankTabs = [
  ["top", "بازیکنان برتر"],
  ["xp", "بالاترین سطح"],
  ["quests", "برترین‌های مأموریت"],
  ["awards", "برترین‌های دستاورد"],
  ["col", "برترین‌های کلکسیون"],
  ["guilds", "گروه‌های برتر"],
  ["wins", "قهرمانان"],
  ["classes", "رتبه کلاس"],
  ["friends", "جامعه"],
];
function rankData() {
  const account = player();
  const pool = allPlayers().filter((profile) => profile.public !== false);
  if (account)
    pool.push({
      id: "self",
      name: account.name,
      cls: account.cls,
      xp: account.xp,
      guild: account.guild,
      quests: account.claims.length,
      awards: account.awards.length,
      col: account.discovered.length,
      wins: account.flags.winner || 0,
      friends: account.friends.length,
    });
  const period = filters.period;
  const key = filters.rank;
  return pool
    .filter(
      (profile) =>
        key !== "classes" || filters.rankClass === "all" || profile.cls === +filters.rankClass,
    )
    .map((profile, index) => {
      const total =
        key === "classes" || key === "top"
          ? Math.floor(profile.xp / 100) +
            profile.quests * 3 +
            profile.awards * 4 +
            (profile.wins || 0) * 6
          : profile[key] || 0;
      const score =
        period === "all"
          ? total
          : Math.floor(total * (period === "week" ? 0.1 : 0.4) * (0.6 + ((index * 11) % 21) / 21));
      return {
        ...profile,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);
}
function ranks() {
  const entries = rankData();
  const guild = filters.rank === "guilds";
  const me = entries.findIndex((profile) => profile.id === "self");
  const shown = entries.filter((profile) => profile.id !== "self" || player()?.public);
  return renderTemplate("pages/leaderboards.html", {
    guild,
    me,
    shown,
  });
}
function guildRanking() {
  return renderTemplate("components/guild-ranking.html", {});
}
function publicProfile(id) {
  const me = id === "self";
  const profile = me ? player() : allPlayers().find((account) => account.id === id);
  if (!profile) return;
  if (!me && profile.public === false) return notify("پروفایل این بازیکن خصوصیه.");
  modal(
    renderTemplate("components/public-profile.html", {
      id,
      me,
      profile,
    }),
  );
}
function allMemories() {
  return [...db.submissions.filter((s) => s.approved && s.consent), ...memories].sort(
    (a, b) => b.date - a.date,
  );
}
const persianParts = (d) => {
  const ps = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
    year: "numeric",
    month: "numeric",
  }).formatToParts(d);
  return [ps.find((s) => s.type === "year").value, ps.find((s) => s.type === "month").value];
};
function chronicle() {
  const all = allMemories();
  const list = all.filter((memory) => {
    const [yr, mo] = persianParts(memory.date);
    return (
      (filters.year === "all" || yr === filters.year) &&
      (filters.month === "all" || mo === filters.month) &&
      (filters.memory === "all" ||
        memory.type === filters.memory ||
        (filters.memory === "video" && memory.video))
    );
  });
  return renderTemplate("pages/chronicles.html", {
    all,
    list,
  });
}
function memoryDetail(id) {
  const memory = allMemories().find((x) => x.id === id);
  if (!memory) return;
  const profile = allPlayers().find((profile) => profile.id === memory.uid);
  const guild = allGuilds().find((guild) => guild.id === memory.gid);
  modal(
    renderTemplate("components/memory-detail.html", {
      guild,
      memory,
      profile,
    }),
    true,
  );
}
const fameTypes = [
  "قهرمانان مسابقات",
  "بازیکنان افسانه‌ای",
  "اعضای بنیان‌گذار",
  "قهرمانان گروهی",
  "قهرمانان جامعه",
  "رکوردداران",
  "لحظات ماندگار",
];
function fame() {
  const legends = Array.from(
    {
      length: 10,
    },
    (_, index) => {
      const id = "f" + index;
      const ed = db.hallEdits[id] || {};
      const event = allEvents()[7 + (index % 3)];
      const account = allPlayers().find(
        (account) =>
          account.id ===
          (ed.uid || db.winners[event.id] || (index < 3 ? event.winner : "u" + index)),
      );
      return {
        id,
        p: account,
        event,
        name: ed.name || fameTypes[index % 7],
        cat: index % 7,
      };
    },
  );
  return renderTemplate("pages/hall-of-fame.html", {
    legends,
  });
}
