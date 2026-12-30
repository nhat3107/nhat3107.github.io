(function () {
  "use strict";

  const D = SITE_DATA;
  // localStorage có thể bị chặn (chế độ riêng tư, trình duyệt trong app) — fallback về bộ nhớ tạm
  const memory = {};
  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return k in memory ? memory[k] : null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
        memory[k] = String(v);
      }
    }
  };
  const STORAGE_LANG = "grad-lang";
  const STORAGE_THEME = "grad-theme";

  let lang = store.get(STORAGE_LANG) || "vi";
  let theme = store.get(STORAGE_THEME) || "dark";
  const page = document.body.dataset.page;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Lấy chuỗi theo ngôn ngữ hiện tại (hỗ trợ cả chuỗi thường)
  const t = (v) => (v && typeof v === "object" ? v[lang] ?? v.vi : v ?? "");
  const ui = (key) => D.ui[lang][key] ?? key;
  const $ = (sel) => document.querySelector(sel);

  function formatDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US", { day: "2-digit", month: "long", year: "numeric" });
  }

  /* ---------- Header & Footer ---------- */
  function renderHeader() {
    const links = [
      { href: "index.html", key: "navHome", id: "home" },
      { href: "achievements.html", key: "navAchievements", id: "achievements" },
      { href: "work.html", key: "navWork", id: "work" }
    ];
    $("#site-header").innerHTML = `
      <nav class="nav">
        <a class="brand" href="index.html">&gt;_ ${esc(D.profile.handle)}<span class="cursor">█</span></a>
        <button class="nav-burger" aria-label="Menu" aria-expanded="false">☰</button>
        <ul class="nav-links">
          ${links
            .map((l) => `<li><a href="${l.href}" class="${l.id === page ? "active" : ""}">${esc(ui(l.key))}</a></li>`)
            .join("")}
        </ul>
        <div class="nav-actions">
          <button class="btn-icon" id="invite-open" title="${esc(ui("openInvite"))}" aria-label="${esc(ui("openInvite"))}">💌</button>
          <button class="btn-icon" id="lang-toggle" title="Language">${lang === "vi" ? "EN" : "VI"}</button>
          <button class="btn-icon" id="theme-toggle" title="${esc(ui("themeToggle"))}">${theme === "dark" ? "☀" : "☾"}</button>
        </div>
      </nav>`;

    $("#invite-open").addEventListener("click", () => openWelcome(guestName() ? "card" : "name"));
    $("#lang-toggle").addEventListener("click", () => setLang(lang === "vi" ? "en" : "vi"));
    $("#theme-toggle").addEventListener("click", () => {
      theme = theme === "dark" ? "light" : "dark";
      store.set(STORAGE_THEME, theme);
      applyTheme();
      renderHeader();
      if (game) game.redraw();
    });
    const burger = $(".nav-burger");
    burger.addEventListener("click", () => {
      const open = $(".nav-links").classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
  }

  function renderFooter() {
    $("#site-footer").innerHTML = `
      <p>© ${new Date().getFullYear()} ${esc(D.profile.name)} — ${esc(ui("footer"))}</p>`;
  }

  /* ---------- Shared ---------- */
  function timelineHTML(items) {
    return `<ol class="timeline">${items
      .map(
        (i) => `
        <li class="timeline-item reveal">
          <span class="timeline-date">${esc(t(i.date))}</span>
          <h3>${esc(t(i.title))}</h3>
          <p>${esc(t(i.desc))}</p>
        </li>`
      )
      .join("")}</ol>`;
  }

  /* ---------- Pages ---------- */
  function renderHome() {
    const p = D.profile;
    $("#content").innerHTML = `
      <section class="hero">
        <div class="hero-avatar"><img src="${esc(p.avatar)}" alt="${esc(p.name)}"></div>
        <p class="prompt">$ ${esc(ui("heroGreeting"))}</p>
        <h1 class="glitch" data-text="${esc(p.name)}" aria-label="${esc(p.name)}">${esc(p.name)}</h1>
        <p class="typing" id="typing"></p>
        <div class="hero-meta">
          <span>🎓 ${esc(t(p.university))}</span>
          <span>💻 ${esc(ui("majorLabel"))}: ${esc(t(p.major))}</span>
          <span>📅 ${esc(ui("graduationOn"))}: ${esc(formatDate(p.graduationDate))}</span>
        </div>
        ${p.quote ? `<blockquote class="quote">“${esc(t(p.quote))}”</blockquote>` : ""}
      </section>

      <section class="section reveal">
        <h2 class="section-title">// ${esc(ui("about"))}</h2>
        <div class="card terminal">
          <div class="terminal-bar"><span></span><span></span><span></span></div>
          <p><span class="prompt">root@grad:~$</span> cat about.txt</p>
          <p>${esc(t(p.bio))}</p>
        </div>
      </section>

      <section class="section">
        <h2 class="section-title reveal">// ${esc(ui("journey"))}</h2>
        ${timelineHTML(D.timeline)}
      </section>

      <section class="section reveal">
        <h2 class="section-title">// ${esc(ui("contact"))}</h2>
        <div class="contacts">
          ${p.contacts
            .map((c) => `<a class="card contact" href="${esc(c.url)}" target="_blank" rel="noopener"><strong>${esc(c.label)}</strong><span>${esc(c.value)}</span></a>`)
            .join("")}
        </div>
      </section>

      <section class="section reveal">
        <h2 class="section-title">// ${esc(D.gameLabels.title)}</h2>
        <div class="game-wrap" lang="en">
          <canvas id="game" class="game-canvas" tabindex="0" aria-label="${esc(D.gameLabels.title)}"></canvas>
          <p class="game-hint">${esc(D.gameLabels.hint)}</p>
        </div>
      </section>`;
    typeText($("#typing"), t(p.title));
    setupGame();
  }

  /* ---------- Mini game + lời mời ---------- */
  let game = null;
  function setupGame() {
    const canvas = $("#game");
    if (!canvas || !window.GradGame) return;
    game = GradGame.create(canvas, {
      labels: D.gameLabels,
      onGameOver: showInvitation
    });
  }

  function ceremonyWhen() {
    const inv = D.invitation || {};
    const d = new Date(D.profile.graduationDate + "T00:00:00");
    const dateStr = d.toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US", {
      weekday: "long",
      day: "2-digit",
      month: lang === "vi" ? "2-digit" : "long",
      year: "numeric"
    });
    return inv.time ? `${t(inv.time)} — ${dateStr}` : dateStr;
  }

  function ceremonyInfoHTML() {
    const inv = D.invitation || {};
    return `
      <dl class="invite-info">
        <dt>📅 ${esc(ui("inviteDate"))}</dt><dd>${esc(ceremonyWhen())}</dd>
        ${inv.location ? `<dt>📍 ${esc(ui("inviteLocation"))}</dt><dd>${esc(t(inv.location))}</dd>` : ""}
      </dl>`;
  }

  function showInvitation(score) {
    const name = guestName();
    let modal = $("#invite-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "invite-modal";
      modal.className = "modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => e.target === modal && closeModal());
      document.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());
    }
    modal.innerHTML = `
      <div class="modal-box">
        <div class="terminal-bar"><span></span><span></span><span></span></div>
        ${langSwitchHTML()}
        <div class="modal-icon">🎓</div>
        <h3 class="modal-title"><span class="modal-gameover" lang="en">GAME OVER</span>${esc(ui("inviteHeading"))}</h3>
        <p class="modal-score">${esc(ui("inviteScore"))}: <strong>${score}</strong></p>
        ${name ? `<p class="modal-guest">${esc(ui("cardDear"))} <strong>${esc(name)}</strong></p>` : ""}
        <p>${esc(ui("inviteMessage"))}</p>
        ${ceremonyInfoHTML()}
        <p class="modal-sign">— ${esc(D.profile.name)}</p>
        <div class="modal-actions">
          <button class="btn" data-action="close">${esc(ui("close"))}</button>
          <button class="btn btn-primary" data-action="replay">${esc(ui("playAgain"))}</button>
        </div>
      </div>`;
    modal.querySelector('[data-action="close"]').onclick = closeModal;
    modal.querySelector('[data-action="replay"]').onclick = () => {
      closeModal();
      $("#game").dispatchEvent(new PointerEvent("pointerdown"));
    };
    modal.querySelectorAll(".lang-switch button").forEach((b) =>
      b.addEventListener("click", () => {
        setLang(b.dataset.lang);
        showInvitation(score);
      })
    );
    modal.classList.add("open");
    modal.querySelector('[data-action="replay"]').focus();
  }

  function closeModal() {
    const modal = $("#invite-modal");
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    const canvas = $("#game");
    if (canvas) canvas.focus({ preventScroll: true });
  }

  /* ---------- Chào mừng lần đầu + thiệp mời ---------- */
  const STORAGE_GUEST = "grad-guest-name";
  const STORAGE_WELCOMED = "grad-welcomed";
  const guestName = () => (store.get(STORAGE_GUEST) || "").trim();
  let welcomeStep = null;
  let draftName = null;

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    store.set(STORAGE_LANG, lang);
    renderAll();
  }

  function openWelcome(step) {
    welcomeStep = step;
    draftName = null;
    let modal = $("#welcome-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "welcome-modal";
      modal.className = "modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => e.target === modal && closeWelcome());
      document.addEventListener("keydown", (e) => e.key === "Escape" && closeWelcome());
    }
    renderWelcome();
    modal.classList.add("open");
  }

  function closeWelcome() {
    const modal = $("#welcome-modal");
    if (!modal || !modal.classList.contains("open")) return;
    store.set(STORAGE_WELCOMED, "1");
    modal.classList.remove("open");
    welcomeStep = null;
  }

  function langSwitchHTML() {
    return `
      <div class="lang-switch" role="group" aria-label="Language">
        ${["vi", "en"]
          .map((l) => `<button type="button" data-lang="${l}" class="${l === lang ? "active" : ""}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`)
          .join("")}
      </div>`;
  }

  function renderWelcome() {
    const modal = $("#welcome-modal");
    if (!modal || !welcomeStep) return;

    if (welcomeStep === "name") {
      const value = draftName ?? guestName();
      modal.innerHTML = `
        <form class="modal-box welcome-box" novalidate>
          <div class="terminal-bar"><span></span><span></span><span></span></div>
          ${langSwitchHTML()}
          <div class="modal-icon">👋</div>
          <h3 class="modal-title">${esc(ui("welcomeTitle"))}</h3>
          <p>${esc(ui("welcomeMessage"))}</p>
          <label class="name-field">
            <span class="prompt">guest@grad:~$</span>
            <input id="guest-name" type="text" maxlength="40" autocomplete="name" required
              placeholder="${esc(ui("namePlaceholder"))}" value="${esc(value)}">
          </label>
          <p class="form-error" role="alert"></p>
          <div class="modal-actions">
            <button type="button" class="btn" data-action="skip">${esc(ui("skip"))}</button>
            <button type="submit" class="btn btn-primary">${esc(ui("continue"))} ▶</button>
          </div>
        </form>`;
      const input = modal.querySelector("#guest-name");
      input.addEventListener("input", () => (draftName = input.value));
      modal.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = input.value.trim();
        if (!name) {
          modal.querySelector(".form-error").textContent = ui("nameRequired");
          input.focus();
          return;
        }
        store.set(STORAGE_GUEST, name);
        store.set(STORAGE_WELCOMED, "1");
        welcomeStep = "card";
        renderWelcome();
      });
      modal.querySelector('[data-action="skip"]').onclick = closeWelcome;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    } else {
      const p = D.profile;
      modal.innerHTML = `
        <div class="modal-box invite-card">
          <div class="terminal-bar"><span></span><span></span><span></span></div>
          ${langSwitchHTML()}
          <p class="card-label">✦ ${esc(ui("cardLabel"))} ✦</p>
          <div class="modal-icon">🎓</div>
          <p class="card-dear">${esc(ui("cardDear"))}</p>
          <h3 class="card-guest">${esc(guestName() || ui("cardGuestFallback"))}</h3>
          <p>${esc(ui("cardBody"))}</p>
          <p class="card-host">${esc(p.name)}</p>
          <p class="card-uni">${esc(t(p.title))} · ${esc(t(p.university))}</p>
          ${ceremonyInfoHTML()}
          ${p.quote ? `<blockquote class="card-quote">“${esc(t(p.quote))}”</blockquote>` : ""}
          <p class="card-closing">${esc(ui("cardClosing"))}</p>
          <p class="modal-sign">— ${esc(p.name)}</p>
          <div class="modal-actions">
            <button type="button" class="btn" data-action="rename">${esc(ui("changeName"))}</button>
            <button type="button" class="btn btn-primary" data-action="close">${esc(ui("close"))}</button>
          </div>
        </div>`;
      modal.querySelector('[data-action="rename"]').onclick = () => {
        welcomeStep = "name";
        renderWelcome();
      };
      modal.querySelector('[data-action="close"]').onclick = closeWelcome;
      modal.querySelector('[data-action="close"]').focus();
    }

    modal.querySelectorAll(".lang-switch button").forEach((b) =>
      b.addEventListener("click", () => {
        setLang(b.dataset.lang);
        renderWelcome();
      })
    );
  }

  function renderAchievements() {
    $("#content").innerHTML = `
      <section class="section">
        <h1 class="page-title">// ${esc(ui("achievementsTitle"))}</h1>
        <p class="page-sub">${esc(ui("achievementsSub"))}</p>
        <div class="grid">
          ${D.achievements
            .map(
              (a) => `
            <article class="card achievement reveal">
              <div class="achievement-icon">${esc(a.icon)}</div>
              ${a.date ? `<span class="badge">${esc(t(a.date))}</span>` : ""}
              <h3>${esc(t(a.title))}</h3>
              <p>${esc(t(a.desc))}</p>
            </article>`
            )
            .join("")}
        </div>
      </section>

      <section class="section reveal">
        <h2 class="section-title">// ${esc(ui("questTitle"))}</h2>
        ${questHTML()}
      </section>`;
    setupQuest();
  }

  /* ---------- Journey Quest (8-bit) ---------- */
  const STATUS_LABEL = { clear: "STAGE CLEAR ★", current: "IN PROGRESS ▶", next: "BOSS STAGE ⚔" };

  function questHTML() {
    const stages = D.timeline;
    const done = stages.filter((s) => s.status === "clear").length;
    const level = stages.filter((s) => s.status !== "next").length;
    const xp = Math.round((done / stages.length) * 100);
    return `
      <div class="quest-screen" tabindex="0" aria-label="${esc(ui("questTitle"))}">
        <div class="quest-hud" lang="en">
          <span>PLAYER <b>${esc(D.profile.handle.split(".")[0].toUpperCase())}</b></span>
          <span>LV <b>${level}</b></span>
          <span class="quest-xp">XP <i style="--xp:${xp}%"></i></span>
          <span>ITEMS <b class="quest-items">${D.achievements.map((a) => esc(a.icon)).join("")}</b></span>
        </div>
        <canvas class="quest-canvas" aria-label="${esc(ui("questTitle"))}"></canvas>
        <div class="quest-controls">
          <button type="button" class="quest-toggle" aria-pressed="false"></button>
        </div>
        <ol class="quest-map">
          ${stages
            .map(
              (s, i) => `
            <li class="quest-stage ${esc(s.status || "clear")}" data-index="${i}">
              <button type="button" class="stage-tile" aria-label="${esc(t(s.title))}">
                <span class="stage-icon">${esc(s.icon || "★")}</span>
              </button>
              <span class="stage-num" lang="en">${s.status === "next" ? "BOSS" : "STAGE " + (i + 1)}</span>
              <span class="stage-date">${esc(t(s.date))}</span>
            </li>`
            )
            .join("")}
        </ol>
        <div class="quest-dialog" aria-live="polite">
          <div class="quest-dialog-head">
            <span class="quest-status" lang="en"></span>
            <span class="quest-date"></span>
          </div>
          <h3 class="quest-title"></h3>
          <p class="quest-desc"></p>
          <span class="quest-next" aria-hidden="true">▼</span>
        </div>
        <p class="quest-hint">${esc(ui("questHint"))}</p>
      </div>`;
  }

  let questTimer;
  let journey = null;
  function setupQuest() {
    const screen = $(".quest-screen");
    if (!screen || !window.GradGame) return;
    const stages = [...screen.querySelectorAll(".quest-stage")];
    const btn = screen.querySelector(".quest-toggle");

    const showStage = (i) => {
      const s = D.timeline[i];
      screen.dataset.active = i;
      stages.forEach((el, j) => el.classList.toggle("active", j === i));
      const status = s.status || "clear";
      const statusEl = screen.querySelector(".quest-status");
      statusEl.textContent = STATUS_LABEL[status];
      statusEl.className = "quest-status " + status;
      screen.querySelector(".quest-date").textContent = t(s.date);
      screen.querySelector(".quest-title").textContent = t(s.title);
      const desc = screen.querySelector(".quest-desc");
      const text = t(s.desc);
      clearTimeout(questTimer);
      let n = 0;
      (function step() {
        desc.textContent = text.slice(0, ++n);
        if (n < text.length) questTimer = setTimeout(step, 18);
      })();
    };

    const setButton = (paused) => {
      btn.textContent = paused ? `▶ ${ui("questResume")}` : `⏸ ${ui("questPause")}`;
      btn.setAttribute("aria-pressed", String(paused));
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    journey = GradGame.createJourney(screen.querySelector(".quest-canvas"), {
      stages: D.timeline.map((s, i) => ({
        icon: s.icon || "★",
        status: s.status || "clear",
        label: s.status === "next" ? "BOSS" : "STAGE " + (i + 1)
      })),
      labels: { paused: "PAUSED", loop: "↻ NEW GAME+" },
      startPaused: reduceMotion,
      onMilestone: showStage,
      onPauseChange: setButton
    });
    setButton(reduceMotion);

    btn.addEventListener("click", () => journey.toggle());
    stages.forEach((el, i) => el.querySelector(".stage-tile").addEventListener("click", () => journey.jumpTo(i)));
    screen.addEventListener("keydown", (e) => {
      if (e.target !== screen) return;
      const cur = journey.current();
      if (e.code === "Space" || e.key === "Enter") journey.toggle();
      else if (e.key === "ArrowRight") journey.jumpTo((cur + 1) % stages.length);
      else if (e.key === "ArrowLeft") journey.jumpTo((cur - 1 + stages.length) % stages.length);
      else return;
      e.preventDefault();
    });
    showStage(0);
  }

  function renderWork() {
    const w = D.work;
    $("#content").innerHTML = `
      <section class="section">
        <h1 class="page-title">// ${esc(ui("workTitle"))}</h1>
        <div class="card terminal work-card reveal">
          <div class="terminal-bar"><span></span><span></span><span></span></div>
          <h2>${esc(t(w.position))}</h2>
          <p class="work-company">@ <a href="${esc(w.companyUrl)}" target="_blank" rel="noopener">${esc(w.company)}</a></p>
          <p class="work-meta">📍 ${esc(t(w.location))} · ⏱ ${esc(ui("since"))} ${esc(t(w.since))}</p>
          <p>${esc(t(w.summary))}</p>
        </div>
      </section>

      <section class="section reveal">
        <h2 class="section-title">// ${esc(ui("responsibilities"))}</h2>
        <ul class="list">
          ${w.responsibilities.map((r) => `<li>${esc(t(r))}</li>`).join("")}
        </ul>
      </section>

      <section class="section reveal">
        <h2 class="section-title">// ${esc(ui("skills"))}</h2>
        <div class="skills">${w.skills.map((s) => `<span class="skill">${esc(s)}</span>`).join("")}</div>
      </section>

      <section class="section">
        <h2 class="section-title reveal">// ${esc(ui("careerPath"))}</h2>
        ${timelineHTML(w.timeline)}
      </section>`;
  }

  /* ---------- Effects ---------- */
  let typingTimer;
  function typeText(el, text) {
    clearTimeout(typingTimer);
    let i = 0;
    el.textContent = "";
    (function step() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) typingTimer = setTimeout(step, 45);
    })();
  }

  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    items.forEach((el) => io.observe(el));
  }

  function matrixRain() {
    const canvas = $("#matrix");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/{}$#";
    const size = 16;
    let cols, drops;
    let lastW = 0;
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Trên điện thoại, thanh địa chỉ ẩn/hiện chỉ làm đổi chiều cao — giữ nguyên hiệu ứng
      if (w === lastW && h <= canvas.height) return;
      canvas.width = w;
      canvas.height = Math.max(h, canvas.height || 0);
      if (w !== lastW) {
        cols = Math.floor(w / size);
        drops = Array.from({ length: cols }, () => Math.random() * -50);
      }
      lastW = w;
    };
    resize();
    window.addEventListener("resize", resize);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function draw() {
      const styles = getComputedStyle(document.documentElement);
      ctx.fillStyle = styles.getPropertyValue("--rain-fade").trim();
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = styles.getPropertyValue("--rain-color").trim();
      ctx.font = size + "px monospace";
      for (let i = 0; i < cols; i++) {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * size, drops[i] * size);
        if (drops[i] * size > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }
    if (reduce) draw();
    else setInterval(draw, 50);
  }

  /* ---------- Init ---------- */
  function applyTheme() {
    document.documentElement.dataset.theme = theme;
  }

  function renderAll() {
    if (game) {
      game.destroy();
      game = null;
    }
    if (journey) {
      journey.destroy();
      journey = null;
    }
    document.documentElement.lang = lang;
    renderHeader();
    renderFooter();
    if (page === "home") renderHome();
    else if (page === "achievements") renderAchievements();
    else if (page === "work") renderWork();
    setupReveal();
  }

  applyTheme();
  renderAll();
  matrixRain();
  if (!store.get(STORAGE_WELCOMED)) setTimeout(() => openWelcome("name"), 600);
})();
