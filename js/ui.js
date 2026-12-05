"use strict";

const $ = (sel) => document.querySelector(sel);
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
const fa = (x) => new Intl.NumberFormat("fa-IR").format(x);
const date = (x) =>
  new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(x);
const clock = (x) =>
  new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(x);
const assetUrl = (path) => new URL(path, document.baseURI).href;

function hologramStage(classIndex, level, { lazy = false } = {}) {
  const [classId, , className] = classData[classIndex];
  return renderTemplate("components/hologram-stage.html", {
    sprite: hologramPortrait(classIndex, level),
    scenery: `assets/characters/holograms/scenery/${classId}.webp`,
    className,
    level,
    lazy,
  });
}

const paths = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  back: "M19 12H5m6-6-6 6 6 6",
  upRight: "M6 17 18 5M7 5h11v11",
  down: "m6 9 6 6 6-6",
  chev: "m9 5 7 7-7 7",
  close: "m5 5 14 14m0-14L5 19",
  menu: "M3 6h18M3 12h18M3 18h18",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-2a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v2",
  users:
    "M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a6 6 0 0 1 6-6h5a6 6 0 0 1 6 6v2m-2-18a4 4 0 0 1 0 8m2 3a5 5 0 0 1 3 5",
  sound: "M3 9h4l5-4v14l-5-4H3zm12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5",
  enter: "M13 3h7v18h-7M3 12h12m-5-5 5 5-5 5",
  cup: "M4 8h13v6a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5Zm13 0h2a3 3 0 0 1 0 6h-2M3 22h16M7 3v2m4-3v3m4-2v2",
  game: "M7 7h10q3 0 4 5l1 5q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-5q1-5 4-5Zm0 3v5m-2-2.5h4m7-1.5h.02M19 14h.02",
  pulse: "M2 12h5l3-7 4 14 3-7h5",
  target: "M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 8-8m-3 0h3v3",
  hex: "m12 2 9 5v10l-9 5-9-5V7Zm-5 8 5 3 5-3m-5 3v5",
  calendar: "M3 6h18v15H3zM7 3v6m10-6v6M3 11h18m-14 4h3m3 0h3",
  signal: "M3 18v3m5-7v7m5-12v12m5-17v17",
  scan: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6m-2-3h22",
  mouse: "M7 8a5 5 0 0 1 10 0v8a5 5 0 0 1-10 0Zm5-5v7",
  compass: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5-4-2 6-6 2 2-6Z",
  trophy:
    "M7 3h10v6a5 5 0 0 1-10 0Zm0 2H3v2a4 4 0 0 0 5 4m9-6h4v2a4 4 0 0 1-5 4m-4 3v5m-5 2h10m-8-2h6",
  layers: "m12 2 10 6-10 6L2 8Zm-9 11 9 5 9-5m-18 5 9 5 9-5",
  gift: "M3 9h18v4H3zM5 13v8h14v-8m-7-4v12m0-12s-8 1-6-4 6 4 6 4 4-9 6-4-6 4-6 4Z",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
  unlock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0",
  coin: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-13 4 2-9h5l1 2-2 3h-5m3 0 3 4",
  award: "M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM8 13 6 22l6-3 6 3-2-9",
  level: "m3 13 9-8 9 8m-18 6 9-8 9 8",
  star: "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
  diamond: "m12 2 9 10-9 10-9-10Z",
  cpu: "M6 6h12v12H6zM9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M9 9h6v6H9z",
  home: "m2 11 10-8 10 8M5 10v11h14V10M9 21v-7h6v7",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  bolt: "m14 2-11 12h8l-1 8 11-13h-8Z",
  check: "m3 12 6 6L21 5",
  bell: "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Zm5 3a3 3 0 0 0 6 0",
  pin: "M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 0 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  time: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
  book: "M12 5Q6 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1Zm0 0v15",
  settings: "M3 6h18M3 12h18M3 18h18M7 3v6m9 0v6m-7 0v6",
  camera: "M3 7h4l2-3h6l2 3h4v14H3Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  terminal: "M2 4h20v16H2zM5 8l4 4-4 4m7 0h5",
  play: "m8 4 12 8-12 8Z",
  flame: "M13 2q2 6 6 10c6 12-18 14-14 1l4-6q0 7 3 5z",
  wolf: "m3 4 7 4h4l7-4-2 12-7 6-7-6Z",
  ghost: "M4 20V10a8 8 0 0 1 16 0v10l-4-2-4 3-4-3Zm5-10h1m4 0h1",
  bag: "M4 7h16l1 14H3Zm4 1V6a4 4 0 0 1 8 0v2",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
};
function ic(name, size = 20) {
  return renderTemplate("shared/ic.html", {
    name,
    size,
  });
}
function brand() {
  return renderTemplate("shared/brand.html", {});
}
const links = [
  ["home", "خانه"],
  ["menu", "منوی کافه"],
  ["lounge", "سالن بازی"],
  ["events", "رویدادها"],
  ["ranks", "رتبه‌بندی"],
  ["chronicles", "خاطرات"],
];
const plinks = [
  ["dashboard", "مرکز فرماندهی", "grid"],
  ["character", "کاراکتر", "user"],
  ["missions", "مأموریت‌ها", "target"],
  ["achievements", "دستاوردها", "award"],
  ["shop", "بازار RC", "coin"],
  ["rewards", "جوایز من", "gift"],
  ["classified", "منوی مخفی", "lock"],
  ["archive", "آرشیو اکتشاف", "layers"],
  ["friends", "دوستان", "users"],
  ["squads", "گروه‌ها", "hex"],
  ["ranks", "رتبه‌بندی", "trophy"],
  ["events", "رویدادها", "calendar"],
  ["activity", "تاریخچه", "pulse"],
  ["settings", "تنظیمات", "settings"],
];
function btn(label, action, value = "", style = "", icon = "") {
  return renderTemplate("shared/btn.html", {
    action,
    icon,
    label,
    style,
    value,
  });
}
function link(label, path, style = "line", icon = "") {
  return renderTemplate("shared/link.html", {
    icon,
    label,
    path,
    style,
  });
}
function shell(route) {
  const account = player();
  $("#header").innerHTML = renderTemplate("shared/header.html", {
    account,
    route,
  });
  $("#mobile-nav").innerHTML = renderTemplate("shared/mobile-bar.html", {
    account,
    currentRoute: route,
  });
  $("#footer").innerHTML = renderTemplate("shared/footer.html", {});
}
function imageTag(src, alt = "", cls = "") {
  return renderTemplate("shared/image.html", {
    src,
    alt,
    cls,
  });
}
function sectionTitle(en, faText, action = "") {
  return renderTemplate("shared/section-title.html", {
    action,
    en,
    faText,
  });
}
function banner(en, label, desc, img, icon = "scan") {
  return renderTemplate("shared/banner.html", {
    desc,
    en,
    icon,
    img,
    label,
  });
}
function empty(msg, cta = "") {
  return renderTemplate("shared/empty.html", {
    cta,
    msg,
  });
}
function meter(n, max) {
  return renderTemplate("shared/meter.html", {
    max,
    n,
  });
}
function stat(v, n) {
  return renderTemplate("shared/stat.html", {
    n,
    v,
  });
}
function accountShell(route, content) {
  return renderTemplate("shared/account-shell.html", {
    content,
    route,
  });
}
function notify(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(notify.timeout);
  notify.timeout = setTimeout(() => t.classList.remove("show"), 3300);
}
function modal(html, wide = false) {
  const d = $("#dialog");
  d.className = wide ? "wide" : "";
  $("#modal-body").innerHTML = renderTemplate("shared/modal.html", {
    html,
  });
  if (!d.open) d.showModal();
  document.body.classList.add("modal-open");
  const h = d.querySelector("h2,h3");
  d.setAttribute("aria-label", h?.textContent || "پنجره ریسپان");
}
function closeModal() {
  if ($("#dialog").open) $("#dialog").close();
  document.body.classList.remove("modal-open");
  document
    .querySelectorAll('[data-act="nav"]')
    .forEach((button) => button.setAttribute("aria-expanded", "false"));
}
function openNavigation() {
  modal(
    renderTemplate("dialogs/navigation.html", {
      account: player(),
      currentRoute: route(),
    }),
  );
  $("#dialog").classList.add("navigation-drawer");
  document
    .querySelectorAll('[data-act="nav"]')
    .forEach((button) => button.setAttribute("aria-expanded", "true"));
}
function showEffects() {
  if (!effects.length) return;
  const e = effects.shift();
  tone(520);
  modal(
    renderTemplate("shared/show-effects.html", {
      e,
    }),
  );
}
function tone(freq = 240) {
  if (!db.sound) return;
  try {
    const audioContext = tone.ac || (tone.ac = new AudioContext());
    audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(freq * 1.35, audioContext.currentTime + 0.09);
    gainNode.gain.setValueAtTime(0.035, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.14);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.15);
  } catch {}
}
function enterNeeded() {
  if (player()) return true;
  modal(renderTemplate("shared/enter-needed.html", {}));
  return false;
}
const selectField = (label, name, opts, selected = "") =>
  renderTemplate("shared/select-field.html", {
    label,
    name,
    opts,
    selected,
  });
function rewardImg(r) {
  const item = +r.id.slice(1);
  return item >= 13 && item <= 28
    ? `assets/catalog/reward-${String(item - 12).padStart(2, "0")}.webp`
    : item < 7
      ? catalogImg([29, 0, 3, 12, 0, 28, 18][item])
      : item < 13
        ? world(item < 9 ? "arena" : "lounge")
        : world(item < 33 ? "district" : "chronicle");
}
