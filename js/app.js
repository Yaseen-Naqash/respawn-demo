"use strict";

const loaded = new Map();
function library(n) {
  if (!loaded.has(n))
    loaded.set(
      n,
      new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "./js/" + n + ".js";
        s.onload = resolve;
        s.onerror = () => {
          loaded.delete(n);
          reject(new Error("فایل " + n + " بارگذاری نشد"));
        };
        document.head.append(s);
      }),
    );
  return loaded.get(n);
}
async function modules() {
  await library("public");
  await library("player");
  await library("admin");
}
const route = () => decodeURIComponent(location.hash.slice(1).split("?")[0] || "home");
let lastRoute = "",
  renderId = 0;
async function draw(scroll = true) {
  await templatesReady;
  const seq = ++renderId;
  const r = route();
  if (r !== "home") await modules();
  if (seq !== renderId) return;
  shell(r);
  const pages =
    r === "home"
      ? {
          home,
        }
      : {
          home,
          menu: menuPage,
          lounge: loungePage,
          events: eventPage,
          ranks,
          chronicles: chronicle,
          hall: fame,
          join: joinPage,
          character,
          dashboard,
          missions: () => missionList(false),
          achievements: () => missionList(true),
          shop,
          rewards: myRewards,
          classified,
          archive,
          friends,
          squads,
          activity,
          settings,
          admin: adminPage,
          staff: staffPage,
        };
  if (r === "character" && lastRoute !== r) {
    selectedAppearanceLevel = null;
  }
  const main = $("#main");
  main.innerHTML = (pages[r] || (() => empty("این مسیر پیدا نشد.", link("خانه", "home"))))();
  main.dataset.route = r;
  document.title =
    (links.find((a) => a[0] === r)?.[1] || plinks.find((a) => a[0] === r)?.[1] || "ریسپان") +
    " | RESPAWN";
  if (scroll && lastRoute !== r) {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
    if (lastRoute)
      main.focus({
        preventScroll: true,
      });
  }
  lastRoute = r;
  animateIn();
  document.dispatchEvent(
    new CustomEvent("respawn:page-rendered", {
      detail: r,
    }),
  );
}
function navigate(r) {
  closeModal();
  if (route() === r) draw(false);
  else location.hash = r;
}
function animateIn() {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  animateIn.observer?.disconnect();
  const obs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          obs.unobserve(e.target);
        }
      }
    },
    {
      threshold: 0.07,
    },
  );
  animateIn.observer = obs;
  document.querySelectorAll(".loop>div,.memory-card,.feature").forEach((el) => {
    el.classList.add("reveal");
    obs.observe(el);
  });
  if (route() === "home") {
    const start = performance.now();
    document.querySelectorAll("[data-count]").forEach((n) => {
      const target = +n.dataset.count;
      const update = (t) => {
        if (!n.isConnected) return;
        const f = Math.min(1, (t - start) / 800);
        n.textContent = Math.floor(target * (1 - Math.pow(1 - Math.max(0, f), 3))).toLocaleString(
          "en-US",
        );
        if (f < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
    });
  }
}
function updateAfter() {
  closeModal();
  draw(false);
  showEffects();
}
draw().then(() => {
  Guide.restore();
  let seen = true;
  try {
    seen = !!localStorage.getItem("respawn.intro");
    if (route() === "home") localStorage.setItem("respawn.intro", "1");
  } catch {}
  if (!seen && route() === "home" && !motion.matches) {
    const n = document.createElement("div");
    n.className = "boot";
    n.innerHTML = renderTemplate("shared/boot.html", {});
    document.body.append(n);
    setTimeout(() => {
      if (n.isConnected) n.querySelector("b").textContent = "PLAYER CONNECTION ESTABLISHED";
    }, 670);
    setTimeout(() => n.remove(), 1650);
  }
}).catch(error => {
  console.error(error);
  $("#main").textContent = "فایل‌های صفحه باز نشدن. پروژه رو با سرور محلی باز کن و جزئیات خطا رو توی Console مرورگر ببین.";
});
