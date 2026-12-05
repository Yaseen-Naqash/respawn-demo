"use strict";

// Connect HTML data-act and data-form attributes to their handlers.
document.addEventListener("click", async (event) => {
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor) {
    if (anchor.classList.contains("skip")) {
      event.preventDefault();
      $("#main").focus();
      return;
    }
    closeModal();
    tone(180);
    return;
  }
  const button = event.target.closest("button[data-act]");
  if (!button || button.disabled) return;
  const action = button.dataset.act;
  if (
    !["sound", "slide", "next-slide", "home-class", "skip-boot", "close", "effect", "nav"].includes(
      action,
    )
  )
    await modules();
  if (action !== "sound") tone(220);
  await actions[action]?.(button.dataset.id, button);
});
document.addEventListener("input", (event) => {
  const input = event.target;
  if (input.dataset.input === "menu") {
    filters.search = input.value;
    $("#menu-results").innerHTML = menuCards();
  }
  if (input.dataset.input === "friends") {
    friendQuery = input.value;
    $("#friends-list").innerHTML = friendRows();
  }
  if (input.name === "name" && $("#sms-preview"))
    $("#sms-preview").textContent =
      "پیش‌نمایش پیامک · مأموریت «" + input.value + "» در ریسپان منتشر شد.";
});
document.addEventListener("change", (event) => {
  const input = event.target;
  if (["year", "month", "rankClass"].includes(input.name)) {
    filters[input.name] = input.value;
    draw(false);
  }
  if (input.name === "staffAccount") {
    staffAccount = input.value;
    cart = [];
    verifyCode = "";
    draw(false);
  }
});
const digits = (v) =>
  String(v)
    .replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
document.addEventListener("submit", async (event) => {
  const formElement = event.target.closest("form[data-form]");
  if (!formElement) return;
  event.preventDefault();
  const formData = new FormData(formElement);
  const values = Object.fromEntries(formData);
  const formType = formElement.dataset.form;
  const id = formElement.dataset.id;
  const account = player();
  if (formType === "join") {
    if (joinStep === 0) {
      const n = digits(values.phone.trim());
      if (!/^(09\d{9}|\+989\d{9})$/.test(n))
        return notify("شماره رو یازده‌رقمی وارد کن و با ۰۹ شروعش کن.");
      loginNumber = n;
    }
    if (joinStep === 1 && digits(values.otp) !== "123456") return notify("کد آزمایشی 123456ـه.");
    if (joinStep === 2) {
      newName = values.username.trim();
      if (
        newName.length < 3 ||
        Object.values(db.accounts).some((a) => a.name.toLowerCase() === newName.toLowerCase())
      )
        return notify("یه اسم کاربری دیگه با حداقل سه حرف انتخاب کن.");
    }
    joinStep++;
    draw(false);
    return;
  }
  if (formType === "book" && account) return submitBooking(formElement, account, id, values);
  if (formType === "puzzle" && enterNeeded()) {
    if (values.code.trim().toUpperCase() !== "NEON")
      return notify("رمز درست نیست. راهنماش رو یه نگاه بنداز.");
    mutate(account, () => {
      account.flags.puzzle = 1;
      log(account, "حل رمز منطقه");
    });
    updateAfter();
  }
  if (formType === "settings" && account) {
    const n = values.name.trim();
    if (n.length < 3) return notify("اسم کاربری باید حداقل سه حرف داشته باشه.");
    account.name = n;
    account.public = formData.has("public");
    persist();
    draw(false);
    notify("تنظیمات ذخیره شد.");
  }
  if (formType === "guild" && account) {
    const name = values.name.trim();
    if (
      name.length < 3 ||
      allGuilds().some((guild) => guild.name.toLowerCase() === name.toLowerCase())
    )
      return notify("یه اسم دیگه برای گروه انتخاب کن.");
    mutate(account, () => {
      const guild = {
        id: uid("g"),
        name,
        desc: values.desc,
        leader: db.current,
        icon: values.icon,
        color: classData[account.cls][3],
        xp: 0,
      };
      db.squads.push(guild);
      account.guild = guild.id;
      account.flags.founder = 1;
      account.invites = [];
      log(account, "ساخت گروه " + name);
      effect("GUILD CREATED", name, "hex");
    });
    updateAfter();
  }
  if (formType === "memory" && account) {
    const file = formData.get("file");
    if (file.size > 1024 * 1024) return notify("حجم فایل باید حداکثر یه مگابایت باشه.");
    if (
      file.size &&
      !["image/png", "image/jpeg", "image/webp", "video/mp4", "video/webm"].includes(file.type)
    )
      return notify("این نوع فایل پشتیبانی نمی‌شه.");
    let data = "";
    if (file.size) {
      data = await new Promise((ok, fail) => {
        const reader = new FileReader();
        reader.onload = () => ok(reader.result);
        reader.onerror = fail;
        reader.readAsDataURL(file);
      });
    }
    if (JSON.stringify(db).length + data.length > 4200000)
      return notify("دمو فضای کافی نداره. یه فایل کوچیک‌تر انتخاب کن.");
    const video = file.type.startsWith("video/");
    mutate(account, () => {
      db.submissions.unshift({
        id: uid("memory"),
        name: values.name.trim(),
        desc: values.desc.trim(),
        date: now(),
        type: "گردهمایی",
        img: !video && data ? data : world("chronicle"),
        src: video ? data : "",
        video,
        consent: formData.has("consent"),
        approved: false,
        author: db.current,
        gid: account.guild,
      });
      account.flags.memory = (account.flags.memory || 0) + 1;
      log(account, "ارسال خاطره برای بررسی");
    });
    updateAfter();
    notify("خاطره‌ت برای بررسی به مدیر رسید.");
  }
  if (formType === "admin") saveAdmin(id, formData);
  if (formType === "cart" && ["admin", "staff"].includes(db.role)) {
    cart.push(...Array(+values.qty).fill(values.product));
    draw(false);
  }
  if (formType === "verify" && ["admin", "staff"].includes(db.role)) {
    verifyCode = values.code.trim().toUpperCase();
    draw(false);
  }
});
window.addEventListener("hashchange", () => {
  if (!effects.length && !$("#dialog .celebrate")) closeModal();
  draw();
});
$("#dialog").addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  document
    .querySelectorAll('[data-act="nav"]')
    .forEach((button) => button.setAttribute("aria-expanded", "false"));
});
$("#dialog").addEventListener("cancel", () => {
  effects = [];
});
$("#dialog").addEventListener("click", (e) => {
  if (e.target === $("#dialog")) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      effects = [];
      closeModal();
    }
  }
});
const motion = matchMedia("(prefers-reduced-motion: reduce)"),
  fine = matchMedia("(pointer: fine)");
document.addEventListener(
  "pointermove",
  (event) => {
    if (!fine.matches || motion.matches) return;
    const scene = event.target.closest(".hero, .creator");
    if (!scene) return;
    const bounds = scene.getBoundingClientRect();
    scene.style.setProperty("--mx", ((event.clientX - bounds.left) / bounds.width - 0.5) * 8 + "px");
    scene.style.setProperty("--my", ((event.clientY - bounds.top) / bounds.height - 0.5) * 6 + "px");
  },
  {
    passive: true,
  },
);
setInterval(() => {
  const el = $("[data-countdown]");
  if (el && !document.hidden) el.textContent = countdown(+el.dataset.countdown);
}, 30000);
