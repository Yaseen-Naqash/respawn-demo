"use strict";

// User actions and demo scenarios. Page markup lives in /html.
function chooseScenario(id) {
  effects = [];
  cart = [];
  verifyCode = "";
  if (id === "new") {
    db.role = "guest";
    db.current = null;
    joinStep = 0;
    newName = "";
    loginNumber = "";
    chosenClass = 0;
    chosenStage = 0;
    persist();
    navigate("join");
    return;
  }
  if (id === "admin" || id === "staff") {
    db.role = id;
    db.current = null;
    persist();
    navigate(id);
    return;
  }
  db.current = id;
  db.role = "player";
  persist();
  navigate("dashboard");
  notify("وارد شدی · " + player().name);
}
function notifications() {
  const account = player();
  const notes = [
    ...db.notices.filter(
      (n) =>
        !n.audience ||
        n.audience === "all" ||
        (account && n.audience === classData[account.cls][0]),
    ),
    ...(account?.activity || []),
  ].sort((a, b) => b.at - a.at);
  modal(
    renderTemplate("dialogs/notifications.html", {
      account,
      notes,
    }),
  );
}
function sendFriend(id) {
  if (!enterNeeded()) return;
  const account = player();
  if (
    !allPlayers().some((profile) => profile.id === id) ||
    account.friends.includes(id) ||
    account.sent.includes(id)
  )
    return notify("این بازیکن یا دوستته یا قبلاً براش درخواست فرستادی.");
  if (account.requests.includes(id)) return notify("این بازیکن بهت درخواست داده. توی بخش دوست‌ها ببینش.");
  account.sent.push(id);
  log(account, "ارسال درخواست دوستی به " + allPlayers().find((profile) => profile.id === id).name);
  persist();
  closeModal();
  draw(false);
  notify("درخواست دوستی ارسال شد.");
}
function createMemoryForm() {
  if (!enterNeeded()) return;
  modal(renderTemplate("dialogs/create-memory-form.html", {}));
}
async function runDemo(id) {
  const account = player();
  if (db.role !== "player" || !account) return;
  closeModal();
  if (id === "select") {
    modal(selector(chosenClass, chosenStage, "preview-class"), true);
    return;
  }
  if (id === "evolution") {
    effect(
      "CHARACTER EVOLUTION COMPLETE",
      "نگاهی به فرم سطح بعد",
      "scan",
      hologramPortrait(account.cls, Math.min(thresholds.length, levelOf(account.xp) + 1)),
    );
    showEffects();
    return;
  }
  if (id === "publish") {
    chooseScenario("admin");
    adminTab = "quests";
    await draw(false);
    editAdmin("quest:");
    return;
  }
  if (id === "order") placeOrder(account, ["p12"]);
  if (id === "level") {
    const nextLevelXP = thresholds[levelOf(account.xp)];
    if (!nextLevelXP) return notify("این بازیکن به بالاترین سطح رسیده.");
    const item = allProducts().find((item) => item.available && !item.gate && item.xp > 0);
    if (!item) return notify("فعلاً محصولی که XP بده موجود نیست.");
    placeOrder(account, Array(Math.ceil((nextLevelXP - account.xp) / item.xp)).fill(item.id));
  }
  if (id === "quest" || id === "earn") {
    let query = allQuests().find(
      (quest) =>
        questOpen(account, quest) &&
        !account.claims.includes(quest.id) &&
        quest.rc &&
        progress(account, quest.metric) >= quest.target,
    );
    if (!query) {
      query = {
        id: uid("demo-q"),
        name: "کشف باریستا",
        en: "Barista Signal",
        metric: "order",
        target: account.orders.length + 1,
        xp: 50,
        rc: 15,
        duration: 7,
        end: now() + 7 * day,
        img: world("cafe"),
        type: "نمایشی",
        difficulty: "آسان",
      };
      db.extraQuests.push(query);
      if (!placeOrder(account, ["p0"])) return;
    }
    claim(account, query.id);
  }
  if (id === "legendary") {
    const quest = {
      id: "a-demo-legend",
      name: "District Legend",
      en: "District Legend",
      metric: "set",
      target: 1,
      xp: 80,
      rc: 40,
      rarity: "Legendary",
      badge: "trophy",
    };
    if (!allAwards().some((a) => a.id === quest.id)) db.extraAwards.push(quest);
    if (account.awards.includes(quest.id)) return notify("این نشان رو قبلاً گرفتی.");
    if (progress(account, "set") < 1)
      placeOrder(
        account,
        allProducts()
          .filter((item) => item.cat === 0 && !account.discovered.includes(item.id))
          .map((item) => item.id),
      );
    claim(account, quest.id);
  }
  if (id === "collection") {
    const group = cats
      .map((_, c) =>
        allProducts().filter((item) => item.cat === c && !account.discovered.includes(item.id)),
      )
      .find((guild) => guild.length && guild.every((item) => item.available));
    if (!group) return notify("مجموعهٔ آمادهٔ دیگه‌ای برای کامل کردن نمونده.");
    placeOrder(
      account,
      group.map((item) => item.id),
    );
  }
  if (id === "secret") {
    let item = allProducts()
      .filter((item) => item.gate?.[0] === "level" && !unlocked(account, item))
      .sort((a, b) => a.gate[1] - b.gate[1])[0];
    if (!item) {
      navigate("classified");
      return notify("همهٔ پرونده‌هایی که به سطح ربط دارن باز شدن.");
    }
    const product = allProducts().find((item) => item.available && !item.gate && item.xp > 0);
    if (!product) return notify("فعلاً محصولی که XP بده موجود نیست.");
    placeOrder(
      account,
      Array(Math.ceil((thresholds[item.gate[1] - 1] - account.xp) / product.xp)).fill(product.id),
    );
  }
  if (id === "redeem") {
    const r = allRewards().find(
      (r) =>
        r.price <= account.rc && r.stock > (db.sold[r.id] || 0) && levelOf(account.xp) >= r.min,
    );
    if (!r) return notify("اول از یه مأموریت RC بگیر.");
    redeem(account, r.id);
  }
  updateAfter();
}
const actions = {
  close: () => {
    effects = [];
    closeModal();
  },
  effect: () => {
    closeModal();
    showEffects();
  },
  sound: () => {
    db.sound = !db.sound;
    persist();
    tone();
    shell(route());
    notify(db.sound ? "صدای سایت روشن شد." : "صدای سایت خاموش شد.");
  },
  nav: openNavigation,
  guide: () => {
    Guide.pendingOrder = null;
    Guide.invite();
  },
  demo: demoOpen,
  "demo-login": () => chooseScenario("active"),
  scenario: chooseScenario,
  "run-demo": runDemo,
  "reset-prompt": () => modal(renderTemplate("dialogs/reset-prompt.html", {})),
  reset: () => {
    db = freshState();
    effects = [];
    cart = [];
    verifyCode = "";
    persist();
    navigate("home");
    notify("دمو از اول شروع شد.");
  },
  slide: (id) => {
    slideIndex = +id;
    $(".hero").outerHTML = hero();
  },
  "next-slide": () => actions.slide((slideIndex + 1) % slides.length),
  "home-class": (id) => {
    homeClass = +id;
    $("#home-identity").innerHTML = classShow();
    $("#home-identity [aria-pressed='true']")?.focus({ preventScroll: true });
  },
  "skip-boot": () => $(".boot")?.remove(),
  product: productDetailProxy,
  "menu-flag": (id) => {
    filters.menuFlag = id;
    draw(false);
  },
  "menu-cat": (id) => {
    filters.cat = id;
    draw(false);
  },
  "clear-menu": () => {
    filters.cat = filters.menuFlag = "all";
    filters.search = "";
    draw(false);
  },
  order: (id) => {
    if (Guide.interceptOrder(id)) return;
    if (enterNeeded() && placeOrder(player(), [id])) updateAfter();
  },
  book: openBooking,
  "event-filter": (id) => {
    filters.event = id;
    draw(false);
  },
  event: (id) => eventDetail(id),
  "join-event": (id) => {
    if (!enterNeeded()) return;
    const account = player();
    const e = allEvents().find((v) => v.id === id);
    if (!e || e.at <= now() || account.events.includes(id) || participantCount(e) >= e.capacity)
      return notify("فعلاً نمی‌تونی برای این رویداد ثبت‌نام کنی.");
    mutate(account, () => {
      account.events.push(id);
      if (account.guild) {
        account.flags.guildEvent = (account.flags.guildEvent || 0) + 1;
        db.guildXP[account.guild] = (db.guildXP[account.guild] || 0) + 30;
      }
      log(account, "شرکت نمایشی در " + e.name);
    });
    updateAfter();
    notify("ثبت‌نام رویداد انجام شد.");
  },
  "rank-tab": (id) => {
    filters.rank = id;
    draw(false);
  },
  "rank-period": (id) => {
    filters.period = id;
    draw(false);
  },
  profile: (id) => publicProfile(id),
  "mem-filter": (id) => {
    filters.memory = id;
    draw(false);
  },
  "hall-filter": (id) => {
    filters.hall = id;
    draw(false);
  },
  memory: (id) => memoryDetail(id),
  "memory-form": () => createMemoryForm(),
  fullscreen: () => {
    const el = $(".viewer");
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen)
      el.requestFullscreen().catch(() => notify("توی این مرورگر نمی‌شه تمام‌صفحه دید."));
    else el.classList.toggle("expanded");
  },
  "choose-class": (id) => {
    chosenClass = +id;
    draw(false);
    tone(330);
  },
  "preview-class": (id) => {
    chosenClass = +id;
    modal(selector(chosenClass, chosenStage, "preview-class"), true);
  },
  stage: (id) => {
    chosenStage = +id;
    if ($("#dialog").open) modal(selector(chosenClass, chosenStage, "preview-class"), true);
    else draw(false);
  },
  "preview-level": async (id) => {
    const level = Number(id);
    if (route() !== "character" || !Number.isInteger(level) || level < 1 || level > thresholds.length) return;
    const account = player();
    selectedAppearanceLevel = account && level === levelOf(account.xp) ? null : level;
    await draw(false);
    document.querySelector('.appearance-levels [aria-pressed="true"]')?.focus({ preventScroll: true });
  },
  "confirm-class": () => {
    joinStep = 4;
    draw(false);
  },
  "join-back": () => {
    joinStep = 3;
    draw(false);
  },
  "finish-join": () => {
    if (joinStep !== 4 || !newName) return;
    const key = uid("player");
    db.accounts[key] = newPlayer(newName, chosenClass);
    db.current = key;
    db.role = "player";
    log(player(), "ساخت کاراکتر");
    persist();
    joinStep = 0;
    loginNumber = "";
    newName = "";
    navigate("dashboard");
    effect(
      "CHARACTER CREATED",
      "PLAYER IDENTITY CONFIRMED · LEVEL 01",
      "user",
      charImage(chosenClass, 0),
    );
    showEffects();
  },
  logout: () => {
    db.current = null;
    db.role = "guest";
    persist();
    navigate("home");
  },
  "quest-tab": (id) => {
    questTab = id;
    draw(false);
  },
  "award-tab": (id) => {
    awardTab = id;
    draw(false);
  },
  objective: (id) => objective(id),
  claim: (id) => {
    if (enterNeeded() && claim(player(), id)) updateAfter();
  },
  signal: () => {
    if (!enterNeeded()) return;
    mutate(player(), () => {
      player().flags.signal = 1;
      log(player(), "کشف فرکانس پنهان منطقه");
    });
    updateAfter();
  },
  "shop-cat": (id) => {
    shopCat = id;
    draw(false);
  },
  "reward-detail": (id) => rewardDetail(id),
  redeem: (id) => {
    if (enterNeeded() && redeem(player(), id)) updateAfter();
  },
  "archive-cat": (id) => {
    archiveCat = +id;
    draw(false);
  },
  "friend-tab": (id) => {
    friendTab = id;
    draw(false);
  },
  "friend-send": sendFriend,
  "accept-friend": (id) => {
    const account = player();
    if (!account?.requests.includes(id)) return;
    mutate(account, () => {
      account.friends.push(id);
      account.requests = account.requests.filter((v) => v !== id);
      log(account, "پذیرش درخواست دوستی");
    });
    updateAfter();
  },
  "reject-friend": (id) => {
    const account = player();
    if (!account) return;
    account.requests = account.requests.filter((v) => v !== id);
    persist();
    draw(false);
  },
  "create-guild": () => {
    if (!enterNeeded()) return;
    modal(renderTemplate("dialogs/create-guild.html", {}));
  },
  "guild-detail": (id) => guildDetail(id),
  "join-guild": (id) => {
    if (!enterNeeded()) return;
    const account = player();
    mutate(account, () => {
      account.guild = id;
      account.invites = [];
      db.guildEdits[id] = {
        ...db.guildEdits[id],
        last: "پیوستن " + account.name,
      };
      log(account, "عضویت در " + allGuilds().find((guild) => guild.id === id).name);
    });
    updateAfter();
  },
  "leave-guild": () => {
    if (!player()) return;
    player().guild = null;
    player().invites = [];
    log(player(), "خروج از گروه");
    persist();
    updateAfter();
  },
  "guild-invite": (id) => {
    const account = player();
    if (!account?.guild || !account.friends.includes(id) || account.invites.includes(id)) return;
    account.invites.push(id);
    log(account, "ارسال دعوت گروه به " + allPlayers().find((profile) => profile.id === id).name);
    persist();
    draw(false);
    notify("دعوت گروه ارسال شد.");
  },
  notifications,
  "admin-tab": (id) => {
    adminTab = id;
    draw(false);
  },
  "admin-edit": (id) => editAdmin(id),
  "cart-remove": (id) => {
    cart.splice(+id, 1);
    draw(false);
  },
  "staff-order": () => {
    if (!["admin", "staff"].includes(db.role) || !cart.length) return;
    if (placeOrder(db.accounts[staffAccount], cart.slice())) {
      cart = [];
      updateAfter();
    }
  },
  deliver: (code) => {
    if (!["admin", "staff"].includes(db.role)) return;
    for (const account of Object.values(db.accounts)) {
      const r = account.redeemed.find((r) => r.code === code && !r.delivered);
      if (r) {
        r.delivered = true;
        log(account, "تحویل جایزه " + r.name);
        persist();
        draw(false);
        notify("تحویل جایزه ثبت شد.");
        return;
      }
    }
    notify("کد درست نیست یا جایزه‌ش قبلاً تحویل داده شده.");
  },
  "review-memory": (id) => {
    if (!adminOK()) return;
    const memory = db.submissions.find((memory) => memory.id === id);
    modal(
      renderTemplate("dialogs/review-memory.html", {
        id,
        memory,
      }),
    );
  },
  moderate: (token) => {
    if (!adminOK()) return;
    const [choice, id] = token.split(":");
    const memory = db.submissions.find((memory) => memory.id === id);
    if (!memory?.consent) return;
    memory.approved = choice === "ok";
    memory.rejected = !memory.approved;
    persist();
    updateAfter();
  },
  "remove-boot": () => $(".boot")?.remove(),
};
async function demoOpen() {
  await modules();
  demoPanel();
}
async function productDetailProxy(id) {
  await modules();
  productDetail(id);
}
