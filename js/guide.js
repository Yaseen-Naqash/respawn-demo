"use strict";

/**
 * PIX never completes tasks or places orders while teaching.
 * A visitor sees a temporary preview account. Its data is never saved.
 * Tutorial preference has its own key, so existing saved players keep their progress.
 */
const GUIDE_KEY = "respawn.guide.v1";
const guideSteps = [
  {
    page: "menu",
    target: ".product-card",
    title: "اول چیزی که دوست داری رو پیدا کن",
    text: "با دسته‌ها یا جستجو، محصولت رو پیدا کن. روی هر محصول بزن تا مواد و قیمتش رو ببینی و بدونی چقدر XP می‌ده. توی خریدهایی که XP دارن، هر ۱۰۰۰ تومن یه XP می‌گیری. اولین سفارش هر محصول هم توی دفترت ثبت می‌شه.",
  },
  {
    page: "dashboard",
    target: ".hud-data",
    title: "این مرکز فرماندهی توئه",
    text: "XP همون امتیاز تجربه‌ته و برات می‌مونه. نوار پیشرفت نشون می‌ده چقدر تا سطح بعدی فاصله داری. با سفارش و پاداش بعضی مأموریت‌ها و دستاوردها XP می‌گیری و تا سطح ۱۰ بالا می‌ری.",
  },
  {
    page: "character",
    target: ".character-display",
    title: "کاراکترت همراهت رشد می‌کنه",
    text: "از بین شش کلاس، کاراکترت رو انتخاب می‌کنی. هر بار که سطح می‌گیری، ظاهر تازه‌ای از همون کلاس باز می‌شه. هر ده ظاهر رو اینجا می‌تونی ببینی. خط کوچیک زیر شماره هم سطح فعلیته.",
  },
  {
    page: "missions",
    target: ".mission",
    title: "مأموریتت رو انجام بده و پاداش بگیر",
    text: "توی هر مأموریت می‌بینی باید چی کار کنی و چقدر پیش رفتی. وقتی کامل شد، «دریافت پاداش» رو بزن. بعضی مأموریت‌ها کنار XP، سکهٔ RC هم دارن و سفارش‌هات می‌تونن پیشرفتشون رو بیشتر کنن.",
  },
  {
    page: "achievements",
    target: ".achievement",
    title: "نشان‌هات رو جمع کن",
    text: "با کشف محصول‌ها، فعالیت با دوست‌ها و بالا رفتن سطح، نشان تازه باز می‌کنی. شرط و پاداش هر نشان همین‌جا نوشته شده. سکهٔ RC رو از مأموریت‌ها و دستاوردهایی می‌گیری که پاداش RC دارن.",
  },
  {
    page: "shop",
    target: ".card",
    title: "سکه‌هات رو خرج جایزه کن",
    text: "با RC می‌تونی نوشیدنی، نوبت بازی، یادگاری یا برنامهٔ ویژه بگیری. توی جزئیات هر جایزه می‌بینی چند تا مونده، چقدر RC می‌خواد و از چه سطحی می‌تونی بگیریش. وقتی تأیید کنی، سکه‌هات کم می‌شن و کد تحویل می‌گیری.",
  },
  {
    page: "rewards",
    target: ".account-main",
    title: "کد جایزه‌ت اینجاست",
    text: "جایزه‌هایی که گرفتی و کدهاشون اینجا می‌مونن. موقع تحویل، کد رو به صندوقدار بده. توی دمو هم صندوقدار تحویل رو روی همین حساب ثبت می‌کنه.",
  },
  {
    page: "archive",
    target: ".account-main .box",
    title: "دفتر کشف‌هات رو کامل کن",
    text: "اولین باری که یه محصول سفارش بدی، کارتش باز می‌شه. توی هر دسته می‌بینی چه چیزهایی رو امتحان کردی. کامل کردن بعضی مجموعه‌ها یه دستاورد و پاداشش رو برات باز می‌کنه.",
  },
  {
    page: "events",
    target: ".event-card",
    title: "شب رقابت یا دورهمی؟",
    text: "مسابقه‌ها، شب بازی و دورهمی قهوه توی تقویمن. روی هر رویداد بزن تا زمان، ظرفیت، قوانین و جایزه‌ش رو ببینی. ثبت‌نام می‌تونه مأموریتت رو جلو ببره و اسم قهرمان‌ها هم توی تالار افتخارات میاد.",
  },
  {
    page: "friends",
    target: ".account-main .box",
    title: "هم‌بازی‌هات رو پیدا کن",
    text: "بازیکن‌ها رو جستجو کن، پروفایلشون رو ببین و درخواست دوستی بفرست. درخواست‌هایی که بهت می‌رسن رو هم می‌تونی قبول یا رد کنی. بعد دوست‌هات رو به گروهت دعوت کن.",
  },
  {
    page: "squads",
    target: ".guild-card",
    title: "با دوست‌هات گروه بساز",
    text: "عضو یه گروه شو یا گروه خودت رو بساز. با هم توی رویدادها شرکت کنین و مأموریت گروهی انجام بدین تا Guild XP بگیرین.",
  },
  {
    page: "activity",
    target: ".account-main .box",
    title: "ببین تا کجا پیش رفتی",
    text: "سفارش‌ها، فعالیت‌ها و گردش RCت اینجا ثبت می‌شن. توی تنظیمات هم می‌تونی اسم کاربری‌ت رو عوض کنی و انتخاب کنی که بقیه رتبه‌ت رو ببینن یا نه.",
  },
  {
    page: "dashboard",
    target: ".command-hud",
    title: "وقت اولین سفارش رسیده",
    text: "محصولت رو انتخاب کن، XP بگیر و سطح کاراکترت رو بالا ببر. پاداش مأموریت‌ها و نشان‌هات رو هم بگیر تا بتونی با RC جایزه انتخاب کنی. هر وقت خواستی، از منوی سایت دوباره صدام کن.",
  },
];
const Guide = {
  state: readGuideState(),
  active: false,
  busy: false,
  pendingOrder: null,
  returnPage: "menu",
  returnScroll: 0,
  trigger: null,
  index: 0,
  interceptOrder(productId) {
    if (this.state.status || ["admin", "staff"].includes(db.role)) return false;
    this.pendingOrder = productId;
    this.invite();
    return true;
  },
  invite(resume = false) {
    closeModal();
    this.trigger = document.activeElement;
    this.returnPage = resume ? this.state.returnPage || "menu" : route();
    this.returnScroll = resume ? this.state.returnScroll || 0 : window.scrollY;
    this.index = resume ? this.state.step || 0 : 0;
    const dialog = $("#guide-dialog");
    dialog.innerHTML = renderTemplate("guide/invite.html", {
      resume,
      pendingOrder: this.pendingOrder,
    });
    dialog.classList.remove("teaching");
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("#guide-title").focus();
  },
  async start() {
    if (this.busy) return;
    this.active = true;
    if (!db.accounts[db.current]) {
      guidePreviewAccount = seedPlayer("active");
      guidePreviewAccount.name = "PIX_Demo";
    }
    await this.showStep(this.index);
  },
  async showStep(index) {
    if (this.busy || !this.active) return;
    this.busy = true;
    this.index = Math.min(guideSteps.length - 1, Math.max(0, index));
    const step = guideSteps[this.index];
    this.save("active");
    const dialog = $("#guide-dialog");
    dialog.classList.add("teaching");
    dialog.setAttribute("aria-busy", "true");
    try {
      await modules();
      await this.visit(step.page);
      if (!this.active) return;
      dialog.innerHTML = renderTemplate("guide/step.html", {
        step,
        index: this.index,
        total: guideSteps.length,
        preview: !!guidePreviewAccount,
      });
      this.scrollToTarget();
      this.position();
      dialog.querySelector("#guide-title").focus({
        preventScroll: true,
      });
    } finally {
      this.busy = false;
      dialog.removeAttribute("aria-busy");
    }
  },
  async visit(page) {
    if (route() === page) {
      await draw(false);
      return;
    }
    await new Promise((resolve) => {
      const onRendered = (event) => {
        if (event.detail !== page) return;
        document.removeEventListener("respawn:page-rendered", onRendered);
        resolve();
      };
      document.addEventListener("respawn:page-rendered", onRendered);
      location.hash = page;
    });
  },
  target() {
    return $("#main " + guideSteps[this.index].target) || $("#main .account-main") || $("#main");
  },
  scrollToTarget() {
    const rect = this.target().getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + rect.top - 95,
      behavior: "instant",
    });
  },
  position() {
    if (!this.active) return;
    const dialog = $("#guide-dialog");
    const focus = dialog.querySelector(".guide-focus");
    const card = dialog.querySelector(".guide-step");
    if (!focus || !card) return;
    const rect = this.target().getBoundingClientRect();
    const mobile = window.innerWidth <= 760;
    const availableHeight = mobile
      ? window.innerHeight - card.offsetHeight - 130
      : window.innerHeight - 120;
    focus.style.left = Math.max(8, rect.left - 7) + "px";
    focus.style.top = Math.max(70, rect.top - 7) + "px";
    focus.style.width = Math.min(window.innerWidth - 16, rect.width + 14) + "px";
    focus.style.height = Math.max(24, Math.min(rect.height + 14, availableHeight)) + "px";
    card.classList.toggle(
      "guide-card-left",
      !mobile && rect.left + rect.width / 2 > window.innerWidth / 2,
    );
  },
  async finish(skipped = false) {
    if (this.busy) return;
    const wasActive = this.active;
    this.active = false;
    this.save(skipped ? "skipped" : "completed");
    guidePreviewAccount = null;
    $("#guide-dialog").close();
    const pending = this.pendingOrder;
    this.pendingOrder = null;
    if (wasActive) {
      await this.visit(pending ? "menu" : this.returnPage);
      window.scrollTo({
        top: this.returnScroll,
        behavior: "instant",
      });
    }
    if (pending) {
      if (skipped && !wasActive) {
        await modules();
        actions.order(pending);
      } else {
        await productDetailProxy(pending);
      }
    } else if (this.trigger?.isConnected) {
      this.trigger.focus({
        preventScroll: true,
      });
    }
  },
  save(status) {
    this.state = {
      status,
      step: this.index,
    };
    if (status === "active") {
      this.state.returnPage = this.returnPage;
      this.state.returnScroll = this.returnScroll;
      this.state.pendingOrder = this.pendingOrder;
    }
    try {
      localStorage.setItem(GUIDE_KEY, JSON.stringify(this.state));
    } catch {}
  },
  restore() {
    if (this.state.status === "active") {
      this.pendingOrder = this.state.pendingOrder || null;
      this.invite(true);
    }
  },
};
function readGuideState() {
  try {
    const saved = JSON.parse(localStorage.getItem(GUIDE_KEY));
    if (saved && ["active", "completed", "skipped"].includes(saved.status)) {
      saved.step = Number.isInteger(saved.step) ? Math.min(guideSteps.length - 1, Math.max(0, saved.step)) : 0;
      return saved;
    }
  } catch {}
  return {};
}
document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-guide]");
  if (!control) return;
  if (control.dataset.guide === "start") await Guide.start();
  if (control.dataset.guide === "skip") await Guide.finish(true);
  if (control.dataset.guide === "previous") await Guide.showStep(Guide.index - 1);
  if (control.dataset.guide === "next") {
    if (Guide.index === guideSteps.length - 1) await Guide.finish();
    else await Guide.showStep(Guide.index + 1);
  }
});
$("#guide-dialog").addEventListener("cancel", (event) => {
  event.preventDefault();
  Guide.finish(true);
});
window.addEventListener("scroll", () => Guide.position(), {
  passive: true,
});
window.addEventListener("resize", () => Guide.position());
