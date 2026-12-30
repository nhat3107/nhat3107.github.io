/*
 * Mini game 8-bit "Bug Runner": tân cử nhân nhảy qua các con bug.
 * API: GradGame.create(canvas, { labels, onGameOver }) -> { destroy }
 */
(function () {
  "use strict";

  const W = 640;
  const H = 200;
  const GROUND = 168;
  const SCALE = 3;
  const GRAVITY = 0.65;
  const JUMP = -11.5;
  const BEST_KEY = "grad-game-best";

  // '.' = trong suốt; các ký tự khác ánh xạ màu qua palette()
  const PLAYER_FRAMES = [
    [
      "....kkkk....",
      "..kkkkkkkk..",
      "kkkkkkkkkkkk",
      "..kkkkkkkk.t",
      "...ssssss..t",
      "...sesses...",
      "...ssssss...",
      "....ssss....",
      "..bbbbbbbb..",
      ".bbbbbbbbbb.",
      ".s.bbbbbb.s.",
      "...bbbbbb...",
      "...bb..bb...",
      "...bb..bb..."
    ],
    [
      "....kkkk....",
      "..kkkkkkkk..",
      "kkkkkkkkkkkk",
      "..kkkkkkkk.t",
      "...ssssss..t",
      "...sesses...",
      "...ssssss...",
      "....ssss....",
      "..bbbbbbbb..",
      ".bbbbbbbbbb.",
      ".s.bbbbbb.s.",
      "...bbbbbb...",
      "..bb....bb..",
      ".bb......bb."
    ]
  ];

  const BUG_FRAMES = [
    [
      "..a....a..",
      "...a..a...",
      "..rrrrrr..",
      ".rrwrrwrr.",
      "rrrrrrrrrr",
      ".rrrrrrrr.",
      "r.r.rr.r.r",
      ".r.r..r.r."
    ],
    [
      ".a......a.",
      "..a....a..",
      "..rrrrrr..",
      ".rrwrrwrr.",
      "rrrrrrrrrr",
      ".rrrrrrrr.",
      ".r.r..r.r.",
      "r.r.rr.r.r"
    ]
  ];

  function palette() {
    const s = getComputedStyle(document.documentElement);
    const accent = s.getPropertyValue("--accent").trim() || "#5cc77a";
    return {
      bg: s.getPropertyValue("--bg").trim() || "#000",
      accent,
      dim: s.getPropertyValue("--text-dim").trim() || "#7a9580",
      k: accent,
      t: "#d9b45a",
      s: "#f1c27d",
      e: "#000",
      b: "#2f7a45",
      r: "#d9645f",
      a: "#e39a96",
      w: "#fff"
    };
  }

  function drawSprite(ctx, sprite, x, y, colors) {
    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        const c = sprite[row][col];
        if (c === ".") continue;
        ctx.fillStyle = colors[c];
        ctx.fillRect(Math.round(x + col * SCALE), Math.round(y + row * SCALE), SCALE, SCALE);
      }
    }
  }

  function create(canvas, opts) {
    const ctx = canvas.getContext("2d");
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const labels = opts.labels;
    const PW = PLAYER_FRAMES[0][0].length * SCALE;
    const PH = PLAYER_FRAMES[0].length * SCALE;
    const BW = BUG_FRAMES[0][0].length * SCALE;
    const BH = BUG_FRAMES[0].length * SCALE;

    let state = "ready"; // ready | running | over
    let player, bugs, speed, score, spawnIn, tick, groundOffset;
    let best = 0;
    try {
      best = Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch (e) {}
    let raf = null;
    let last = 0;
    let inView = false;

    function reset() {
      player = { x: 60, y: GROUND - PH, vy: 0, onGround: true };
      bugs = [];
      speed = 5;
      score = 0;
      spawnIn = 60;
      tick = 0;
      groundOffset = 0;
    }

    function jump() {
      if (state === "ready" || state === "over") {
        reset();
        state = "running";
        last = performance.now();
        loop(last);
      }
      if (player.onGround) {
        player.vy = JUMP;
        player.onGround = false;
      }
    }

    function update(f) {
      tick += f;
      speed = Math.min(12, 5 + score / 250);
      score += speed * 0.1 * f;
      groundOffset = (groundOffset + speed * f) % 24;

      player.vy += GRAVITY * f;
      player.y += player.vy * f;
      if (player.y >= GROUND - PH) {
        player.y = GROUND - PH;
        player.vy = 0;
        player.onGround = true;
      }

      spawnIn -= f;
      if (spawnIn <= 0) {
        bugs.push({ x: W + 10 });
        if (Math.random() < Math.min(0.35, score / 1500)) bugs.push({ x: W + 10 + BW + 6 });
        spawnIn = 55 + Math.random() * 60 - Math.min(25, score / 60);
      }
      bugs.forEach((b) => (b.x -= speed * f));
      bugs = bugs.filter((b) => b.x > -BW);

      const pad = 6;
      const hit = bugs.some(
        (b) =>
          player.x + pad < b.x + BW - pad &&
          player.x + PW - pad > b.x + pad &&
          player.y + pad < GROUND &&
          player.y + PH - pad > GROUND - BH + pad
      );
      if (hit) gameOver();
    }

    function gameOver() {
      state = "over";
      const final = Math.floor(score);
      if (final > best) {
        best = final;
        try {
          localStorage.setItem(BEST_KEY, String(best));
        } catch (e) {}
      }
      draw();
      setTimeout(() => opts.onGameOver && opts.onGameOver(final), 500);
    }

    function text(str, x, y, size, color, align) {
      ctx.font = `${size}px "Press Start 2P", monospace`;
      ctx.fillStyle = color;
      ctx.textAlign = align || "left";
      ctx.fillText(str, x, y);
    }

    function draw() {
      const p = palette();
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, W, H);

      // Mặt đất
      ctx.fillStyle = p.accent;
      ctx.fillRect(0, GROUND, W, 2);
      ctx.fillStyle = p.dim;
      for (let x = -groundOffset; x < W; x += 24) ctx.fillRect(x, GROUND + 8, 8, 2);
      for (let x = -groundOffset * 0.5 + 12; x < W; x += 48) ctx.fillRect(x, GROUND + 18, 4, 2);

      const runFrame = player.onGround && state === "running" ? Math.floor(tick / 6) % 2 : 0;
      drawSprite(ctx, PLAYER_FRAMES[runFrame], player.x, player.y, p);
      const bugFrame = Math.floor(tick / 8) % 2;
      bugs.forEach((b) => drawSprite(ctx, BUG_FRAMES[bugFrame], b.x, GROUND - BH, p));

      const pad = (n) => String(Math.floor(n)).padStart(5, "0");
      text(`HI ${pad(best)}  ${pad(score)}`, W - 12, 24, 12, p.accent, "right");

      if (state === "ready") {
        text(labels.start, W / 2, 80, 14, p.accent, "center");
        text(labels.hint, W / 2, 108, 9, p.dim, "center");
      } else if (state === "over") {
        text("GAME OVER", W / 2, 80, 20, p.r, "center");
        text(labels.retry, W / 2, 110, 9, p.dim, "center");
      }
    }

    function loop(now) {
      if (state !== "running") return;
      const f = Math.max(0, Math.min(3, (now - last) / (1000 / 60)));
      last = now;
      update(f);
      if (state === "running") {
        draw();
        raf = requestAnimationFrame(loop);
      }
    }

    function onKey(e) {
      if (!inView || e.repeat) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (document.querySelector(".modal.open")) return;
        e.preventDefault();
        jump();
      }
    }
    function onPointer(e) {
      e.preventDefault();
      jump();
    }

    const io = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting), { threshold: 0.5 });
    io.observe(canvas);
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onPointer);

    reset();
    if (document.fonts && document.fonts.load) document.fonts.load('12px "Press Start 2P"').then(draw);
    draw();

    return {
      redraw: draw,
      destroy() {
        cancelAnimationFrame(raf);
        state = "ready";
        io.disconnect();
        window.removeEventListener("keydown", onKey);
        canvas.removeEventListener("pointerdown", onPointer);
      }
    };
  }

  /*
   * Cảnh "Journey Quest": nhân vật tự chạy qua các cột mốc, dừng lại ở mỗi mốc, rồi loop.
   * opts: { stages: [{ icon, status, label }], labels: { paused, loop }, startPaused,
   *         onMilestone(i), onPauseChange(paused) }
   */
  function createJourney(canvas, opts) {
    const ctx = canvas.getContext("2d");
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const SPACING = 560;
    const FIRST = 320;
    const SPEED = 2.4;
    const WAIT = 150;
    const HERO_X = 110;
    const ARRIVE = 50;
    const PW = PLAYER_FRAMES[0][0].length * SCALE;
    const PH = PLAYER_FRAMES[0].length * SCALE;
    const BH = BUG_FRAMES[0].length * SCALE;
    const STATUS_COLOR = { clear: "#5cc77a", current: "#d9b45a", next: "#d9645f" };
    const colors = { k: "#5cc77a", t: "#d9b45a", s: "#f1c27d", e: "#000", b: "#2f7a45", r: "#d9645f", a: "#e39a96", w: "#fff" };

    const milestones = opts.stages.map((s, i) => Object.assign({ x: FIRST + i * SPACING }, s));
    const bugs = milestones.slice(0, -1).map((m) => m.x + SPACING / 2);
    const lastIndex = milestones.length - 1;

    let worldX, hero, wait, reached;
    let paused = !!opts.startPaused;
    let tick = 0;
    let loopFlash = 0;
    let raf = null;
    let last = performance.now();
    let visible = true;

    function reset() {
      worldX = 0;
      hero = { y: GROUND - PH, vy: 0 };
      wait = 0;
      reached = -1;
    }

    function update(f) {
      tick += f;
      if (loopFlash > 0) loopFlash -= f;

      if (wait > 0) {
        wait -= f;
        if (wait <= 0 && reached === lastIndex) {
          reset();
          loopFlash = 70;
        }
      } else {
        worldX += SPEED * f;
        const next = reached + 1;
        if (next <= lastIndex && worldX >= milestones[next].x - ARRIVE) {
          worldX = milestones[next].x - ARRIVE;
          reached = next;
          wait = next === lastIndex ? WAIT * 1.6 : WAIT;
          hero.vy = -6;
          if (opts.onMilestone) opts.onMilestone(next);
        }
        const onGround = hero.y >= GROUND - PH;
        if (onGround && bugs.some((bx) => bx - (worldX + PW) > 0 && bx - (worldX + PW) < 10)) hero.vy = -9;
      }

      hero.vy += 0.5 * f;
      hero.y += hero.vy * f;
      if (hero.y >= GROUND - PH) {
        hero.y = GROUND - PH;
        hero.vy = 0;
      }
    }

    function text(str, x, y, size, color, align) {
      ctx.font = `${size}px "Press Start 2P", monospace`;
      ctx.fillStyle = color;
      ctx.textAlign = align || "left";
      ctx.fillText(str, x, y);
    }

    function emoji(str, x, y, size) {
      ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(str, x, y);
      ctx.textBaseline = "alphabetic";
    }

    const mod = (a, n) => ((a % n) + n) % n;

    function drawBackground() {
      ctx.fillStyle = "#0b0f0c";
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 3 ? "#1c3322" : "#2f6b40";
        ctx.fillRect(mod(i * 97 - worldX * 0.15, W), (i * 53) % 100 + 8, 2, 2);
      }
      const span = 12 * 64;
      for (let i = 0; i < 12; i++) {
        const h = 28 + ((i * 37) % 54);
        const bx = mod(i * 64 - worldX * 0.45, span) - 64;
        ctx.fillStyle = "#111c14";
        ctx.fillRect(bx, GROUND - h, 44, h);
        ctx.fillStyle = "#24432d";
        for (let wy = GROUND - h + 8; wy < GROUND - 8; wy += 12) {
          ctx.fillRect(bx + 8, wy, 4, 4);
          ctx.fillRect(bx + 26, wy, 4, 4);
        }
      }
      ctx.fillStyle = "#5cc77a";
      ctx.fillRect(0, GROUND, W, 2);
      ctx.fillStyle = "#3d6b4a";
      const off = mod(worldX, 24);
      for (let x = -off; x < W; x += 24) ctx.fillRect(x, GROUND + 8, 8, 2);
      for (let x = -mod(worldX * 0.5, 48) + 12; x < W; x += 48) ctx.fillRect(x, GROUND + 18, 4, 2);
    }

    function drawMilestone(m, i, sx) {
      const c = STATUS_COLOR[m.status] || STATUS_COLOR.clear;
      const done = i <= reached;
      if (m.status === "next") {
        ctx.fillStyle = "#1f1414";
        ctx.fillRect(sx - 10, GROUND - 78, 84, 78);
        ctx.strokeStyle = c;
        ctx.lineWidth = 3;
        ctx.strokeRect(sx - 10, GROUND - 78, 84, 78);
        ctx.fillStyle = c;
        for (let k = 0; k < 4; k++) ctx.fillRect(sx - 10 + k * 24, GROUND - 90, 12, 12);
        ctx.fillStyle = "#000";
        ctx.fillRect(sx + 20, GROUND - 32, 24, 32);
        emoji(m.icon, sx + 32, GROUND - 52, 22);
        text(m.label, sx + 32, GROUND - 98, 9, c, "center");
        return;
      }
      ctx.fillStyle = "#7a9580";
      ctx.fillRect(sx + 20, GROUND - 64, 4, 64);
      ctx.fillStyle = "#111a14";
      ctx.fillRect(sx - 4, GROUND - 100, 52, 40);
      ctx.strokeStyle = c;
      ctx.lineWidth = 3;
      ctx.strokeRect(sx - 4, GROUND - 100, 52, 40);
      emoji(m.icon, sx + 22, GROUND - 80, 22);
      text(m.label, sx + 22, GROUND - 108, 8, c, "center");
      if (done) {
        ctx.fillStyle = "#d9b45a";
        ctx.beginPath();
        ctx.moveTo(sx + 24, GROUND - 58);
        ctx.lineTo(sx + 42, GROUND - 52);
        ctx.lineTo(sx + 24, GROUND - 46);
        ctx.fill();
      }
    }

    function draw() {
      drawBackground();
      milestones.forEach((m, i) => {
        const sx = m.x - worldX + HERO_X;
        if (sx > -100 && sx < W + 100) drawMilestone(m, i, sx);
      });
      const bugFrame = Math.floor(tick / 8) % 2;
      bugs.forEach((bx) => {
        const sx = bx - worldX + HERO_X;
        if (sx > -40 && sx < W + 40) drawSprite(ctx, BUG_FRAMES[bugFrame], sx, GROUND - BH, colors);
      });
      const running = wait <= 0 && hero.y >= GROUND - PH && !paused;
      drawSprite(ctx, PLAYER_FRAMES[running ? Math.floor(tick / 6) % 2 : 0], HERO_X, hero.y, colors);

      text(`STAGE ${Math.max(reached + 1, 0)}/${milestones.length}`, 12, 22, 9, "#7a9580");

      if (loopFlash > 0) {
        ctx.globalAlpha = Math.min(1, loopFlash / 30);
        text(opts.labels.loop, W / 2, 70, 14, "#d9b45a", "center");
        ctx.globalAlpha = 1;
      }
      if (paused) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(0, 0, W, H);
        text(opts.labels.paused, W / 2, H / 2, 18, "#5cc77a", "center");
      }
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      const f = Math.max(0, Math.min(3, (now - last) / (1000 / 60)));
      last = now;
      if (!visible) return;
      if (!paused) update(f);
      draw();
    }

    function setPaused(p) {
      paused = p;
      if (opts.onPauseChange) opts.onPauseChange(paused);
    }
    const onPointer = (e) => {
      e.preventDefault();
      setPaused(!paused);
    };

    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);
    canvas.addEventListener("pointerdown", onPointer);

    reset();
    raf = requestAnimationFrame(loop);

    return {
      toggle: () => setPaused(!paused),
      isPaused: () => paused,
      current: () => Math.max(0, reached),
      jumpTo(i) {
        i = Math.max(0, Math.min(lastIndex, i));
        reached = i - 1;
        worldX = milestones[i].x - ARRIVE - 120;
        wait = 0;
        hero.y = GROUND - PH;
        hero.vy = 0;
        draw();
      },
      destroy() {
        cancelAnimationFrame(raf);
        io.disconnect();
        canvas.removeEventListener("pointerdown", onPointer);
      }
    };
  }

  window.GradGame = { create, createJourney };
})();
