"use strict";

let slideIndex = 0,
  homeClass = 0;
const slides = [
  {
    img: "hero",
    k: "GAMING CAFÉ  /  RPG EXPERIENCE",
    a: "YOUR NEXT LIFE",
    b: "STARTS HERE.",
    fa: "زندگی بعدی‌ت از همین‌جا شروع می‌شه.",
    place: "NEON DISTRICT",
    path: "join",
    cta: "وارد ریسپان شو",
  },
  {
    img: "arena",
    k: "GAMING LOUNGE  /  COMPETITIVE ARENA",
    a: "ENTER THE",
    b: "ARENA.",
    fa: "تیمت رو پیدا کن و برای شب مسابقه آماده شو.",
    place: "GAMING ARENA",
    path: "lounge",
    cta: "برو سالن بازی",
  },
  {
    img: "cafe",
    k: "CAFÉ MENU  /  DISCOVERY ARCHIVE",
    a: "REAL COFFEE.",
    b: "DIGITAL LEGENDS.",
    fa: "هر طعم تازه، یه کشف تازه برای کاراکترته.",
    place: "COFFEE BAR",
    path: "menu",
    cta: "منو رو ببین",
  },
];
function hero() {
  const slide = slides[slideIndex];
  return renderTemplate("home/hero.html", {
    slide,
  });
}
const fields = [
  ["users", 1284, "بازیکن ثبت‌شده"],
  ["pulse", 86, "بازیکن فعال"],
  ["target", 12, "مأموریت فعال"],
  ["hex", 24, "گروه فعال"],
  ["calendar", 3, "رویداد پیش رو"],
  ["cup", 8420, "سفارش ثبت‌شده"],
];
function network() {
  return renderTemplate("home/network.html", {});
}
const districts = [
  ["menu", "cafe", "COFFEE DISTRICT", "منوی کافه", "cup"],
  ["lounge", "lounge", "GAMING LOUNGE", "سالن بازی", "game"],
  ["character", "district", "PLAYER IDENTITY", "کاراکتر بازیکن", "scan"],
];
function districtCard([page, imageName, en, label, item]) {
  return renderTemplate("home/district-card.html", {
    en,
    imageName,
    item,
    label,
    page,
  });
}
function classShow(classIndex = homeClass) {
  const classInfo = classData[classIndex];
  return renderTemplate("home/class-show.html", {
    classIndex,
    classInfo,
  });
}
function productCard(item, showDiscovery = false) {
  return renderTemplate("home/product-card.html", {
    item,
    showDiscovery,
  });
}
function home() {
  return renderTemplate("pages/home.html", {});
}
function feature(page, imageName, en, label, description) {
  return renderTemplate("home/feature.html", {
    description,
    en,
    imageName,
    label,
    page,
  });
}
