// Scenes: the game screen for levels whose code only prints or calculates.
// Each scene acts out what the kid's code REALLY did, using data recorded by _scene() in runner.py:
//   D.ev    every change to the watched variables / printed lines, in order: [{v: {name: value}, n: linesSoFar}]
//   D.vars  the watched variables at the end      D.lines  printed lines      D.error  crash message
//   D.tests the code re-run with other game values: [{in, lines, vars}]
//   D.calls the kid's function called by the game: [{fn, args, val, out, error}]      D.evals  same, for classes
// A scene: { watch, tests, calls, evals, idle, steps(D) -> [step], draw(g, step, k, t) }.
// A step is any object plus d (milliseconds), snd (sound), label (what the game is trying), ok (true/false badge).
// draw() works in 320 x 240 units; k runs 0..1 during the step; t is a clock for idle movement.
(function () {
  const W = 320, H = 240;
  const FONT = "Nunito, Arial, sans-serif";
  const C = { ink: "#0d1430", gold: "#ffc83d", red: "#ff4d4d", green: "#3ddc84", blue: "#3d8bff", dim: "#9aa3c7", white: "#ffffff", panel: "#141b3d", line: "#2a3570", orange: "#ff9f1c", purple: "#a66cff" };
  let hero = C.orange;  // the player's own hero color, set before each draw
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const num = (v) => typeof v === "number" && isFinite(v);
  const has = (l, s) => String(l).toLowerCase().includes(s);
  const any = (ls, s) => (ls || []).some((l) => has(l, s));
  const show = (v) => v === null || v === undefined ? "None" : v === true ? "True" : v === false ? "False" : Array.isArray(v) ? "[" + v.map((x) => typeof x === "string" ? `"${x}"` : show(x)).join(", ") + "]" : typeof v === "object" ? (v._cls || "{...}") : String(v);

  // ------------------------------------------------------------ drawing helpers
  function box(g, x, y, w, h, fill, r = 0, stroke) {
    g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); }
  }
  function circ(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, Math.PI * 2); g.fill(); }
  function text(g, s, x, y, size, color, align = "center", maxW = 300) {
    s = String(s); g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = color;
    g.font = `800 ${size}px ${FONT}`;
    let w = g.measureText(s).width;
    if (w > maxW) { size = Math.max(8, size * maxW / w); g.font = `800 ${size}px ${FONT}`; }
    if (g.measureText(s).width > maxW) { while (s.length > 1 && g.measureText(s + "…").width > maxW) s = s.slice(0, -1); s += "…"; }
    g.fillText(s, x, y); g.textAlign = "left"; g.textBaseline = "alphabetic";
  }
  function img(g, name, x, y, size, alpha = 1) { g.save(); g.globalAlpha *= alpha; g.imageSmoothingEnabled = false; g.drawImage(CQAssets.image(name), x, y, size, size); g.restore(); }
  function pixel(g, x, y, s = 2) { StageView.drawHero(g, x, y, hero, s); }  // 16*s wide
  function sky(g, a = "#7fd3ff", b = "#c9efff") { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  function grass(g, y = 196) { box(g, 0, y, W, H - y, "#8a5a2b"); box(g, 0, y, W, 9, "#3ddc84"); box(g, 0, y + 9, W, 2, "#1f7a45"); }
  function night(g, t) { sky(g, "#070b1a", "#1d2a66"); for (let i = 0; i < 40; i++) { g.globalAlpha = 0.35 + 0.35 * Math.sin(t / 600 + i * 1.7); box(g, (i * 73) % W, (i * 41) % 190, 1.5, 1.5, C.white); } g.globalAlpha = 1; }
  function room(g, wall = "#2b2350", floor = "#4a3a2a") { box(g, 0, 0, W, H, wall); g.globalAlpha = .25; for (let y = 0; y < 196; y += 16) for (let x = (y / 16 % 2) * 16; x < W; x += 32) box(g, x, y, 30, 14, "#ffffff10"); g.globalAlpha = 1; box(g, 0, 196, W, 44, floor); box(g, 0, 196, W, 3, "#00000055"); }
  function bubble(g, s, x, y, size = 13, maxW = 200, bg = C.white, fg = C.ink) {
    s = String(s); g.font = `800 ${size}px ${FONT}`;
    const w = Math.min(maxW, g.measureText(s).width) + 16, h = size + 12, bx = clamp(x - w / 2, 4, W - w - 4);
    g.fillStyle = bg; g.beginPath(); g.moveTo(x - 5, y - 7); g.lineTo(x + 5, y - 7); g.lineTo(x, y); g.fill();
    box(g, bx, y - 6 - h, w, h, bg, 6); text(g, s, bx + w / 2, y - 6 - h / 2, size, fg, "center", maxW);
  }
  function banner(g, s, y, bg, fg = C.white, size = 17) { g.font = `800 ${size}px ${FONT}`; const w = Math.min(280, g.measureText(String(s)).width) + 28; box(g, W / 2 - w / 2, y - size * .85, w, size * 1.7, bg, 8, "#00000055"); text(g, s, W / 2, y + 1, size, fg, "center", 280); }
  function bar(g, x, y, w, h, frac, color, label) { box(g, x, y, w, h, "#0008", 4); if (frac > 0) box(g, x + 2, y + 2, Math.max(3, (w - 4) * clamp(frac)), h - 4, color, 3); if (label) text(g, label, x + w / 2, y + h / 2 + .5, h - 4, C.white, "center", w - 6); }
  const pop = (k) => k < .5 ? 1 + .35 * Math.sin(k * 2 * Math.PI) : 1;
  const hop = (k, h = 24) => Math.sin(clamp(k) * Math.PI) * h;
  function star(g, x, y, r, color, a = 0) { g.fillStyle = color; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.fill(); }
  function sparks(g, x, y, k, color, n = 10, r = 40) { if (k <= 0 || k >= 1) return; g.globalAlpha = 1 - k; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; circ(g, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, 2.5, color); } g.globalAlpha = 1; }

  // backpack items: known names get a picture, anything else gets its first letter
  function item(g, name, x, y, s) { // s = size of the square it sits in
    const n = String(name).toLowerCase(), u = s / 16;
    g.save(); g.translate(x, y); g.scale(u, u);
    if (n.includes("shield")) { const gold = n.includes("gold"); g.fillStyle = gold ? "#8a6a1a" : "#5a6080"; g.beginPath(); g.moveTo(2, 2); g.lineTo(14, 2); g.lineTo(14, 8); g.quadraticCurveTo(13, 13, 8, 15); g.quadraticCurveTo(3, 13, 2, 8); g.fill(); g.fillStyle = gold ? C.gold : "#b8bfd8"; g.beginPath(); g.moveTo(3.5, 3.5); g.lineTo(12.5, 3.5); g.lineTo(12.5, 8); g.quadraticCurveTo(12, 12, 8, 13.5); g.quadraticCurveTo(4, 12, 3.5, 8); g.fill(); box(g, 7.2, 4, 1.6, 8.5, gold ? "#fff3b0" : C.red); box(g, 4.5, 6.5, 7, 1.6, gold ? "#fff3b0" : C.red); }
    else if (n.includes("sword")) { g.translate(8, 8); g.rotate(Math.PI / 4); box(g, -1.3, -8, 2.6, 10, "#e8e8f0"); box(g, -4, 2, 8, 1.8, C.gold); box(g, -1, 3.8, 2, 4, "#8c5a2f"); }
    else if (n.includes("potion")) { box(g, 6.4, 1, 3.2, 2, "#8c5a2f"); box(g, 6.4, 3, 3.2, 3.5, "#dfe8ff"); circ(g, 8, 10.3, 4.7, "#dfe8ff"); circ(g, 8, 10.8, 3.7, "#ff4d8d"); circ(g, 6.8, 9.8, 1, "#ffd0e0"); }
    else if (n.includes("map")) { box(g, 2, 3, 12, 10, "#f0d9a0", 1); box(g, 6, 3, .5, 10, "#c9a860"); box(g, 10, 3, .5, 10, "#c9a860"); g.strokeStyle = C.red; g.lineWidth = 1; g.setLineDash([1.5, 1]); g.beginPath(); g.moveTo(3.5, 11); g.quadraticCurveTo(7, 5, 11, 7); g.stroke(); g.setLineDash([]); text(g, "x", 12, 7, 5, C.red); }
    else { box(g, 2, 2, 12, 12, C.purple, 2); text(g, (n[0] || "?").toUpperCase(), 8, 8.4, 9, C.white); }
    g.restore();
  }
  function slots(g, list, y, o = {}) { // a row of inventory slots
    const n = Math.max(o.min || 3, list.length), s = Math.min(56, 290 / n - 6), x0 = W / 2 - (n * (s + 6) - 6) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (s + 6), on = o.on === i;
      box(g, x, y, s, s, on ? "#3a3310" : "#0e1533", 6, on ? C.gold : C.line);
      if (i < list.length) { const z = on ? pop(o.k ?? 1) : 1, m = s * .7 * z; item(g, list[i], x + s / 2 - m / 2, y + s / 2 - m / 2, m); text(g, list[i], x + s / 2, y + s + 9, 9, on ? C.gold : C.white, "center", s + 2); }
      text(g, i, x + 7, y + 8, 8, C.dim);
    }
    return { x0, s };
  }
  function battle(g, s, k, t) { // hp bar, Pixel, and a slime
    const low = num(s.hp) && s.hp < 30, warn = s.msg && has(s.msg, "low");
    sky(g, "#3a2a66", "#7a5aa6"); grass(g);
    img(g, "slime", 226, 150, 48);
    if (warn) { g.globalAlpha = .18 + .16 * Math.sin(t / 110); box(g, 0, 0, W, H, C.red); g.globalAlpha = 1; }
    pixel(g, 60 + (warn ? Math.sin(t / 40) : 0), 148, 3);
    img(g, "heart", 14, 32, 20); bar(g, 38, 34, 170, 17, (s.hp ?? 0) / 100, low ? C.red : C.green, num(s.hp) ? `health ${s.hp}` : "health ?");
    if (s.msg) banner(g, s.msg, 92, warn ? "#c42036" : "#1f7a45", C.white, 20 * (k < .4 ? pop(k * 2) : 1));
  }

  // ------------------------------------------------------------ step helpers
  const perLine = (D, d, f) => D.lines.slice(0, 24).map((l, i) => ({ d, i, l, lines: D.lines.slice(0, i + 1), ...(f ? f(l, i) : {}) }));
  const label = (o) => Object.entries(o).map(([k, v]) => `${k} = ${show(v)}`).join(", ");
  const perTest = (D, ok, f, d = 1250) => D.tests.map((T) => { const good = !T.error && !!ok(T); return { d, T, msg: T.lines.join(" + "), label: label(T.in), ok: good, snd: good ? "coin" : "bonk", ...(f ? f(T) : {}) }; });
  const perCall = (D, ok, d = 1500) => D.calls.map((c) => { const good = !c.error && !!ok(c); return { d, c, label: `${c.fn}(${c.args.map((a) => typeof a === "string" ? `"${a}"` : a).join(", ")})`, ok: good, snd: good ? "coin" : "bonk" }; });

  const talk = { // Pixel reads out whatever was printed
    idle: { lines: [] },
    steps: (D) => perLine(D, D.lines.length > 6 ? 260 : 650, () => ({ snd: "step" })),
    draw(g, s, k, t) {
      sky(g); circ(g, 270, 46, 20, "#ffe14d"); grass(g);
      pixel(g, 128, 132 - (s.l !== undefined ? hop(k * 1.4, 10) : 0), 4);
      if (s.l !== undefined) bubble(g, s.l, 160, 122, 18, 270); else bubble(g, "...", 160, 128, 16);
      (s.lines || []).slice(-4, -1).forEach((l, i, a) => { g.globalAlpha = .5; text(g, l, 160, 78 - (a.length - i) * 16, 11, C.ink); g.globalAlpha = 1; });
    },
  };

  const S = {
    // ========================================================== WORLD 1
    hello: { ...talk, warm: true },
    title: {
      idle: { lines: [] }, steps: (D) => perLine(D, 700, () => ({ snd: "coin" })),
      draw(g, s, k, t) {
        night(g, t); grass(g, 206); pixel(g, 30, 174, 2); img(g, "slime", 254, 174, 32); img(g, "coin", 150, 180, 20);
        box(g, 14, 14, W - 28, 152, null, 10, "#ffffff44");
        const L = s.lines, z = (i) => s.i === i ? pop(k) : 1;
        if (!L.length) text(g, "(empty title screen)", 160, 90, 14, "#ffffff66");
        if (L[0]) { text(g, L[0], 162, 58, 36 * z(0), "#8c1f3a"); text(g, L[0], 160, 55, 36 * z(0), C.gold); }
        if (L[1]) { if (s.i === 1 || Math.sin(t / 260) > -.35) text(g, L[1], 160, 104, 18 * z(1), C.white); }
        if (L[2]) text(g, L[2], 160, 140, 13 * z(2), "#7fd3ff");
        L.slice(3).forEach((l, i) => text(g, l, 160, 156 + i * 11, 9, C.dim));
      },
    },
    vars: {
      warm: true, watch: ["player", "lives"], idle: { v: {} },
      steps: (D) => D.ev.filter((e) => Object.keys(e.v).length).map((e) => ({ d: 750, v: e.v, l: D.lines[e.n - 1], snd: "coin" })),
      draw(g, s, k, t) {
        sky(g); grass(g); pixel(g, 128, 132, 4); const v = s.v || {};
        box(g, 0, 0, W, 40, "#0d1430cc");
        text(g, "PLAYER", 12, 11, 9, C.dim, "left"); text(g, v.player === undefined ? "?" : show(v.player), 12, 26, 16, C.white, "left", 130);
        text(g, "LIVES", 308, 11, 9, C.dim, "right");
        if (v.lives === undefined) text(g, "?", 308, 26, 16, C.white, "right");
        else if (Number.isInteger(v.lives) && v.lives <= 9) for (let i = 0; i < v.lives; i++) img(g, "heart", 292 - i * 17, 18, 16);
        else { img(g, "heart", 292, 18, 16); text(g, show(v.lives) + " ×", 288, 27, 14, C.white, "right", 100); }
        if (v.player !== undefined) { banner(g, show(v.player), 118, "#0d1430", C.gold, 13); }
        if (s.l) bubble(g, s.l, 160, 98, 14, 260);
      },
    },
    "vars-change": {
      watch: ["coins"], idle: { v: {}, open: 0 },
      steps: (D) => { let prev, open = 0; return D.ev.map((e) => { const c = e.v.coins, up = num(c) && num(prev) && c !== prev; if (up) open++; const o = { d: up ? 800 : 400, v: e.v, from: prev, up, open, l: D.lines[e.n - 1], snd: up ? "coin" : null }; prev = c; return o; }); },
      draw(g, s, k, t) {
        room(g);
        for (let i = 0; i < 3; i++) {
          const x = 42 + i * 88, op = i < s.open, now = op && i === s.open - 1 && s.up;
          box(g, x, 156, 60, 40, "#8c5a2f", 4, "#3a2214"); box(g, x, op ? 134 : 146, 60, op ? 12 : 16, "#b5763a", 4, "#3a2214"); box(g, x + 25, op ? 156 : 158, 10, 9, C.gold);
          if (op) box(g, x + 5, 147, 50, 9, "#1a0f08");
          if (now) for (let j = 0; j < 5; j++) img(g, "coin", x + 10 + j * 8, 140 - hop(k, 40 + j * 7) - k * 10, 16, 1 - k * .8);
        }
        const c = s.v.coins, val = s.up && num(c) ? Math.round(s.from + (c - s.from) * clamp(k * 1.6)) : c;
        box(g, 90, 26, 140, 48, "#0d1430", 10, C.gold); img(g, "coin", 102, 38, 24); text(g, c === undefined ? "?" : show(val), 184, 51, 28 * (s.up ? pop(k) : 1), C.gold, "center", 90);
        if (s.up) text(g, (c - s.from >= 0 ? "+" : "") + (c - s.from), 160, 104 - k * 14, 18, C.green);
        if (s.l) text(g, `your print shows: ${s.l}`, 160, 90, 11, C.white);
      },
    },
    "score-math": {
      watch: ["coins", "bonus", "score"], idle: { v: {} },
      steps: (D) => { const f = D.ev.at(-1); return f && Object.keys(f.v).length ? [{ d: 700, v: { coins: f.v.coins }, snd: "coin" }, { d: 700, v: { coins: f.v.coins, bonus: f.v.bonus }, snd: "coin" }, { d: 1300, v: f.v, fin: true, snd: "paint" }] : []; },
      draw(g, s, k, t) {
        night(g, t); box(g, 50, 24, 220, 192, "#141b3d", 12, C.gold); text(g, "LEVEL CLEAR!", 160, 46, 20, C.gold);
        const v = s.v, row = (n, y, l, val) => { if (val === undefined) return; text(g, l, 70, y, 14, C.white, "left"); text(g, show(val), 250, y, 16, C.white, "right"); };
        if (v.coins !== undefined) img(g, "coin", 68, 74, 18); row(0, 84, "       coins", v.coins); if (v.bonus !== undefined) star(g, 77, 112, 9, C.gold); row(1, 112, "       bonus points", v.bonus);
        box(g, 70, 134, 180, 1.5, C.line);
        if (s.fin) { text(g, "FINAL SCORE", 160, 152, 12, C.dim); text(g, num(v.score) ? Math.round(v.score * clamp(k * 1.5)) : show(v.score), 160, 183, 40, C.green); if (num(v.score)) sparks(g, 160, 180, k, C.gold, 14, 90); }
      },
    },
    "bug-score": {
      idle: { lines: [] }, steps: (D) => perLine(D, 800, (l) => ({ snd: has(l, "over") ? "bonk" : "coin" })),
      draw(g, s, k, t) {
        sky(g, "#1a0f1f", "#4a1a2f"); grass(g, 206); pixel(g, 128, 176, 2); img(g, "slime", 172, 176, 32);
        const over = s.lines.find((l) => has(l, "over")), rest = s.lines.filter((l) => l !== over);
        if (over) text(g, over, 160, 72, 40 * (s.l === over ? pop(k) : 1), C.red);
        rest.forEach((l, i) => text(g, l, 160, 116 + i * 20, 19, C.white));
        if (!s.lines.length) text(g, "(this screen should show the final score)", 160, 100, 12, "#ffffff77");
      },
    },
    // ========================================================== WORLD 2
    if: {
      warm: true, watch: ["health"], tests: [{ health: 80 }, { health: 30 }, { health: 12 }], idle: { hp: 25 },
      steps: (D, warm) => warm ? [{ d: 900, hp: D.vars.health, msg: D.lines[0] }] : perTest(D, (T) => T.in.health < 30 ? any(T.lines, "low health") : !T.lines.length, (T) => ({ hp: T.in.health })),
      draw: battle,
    },
    else: {
      tests: [{ health: 95 }, { health: 30 }, { health: 10 }], idle: { hp: 25 },
      steps: (D) => perTest(D, (T) => T.lines.length === 1 && any(T.lines, T.in.health < 30 ? "low health" : "fine"), (T) => ({ hp: T.in.health })),
      draw: battle,
    },
    speed: {
      tests: [{ speed: 120 }, { speed: 40 }, { speed: 100 }, { speed: 150 }], idle: { sp: 0 },
      steps: (D) => perTest(D, (T) => any(T.lines, "too fast") === (T.in.speed > 100), (T) => ({ sp: T.in.speed })),
      draw(g, s, k, t) {
        sky(g); box(g, 0, 120, W, 120, "#3ddc84"); box(g, 0, 140, W, 70, "#3a3f55");
        for (let i = 0; i < 6; i++) { const x = (((i * 64 - t * s.sp / 400) % 384) + 384) % 384 - 40; box(g, x, 173, 34, 4, C.white); circ(g, x + 20, 126, 9, "#1f7a45"); }
        g.save(); g.translate(120, 150 + (s.sp ? Math.sin(t / 45) : 0)); pixel(g, 24, -26, 2); box(g, 0, 0, 84, 20, C.red, 7); box(g, 60, -5, 18, 8, "#c42036", 3); circ(g, 18, 22, 10, C.ink); circ(g, 66, 22, 10, C.ink); circ(g, 18, 22, 4, C.dim); circ(g, 66, 22, 4, C.dim); g.restore();
        const cx = 264, cy = 92, a = Math.PI * (1 + clamp(s.sp / 160)); g.lineWidth = 7; g.lineCap = "round";
        g.strokeStyle = C.green; g.beginPath(); g.arc(cx, cy, 34, Math.PI, Math.PI * 1.625); g.stroke(); g.strokeStyle = C.red; g.beginPath(); g.arc(cx, cy, 34, Math.PI * 1.625, Math.PI * 2); g.stroke();
        g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27); g.stroke(); g.lineCap = "butt"; text(g, s.sp, cx, cy + 12, 16, C.ink);
        if (s.msg) banner(g, s.msg, 78, "#c42036", C.white, 20); 
      },
    },
    elif: {
      tests: [{ score: 150 }, { score: 75 }, { score: 20 }, { score: 100 }], idle: {},
      steps: (D) => perTest(D, (T) => T.lines.length === 1 && T.lines[0].toLowerCase() === (T.in.score >= 100 ? "gold" : T.in.score >= 50 ? "silver" : "bronze"), (T) => ({ score: T.in.score })),
      draw(g, s, k, t) {
        room(g, "#1d2a66", "#141b3d"); box(g, 110, 166, 100, 40, "#5a6080", 4); text(g, "PODIUM", 160, 187, 12, C.white); pixel(g, 136, 119, 3);
        text(g, "SCORE", 60, 92, 11, C.dim); text(g, s.score ?? "?", 60, 114, 28, C.white);
        const ms = (s.T ? s.T.lines : []).slice(0, 3); ms.forEach((m, i) => { const c = has(m, "gold") ? C.gold : has(m, "silver") ? "#c8ccd8" : has(m, "bronze") ? "#c97a3a" : C.purple, x = 256 - (ms.length - 1) * 16 + i * 32; box(g, x - 7, 62, 14, 26, C.red); circ(g, x, 102, 20 * pop(k), c); star(g, x, 102, 11, "#ffffffaa"); text(g, m, x, 134, 14, c, "center", 60); });
        if (s.T && !ms.length) text(g, "no medal!", 256, 102, 14, C.dim);
      },
    },
    and: {
      tests: [{ has_key: true, coins: 12 }, { has_key: true, coins: 9 }, { has_key: false, coins: 50 }], idle: { in: {} },
      steps: (D) => perTest(D, (T) => T.lines.length === 1 && any(T.lines, T.in.has_key && T.in.coins >= 10 ? "door opens" : "locked"), (T) => ({ in: T.in })),
      draw(g, s, k, t) {
        room(g); const open = s.msg && has(s.msg, "open");
        box(g, 206, 86, 74, 110, "#1a0f08", 4); const sw = open ? 74 * (1 - .82 * clamp(k * 2)) : 74; if (open) { box(g, 208, 88, 70, 108, "#ffe9a0"); }
        box(g, 206, 86, sw, 110, "#8c5a2f", 4, "#3a2214"); if (!open) { circ(g, 266, 142, 5, C.gold); if (s.msg) { box(g, 234, 128, 20, 18, C.gold, 3); g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.arc(244, 128, 7, Math.PI, 0); g.stroke(); } }
        pixel(g, 60 + (open ? clamp(k * 1.6 - .5) * 90 : 0), 148, 3);
        const key = s.in.has_key; g.globalAlpha = key ? 1 : .25; circ(g, 30, 52, 8, C.gold); circ(g, 30, 52, 3.5, "#2b2350"); box(g, 37, 50, 20, 4, C.gold); box(g, 49, 54, 3, 5, C.gold); g.globalAlpha = 1; text(g, key === undefined ? "?" : key ? "key" : "no key", 64, 53, 12, C.white, "left");
        img(g, "coin", 22, 68, 18); text(g, s.in.coins ?? "?", 64, 78, 14, C.white, "left");
        if (s.msg) banner(g, s.msg, 60, open ? "#1f7a45" : "#c42036", C.white, 16);
      },
    },
    weekend: {
      tests: [{ day: "Saturday" }, { day: "Monday" }, { day: "Sunday" }], idle: {},
      steps: (D) => perTest(D, (T) => T.lines.length === 1 && any(T.lines, /^S/.test(T.in.day) ? "bonus" : "normal"), (T) => ({ day: T.in.day })),
      draw(g, s, k, t) {
        sky(g); grass(g); const b = s.msg && has(s.msg, "bonus");
        box(g, 26, 40, 96, 86, C.white, 8, C.ink); box(g, 26, 40, 96, 22, C.red, 8); text(g, "TODAY", 74, 51, 12, C.white); text(g, s.day || "?", 74, 94, 20, C.ink, "center", 86);
        if (b) for (let i = 0; i < 12; i++) star(g, 146 + (i * 37) % 160, ((i * 53 + t / 9) % 190), 7, C.gold, t / 500 + i);
        pixel(g, 250, 148 - (b ? Math.abs(Math.sin(t / 160)) * 18 : 0), 3); if (s.msg) banner(g, s.msg, 142, b ? "#8a5a00" : "#3a3f55", C.white, 17);
      },
    },
    "bug-password": {
      watch: ["password"], idle: {}, steps: (D) => [{ d: 900, pw: D.vars.password, snd: "step" }, ...perLine(D, 1000, (l) => ({ pw: D.vars.password, snd: has(l, "granted") ? "coin" : "bonk" }))],
      draw(g, s, k, t) {
        box(g, 0, 0, W, H, "#0a1a14"); const ok = s.l && has(s.l, "granted");
        box(g, 34, 22, 252, 150, "#0f2a20", 10, ok ? C.green : s.l ? C.red : "#1f7a45"); text(g, "SECRET BASE LOGIN", 160, 44, 15, C.green);
        text(g, "password", 62, 72, 11, "#6fae90", "left"); box(g, 60, 82, 200, 28, "#07140f", 5, "#1f7a45"); text(g, "●".repeat(Math.min(12, String(s.pw || "").length)) + (Math.sin(t / 200) > 0 ? "|" : ""), 70, 97, 15, C.white, "left", 180);
        if (s.l) text(g, s.l, 160, 142, 22 * pop(k), ok ? C.green : C.red); pixel(g, 136, 184, 3);
      },
    },
    // ========================================================== WORLD 3
    for: {
      warm: true, idle: { n: 0 }, steps: (D) => { let n = 0; return D.lines.slice(0, 40).map((l) => { const j = !has(l, "land"); if (j) n++; return { d: Math.max(120, Math.min(520, 4200 / D.lines.length)), l, j, n, snd: j ? "step" : "coin" }; }); },
      draw(g, s, k, t) {
        sky(g); grass(g); const at = s.j ? s.n - 1 + clamp(k) : s.n, off = at * 90;
        for (let i = 0; i < 5; i++) { const x = 60 + 45 + 24 + i * 90 - off; if (x > -40 && x < W + 10) img(g, "rock", x - 16, 170, 30); }
        const fx = 60 + 5 * 90 + 30 - off; if (fx < W) img(g, "flag", fx, 152, 46);
        pixel(g, 60, 148 - (s.j ? hop(k, 58) : 0), 3); text(g, `jumps: ${s.n}`, 304, 22, 18, C.ink, "right"); if (s.l) bubble(g, s.l, 84, 138 - (s.j ? hop(k, 58) : 0), 13);
      },
    },
    count: {
      idle: { lines: [] }, steps: (D) => perLine(D, Math.max(90, Math.min(300, 3600 / Math.max(1, D.lines.length))), () => ({ snd: "step" })),
      draw(g, s, k, t) {
        night(g, t); text(g, "CHOOSE A LEVEL", 160, 28, 20, C.gold);
        for (let i = 0; i < 10; i++) { const x = 24 + (i % 5) * 56, y = 54 + Math.floor(i / 5) * 62; box(g, x, y, 48, 48, "#ffffff08", 9, "#ffffff22"); }
        s.lines.slice(0, 15).forEach((l, i) => { const x = 24 + (i % 5) * 56, y = 54 + Math.floor(i / 5) * 62, z = s.i === i ? pop(k) : 1, right = String(l) === String(i + 1); box(g, x + 24 - 24 * z, y + 24 - 24 * z, 48 * z, 48 * z, right ? C.blue : "#8c1f3a", 9, C.white); text(g, l, x + 24, y + 25, 21, C.white, "center", 44); });
        if (s.lines.length <= 10) pixel(g, 144, 196, 2);
      },
    },
    "bug-countdown": {
      idle: {}, steps: (D) => perLine(D, Math.max(150, Math.min(380, 4400 / Math.max(1, D.lines.length))), (l, i) => ({ go: has(l, "liftoff"), d: has(l, "liftoff") && i === D.lines.length - 1 ? 1500 : Math.max(150, Math.min(380, 4400 / D.lines.length)), snd: has(l, "liftoff") ? "coin" : "step" })),
      draw(g, s, k, t) {
        night(g, t); box(g, 0, 206, W, 34, "#3a3f55"); box(g, 120, 200, 80, 8, C.dim);
        const up = s.go ? k * k * 260 : 0, sh = s.l && !s.go ? Math.sin(t / 25) : 0;
        if (s.go) for (let i = 0; i < 8; i++) circ(g, 160 + Math.sin(i * 9 + t / 60) * 14, 206 - up + i * 9, 11 - i, i % 2 ? C.orange : "#ffe14d");
        img(g, "ship", 124 + sh, 128 - up, 72); if (s.l) text(g, s.l, 160, 62, (s.go ? 34 : 50) * pop(k), s.go ? C.gold : C.white); else text(g, "T minus...", 160, 62, 20, C.dim);
      },
    },
    while: {
      watch: ["fuel", "jumps"], idle: { v: { fuel: 100, jumps: 0 }, y: 0 },
      steps: (D) => { let pj; return D.ev.map((e) => { const up = num(e.v.jumps) && num(pj) && e.v.jumps > pj; pj = e.v.jumps; return { d: Math.max(110, Math.min(330, 4800 / D.ev.length)), v: e.v, up, l: D.lines[e.n - 1], snd: up ? "step" : null }; }); },
      draw(g, s, k, t) {
        const j = num(s.v.jumps) ? s.v.jumps : 0, lift = Math.min(8, s.up ? j - 1 + k : j) * 15; sky(g, "#1d2a66", "#7fd3ff"); for (let i = 0; i < 4; i++) { const y = (i * 70 + lift * 2) % 280 - 20; box(g, 30 + (i * 83) % 200, y, 50, 14, "#ffffff55", 7); }
        if (lift < 40) { g.save(); g.translate(0, lift * 2); grass(g); g.restore(); }
        const y = 140 - Math.min(40, lift) - (s.up ? hop(k, 14) : 0); box(g, 132, y + 18, 10, 24, "#8a8fa3", 3); box(g, 178, y + 18, 10, 24, "#8a8fa3", 3); if (s.up) { circ(g, 137, y + 48, 7, C.orange); circ(g, 183, y + 48, 7, C.orange); circ(g, 137, y + 46, 4, "#ffe14d"); circ(g, 183, y + 46, 4, "#ffe14d"); } pixel(g, 136, y, 3);
        const f = s.v.fuel; bar(g, 14, 14, 180, 20, num(f) ? f / 100 : 0, f > 45 ? C.green : f > 15 ? C.orange : C.red, `fuel ${show(f)}`); text(g, `jumps ${show(s.v.jumps)}`, 306, 25, 20, C.white, "right"); if (num(f) && f <= 0) banner(g, "TANK EMPTY", 58, "#c42036", C.white, 14); if (s.l) text(g, `your print shows: ${s.l}`, 160, 226, 12, C.white);
      },
    },
    piggy: {
      watch: ["savings", "weeks"], idle: { v: { savings: 0, weeks: 0 } },
      steps: (D) => { let p; return D.ev.map((e) => { const up = num(e.v.savings) && num(p) && e.v.savings > p; p = e.v.savings; return { d: Math.max(110, Math.min(320, 4800 / D.ev.length)), v: e.v, up, l: D.lines[e.n - 1], snd: up ? "coin" : null }; }); },
      draw(g, s, k, t) {
        room(g, "#23506b", "#8a5a2b"); const v = s.v.savings, got = num(v) && v >= 50;
        g.fillStyle = "#ff9ac0"; g.beginPath(); g.ellipse(96, 150, 50, 36, 0, 0, 7); g.fill(); circ(g, 146, 146, 17, "#ff9ac0"); box(g, 156, 140, 11, 13, "#e0709a", 3); circ(g, 146, 139, 2.5, C.ink); box(g, 64, 178, 13, 18, "#e0709a"); box(g, 114, 178, 13, 18, "#e0709a"); g.fillStyle = "#e0709a"; g.beginPath(); g.moveTo(128, 132); g.lineTo(138, 116); g.lineTo(146, 131); g.fill(); box(g, 84, 113, 24, 4, "#a03a60", 2);
        if (s.up) img(g, "coin", 86, 58 + k * 50, 20);
        box(g, 206, 94, 92, 102, "#141b3d", 8, got ? C.gold : C.line); g.globalAlpha = got ? 1 : .45; g.save(); g.translate(252, 142); g.rotate(-.12); box(g, -32, -4, 64, 7, C.blue, 4); circ(g, -20, 8, 5, C.white); circ(g, 20, 8, 5, C.white); g.restore(); g.globalAlpha = 1; text(g, "skateboard", 252, 110, 12, C.white); text(g, got ? "GOT IT!" : "50 coins", 252, 178, 14, C.gold);
        bar(g, 14, 14, 190, 20, num(v) ? v / 50 : 0, "#b87a00", `savings ${show(v)} / 50`); text(g, `week ${show(s.v.weeks)}`, 306, 25, 20, C.white, "right"); if (s.l) text(g, `your print shows: ${s.l}`, 160, 60, 12, C.white);
      },
    },
    // ========================================================== WORLD 4
    def: {
      idle: { i: -1 }, steps: (D) => perLine(D, 750, () => ({ snd: "coin" })),
      draw(g, s, k, t) {
        sky(g, "#1d2a66", "#3d8bff"); box(g, 0, 96, W, 74, "#3a3f55"); const y = s.l ? hop(k, 12) : 0;
        for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) { const h = s.l ? hop((k + ((i * 3 + r) % 5) / 12) % 1, 9) : 0; circ(g, 12 + i * 21 + r * 6, 108 + r * 20 - h, 6.5, ["#ffd0a0", "#c98a5a", "#8c5a3a", "#f0b890"][(i + r * 2) % 4]); box(g, 5 + i * 21 + r * 6, 115 + r * 20 - h, 14, 9, [C.red, C.gold, C.green, C.purple][(i * 2 + r) % 4], 3); }
        box(g, 0, 170, W, 70, "#3ddc84"); pixel(g, 136, 178 - y, 3); circ(g, 130, 196 - y * 2, 9, C.red); circ(g, 190, 196 - y * 2, 9, C.gold); if (s.l) banner(g, s.l, 50, "#c42036", C.white, 24 * pop(k)); text(g, `cheers: ${s.i + 1}`, 308, 18, 14, C.white, "right");
      },
    },
    params: {
      calls: [["greet", ["Zed"]]], idle: { who: [] },
      steps: (D) => { const a = perLine(D, 1000, (l) => ({ snd: "coin" })); D.calls.forEach((c) => { const ok = !c.error && c.out.includes("Welcome, Zed!"); a.push({ d: 1500, l: c.out || "(nothing printed)", i: a.length, label: 'a new player joins: greet("Zed")', ok, snd: ok ? "coin" : "bonk" }); }); return a; },
      draw(g, s, k, t) {
        room(g, "#1d3d5f", "#2a3570"); box(g, 230, 90, 60, 106, "#0d1430", 6, C.gold); text(g, "LOBBY", 160, 40, 13, "#ffffff55");
        const n = (s.i ?? -1); for (let i = Math.max(0, n - 3); i <= n; i++) { const now = i === n, x = now ? 236 - clamp(k * 1.6) * 100 : 20 + (n - 1 - i) * 36; StageView.drawHero(g, x, 148, [C.blue, C.green, "#ff7ac6", C.purple, C.gold][i % 5], now ? 3 : 2); }
        if (s.l) banner(g, s.l, 72, "#1f7a45", C.white, 19);
      },
    },
    return: {
      calls: [["double_points", [50]], ["double_points", [7]], ["double_points", [123]]], idle: {},
      steps: (D) => perCall(D, (c) => c.val === c.args[0] * 2),
      draw(g, s, k, t) {
        sky(g, "#3a1a5c", "#a66cff"); grass(g); star(g, 160, 74, 38 + Math.sin(t / 200) * 2, C.gold, t / 1500); text(g, "×2", 160, 78, 26, C.ink); pixel(g, 136, 148, 3);
        if (s.c) { const q = clamp(k * 2.2); text(g, `+${s.c.args[0]}`, 36 + q * 34, 104 - q * 24, 22, C.white); if (k > .45) { const none = s.c.val === null; text(g, none ? "None!" : `+${show(s.c.val)}`, 254, 80, 32 * pop((k - .45) * 1.8), none || !s.ok ? C.red : C.green, "center", 110); if (none) text(g, "nothing came back", 254, 104, 10, C.white); } }
      },
    },
    bigger: {
      calls: [["bigger", [3, 9]], ["bigger", [10, 2]], ["bigger", [5, 5]]], idle: {},
      steps: (D) => perCall(D, (c) => c.val === Math.max(...c.args)),
      draw(g, s, k, t) {
        night(g, t); const c = s.c; text(g, "FINAL RESULT", 160, 38, 16, C.gold);
        [0, 1].forEach((i) => { const x = i ? 226 : 46, win = c && k > .4 && c.val === c.args[i]; box(g, x - 12, 180, 72, 60, i ? C.red : C.blue, 5); text(g, `Player ${i + 1}`, x + 24, 226, 11, C.white); text(g, c ? c.args[i] : "?", x + 24, 202, 26, C.white); StageView.drawHero(g, x, 131 - (win ? Math.abs(Math.sin(t / 150)) * 8 : 0), i ? "#ff7a7a" : "#7ab8ff", 3); if (win) { const y = 116 - Math.abs(Math.sin(t / 150)) * 8; g.fillStyle = C.gold; g.beginPath(); [[0, 16], [0, 0], [8, 8], [16, -2], [24, 8], [32, 0], [32, 16]].forEach(([a, b]) => g.lineTo(x + 8 + a, y + b)); g.fill(); } });
        if (c && k > .4) { text(g, "winner:", 160, 90, 12, C.white); text(g, show(c.val), 160, 114, 30, s.ok ? C.green : C.red); }
      },
    },
    "bug-area": {
      calls: [["area", [4, 5]], ["area", [3, 7]], ["area", [10, 10]]], idle: {},
      steps: (D) => perCall(D, (c) => c.val === c.args[0] * c.args[1]),
      draw(g, s, k, t) {
        box(g, 0, 0, W, H, "#14204a"); g.globalAlpha = .1; for (let i = 0; i < W; i += 16) { box(g, i, 0, 1, H, C.white); box(g, 0, i, W, 1, C.white); } g.globalAlpha = 1; text(g, "LEVEL EDITOR", 12, 34, 12, C.dim, "left");
        const c = s.c; if (!c) { text(g, "waiting for a room size...", 160, 120, 14, C.dim); return; } const [w, h] = c.args, z = Math.min(16, 150 / h), x0 = 100 - w * z / 2, y0 = 132 - h * z / 2, n = Math.ceil(w * h * clamp(k * 1.8));
        for (let i = 0; i < n; i++) box(g, x0 + (i % w) * z + .5, y0 + Math.floor(i / w) * z + .5, z - 1, z - 1, C.green, 1); text(g, `${w} wide`, 100, y0 - 9, 11, C.white); text(g, `${h} tall`, x0 + w * z + 6, 132, 11, C.white, "left");
        text(g, "tiles to buy", 250, 96, 12, C.dim); if (k > .5) text(g, show(c.val), 250, 124, 34, s.ok ? C.green : C.red, "center", 110);
      },
    },
    "take-hit": {
      calls: [["take_hit", [100, 30]], ["take_hit", [20, 50]], ["take_hit", [10, 10]]], idle: { hp: 100 },
      steps: (D) => perCall(D, (c) => c.val === Math.max(0, c.args[0] - c.args[1])),
      draw(g, s, k, t) {
        const c = s.c, hit = k > .4; let hp = 100; if (c) hp = hit ? (num(c.val) ? c.args[0] + (c.val - c.args[0]) * clamp((k - .4) * 3) : null) : c.args[0];
        battle(g, { hp: hp === null ? null : Math.round(hp) }, k, t); if (!c) return;
        const x = 226 - (k < .4 ? k / .4 * 110 : Math.max(0, 1 - (k - .4) * 3) * 110); if (k < 1) img(g, "slime", x, 150, 48); if (hit) { sparks(g, 90, 170, (k - .4) * 2, C.red, 12, 46); text(g, `-${c.args[1]}`, 90, 130 - (k - .4) * 20, 24, C.red); text(g, `returned ${show(c.val)}`, 226, 68, 15, s.ok ? C.white : "#ffb0b0"); if (c.val === 0) banner(g, "KNOCKED OUT", 96, "#0d1430", C.white, 16); }
      },
    },
    // ========================================================== WORLD 5
    lists: {
      watch: ["inventory"], idle: { v: [] },
      steps: (D) => { const v = Array.isArray(D.vars.inventory) ? D.vars.inventory : []; const a = v.map((_, i) => ({ d: 420, v: v.slice(0, i + 1), on: i, snd: "coin" })); D.lines.slice(0, 4).forEach((l) => a.push({ d: 850, v, on: v.indexOf(l), l, snd: "step" })); return a; },
      draw(g, s, k, t) { bag(g, s, k); if (s.l) banner(g, `print shows: ${s.l}`, 188, "#1f7a45", C.white, 14); },
    },
    upgrade: {
      watch: ["inventory"], idle: { v: ["sword", "shield", "potion"] },
      steps: (D) => { let p; const a = []; D.ev.forEach((e) => { const v = e.v.inventory; if (!Array.isArray(v)) return; const on = p ? v.findIndex((x, i) => x !== p[i]) : -1; if (!p || on >= 0 || v.length !== p.length) a.push({ d: on >= 0 ? 1300 : 700, v, on, up: on >= 0, snd: on >= 0 ? "coin" : "step" }); p = v; }); return a; },
      draw(g, s, k, t) { bag(g, s, k); g.fillStyle = "#3a3f55"; g.beginPath(); g.moveTo(130, 196); g.lineTo(200, 196); g.lineTo(186, 206); g.lineTo(186, 226); g.lineTo(144, 226); g.lineTo(144, 206); g.fill(); text(g, "BLACKSMITH", 165, 234, 9, C.dim); if (s.up) { sparks(g, 164, 196, k, C.gold, 14, 46); banner(g, `slot ${s.on} is now: ${s.v[s.on]}`, 176, "#8a5a00", C.white, 13); } },
    },
    loot: {
      watch: ["inventory"], idle: { v: ["sword", "shield", "potion"] },
      steps: (D) => { const a = []; let p; D.ev.forEach((e) => { const v = e.v.inventory; if (Array.isArray(v) && (!p || v.length !== p.length)) { a.push({ d: 700, v, on: p ? v.length - 1 : -1, snd: "coin" }); p = v; } }); const v = p || []; D.lines.slice(0, 10).forEach((l) => a.push({ d: 550, v, on: v.findIndex((x) => has(l, String(x).toLowerCase())), l, snd: "step" })); return a; },
      draw(g, s, k, t) { bag(g, s, k, 4); if (s.l) banner(g, s.l, 190, "#1f7a45", C.white, 16); },
    },
    "coin-count": {
      watch: ["total"], tests: [{ bags: [5, 12, 3] }, { bags: [100] }, { bags: [1, 2, 3, 4] }], idle: { bags: [] },
      steps: (D) => perTest(D, (T) => T.vars.total === T.in.bags.reduce((a, b) => a + b, 0), (T) => ({ bags: T.in.bags, total: T.vars.total }), 1700),
      draw(g, s, k, t) {
        room(g); const n = s.bags.length; s.bags.forEach((b, i) => { const x = 160 - n * 32 + i * 64 + 8, q = clamp(k * 2.4 * Math.max(1, n) / 1.5 - i); circ(g, x + 24, 88, 21, "#a0673a"); box(g, x + 15, 60, 18, 9, "#8c5a2f", 3); text(g, b, x + 24, 90, 17, C.white); if (q > 0 && q < 1) img(g, "coin", x + 14 + (150 - x) * q, 100 + 60 * q, 18); });
        box(g, 112, 166, 96, 46, "#8c5a2f", 5, "#3a2214"); box(g, 112, 152, 96, 18, "#b5763a", 5, "#3a2214"); text(g, "total", 160, 136, 11, C.dim); if (s.T && k > .5) text(g, show(s.total), 160, 191, 26, s.ok ? C.gold : C.red); else text(g, "?", 160, 191, 22, "#0006");
      },
    },
    "high-score": {
      watch: ["best"], tests: [{ scores: [40, 95, 12, 77] }, { scores: [100, 2, 50] }, { scores: [3, 9, 9, 1] }], idle: { sc: [] },
      steps: (D) => perTest(D, (T) => T.vars.best === Math.max(...T.in.scores), (T) => ({ sc: T.in.scores, best: T.vars.best }), 1900),
      draw(g, s, k, t) {
        night(g, t); text(g, "HIGH SCORES", 160, 40, 20, C.gold); const n = s.sc.length, cur = Math.min(n, Math.floor(clamp(k * 1.7) * (n + .01))), at = s.sc.indexOf(s.best);
        s.sc.forEach((v, i) => { const y = 60 + i * 28, win = cur >= n && i === at; box(g, 50, y, 150, 23, win ? "#3a3310" : "#141b3d", 6, win ? C.gold : i === cur ? C.white : C.line); text(g, `game ${i + 1}`, 62, y + 12, 12, C.dim, "left"); text(g, v, 188, y + 12, 16, win ? C.gold : C.white, "right"); if (win) star(g, 34, y + 11, 11, C.gold); });
        if (n) { text(g, "best", 254, 92, 13, C.dim); text(g, cur >= n ? show(s.best) : "...", 254, 122, 34, s.ok || cur < n ? C.gold : C.red, "center", 90); }
      },
    },
    dicts: {
      watch: ["player"], idle: { p: { name: "Pixel", level: 3, hp: 50 } },
      steps: (D) => { let q; const a = []; D.ev.forEach((e) => { const p = e.v.player; if (!p || typeof p !== "object") return; if (!q || JSON.stringify(p) !== JSON.stringify(q)) { const ch = q ? Object.keys(p).find((x) => p[x] !== q[x]) : null; a.push({ d: ch ? 1000 : 600, p, ch, was: ch ? q[ch] : null, snd: ch ? "coin" : null }); } q = p; }); return a; },
      draw(g, s, k, t) {
        sky(g, "#14204a", "#3d8bff"); grass(g); if (s.ch) { g.globalAlpha = .5 * (1 - k); box(g, 30, 0, 84, 200, C.gold); g.globalAlpha = 1; } pixel(g, 40, 132 - (s.ch ? hop(k, 20) : 0), 4); sparks(g, 72, 160, s.ch ? k : 0, C.gold, 14, 60);
        const ks = Object.keys(s.p).slice(0, 6); box(g, 150, 44, 156, 28 + ks.length * 26, "#141b3dee", 10, C.gold); text(g, "PLAYER STATS", 228, 58, 11, C.gold); ks.forEach((x, i) => { const y = 82 + i * 26, on = s.ch === x; text(g, x, 164, y, 14, C.dim, "left", 60); text(g, show(s.p[x]), 294, y, 17 * (on ? pop(k) : 1), on ? C.green : C.white, "right", 70); }); if (s.ch) banner(g, s.ch === "level" ? "LEVEL UP!" : `${s.ch}: ${show(s.was)} → ${show(s.p[s.ch])}`, 26, "#8a5a00", C.white, 15);
      },
    },
    cart: {
      watch: ["total"], tests: [{ cart: ["potion", "potion", "sword"] }, { cart: ["shield"] }, { cart: ["sword", "shield", "potion"] }], idle: { cart: [] },
      steps: (D) => perTest(D, (T) => T.vars.total === T.in.cart.reduce((a, i) => a + PR[i], 0), (T) => ({ cart: T.in.cart, total: T.vars.total, label: `cart: ${T.in.cart.join(", ")}` }), 1800),
      draw(g, s, k, t) {
        room(g, "#4a2f1e", "#2b1a10"); box(g, 60, 34, 200, 26, "#c42036", 5); text(g, "PIXEL'S ITEM SHOP", 160, 47, 14, C.white); const n = s.cart.length; s.cart.forEach((c, i) => { const x = 30 + i * 62, on = k * 1.8 * n > i; g.globalAlpha = on ? 1 : .3; box(g, x, 66, 54, 54, "#0e1533", 6, C.line); item(g, c, x + 9, 69, 36); text(g, `${PR[c]} coins`, x + 27, 112, 9, C.gold); g.globalAlpha = 1; });
        box(g, 0, 170, W, 70, "#8a5a2b"); box(g, 0, 166, W, 7, "#b5763a"); pixel(g, 40, 122 + 8, 3); box(g, 212, 128, 86, 46, "#3a3f55", 6); box(g, 220, 134, 70, 24, "#0a2a14", 3); text(g, s.T && k > .5 ? show(s.total) : "---", 255, 146, 17, s.ok || !s.T || k <= .5 ? C.green : C.red, "center", 66); text(g, "TOTAL", 255, 166, 8, C.dim);
      },
    },
    "bug-worlds": {
      idle: { lines: [] }, steps: (D) => perLine(D, 600, () => ({ snd: "step" })),
      draw(g, s, k, t) {
        box(g, 0, 0, W, H, "#1d4a8f"); const P = [[44, 160, "#3ddc84"], [118, 92, "#e8c46a"], [198, 150, "#c9efff"], [272, 84, "#ff5c3d"]]; g.setLineDash([5, 5]); g.strokeStyle = "#ffffff66"; g.lineWidth = 3; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); g.setLineDash([]); text(g, "WORLD MAP", 160, 34, 16, C.white);
        P.forEach(([x, y, c], i) => { const on = s.lines.length > i; circ(g, x, y, 30 * (s.i === i ? pop(k) : 1), on ? c : "#ffffff22"); if (on) { text(g, String(s.lines[i]).replace(/^World\s*\d+\s*is\s*/i, ""), x, y, 13, C.ink, "center", 54); text(g, i + 1, x, y - 16, 11, C.ink); } else text(g, "?", x, y, 20, "#ffffff66"); }); const q = Math.min(3, s.lines.length - 1); if (q >= 0) pixel(g, P[q][0] - 16, P[q][1] + 24 - hop(k, 8), 2); if (s.l) text(g, s.l, 160, 226, 12, C.white);
      },
    },
    // ========================================================== WORLD 7
    "cls-intro": {
      evals: ["[[v.name, v.hp] for v in list(globals().values()) if type(v).__name__ == 'Monster' and hasattr(v, 'name') and hasattr(v, 'hp')]"], idle: { ms: [] },
      steps: (D) => { const ms = ((D.evals[0] || {}).val || []).slice(0, 4); const a = ms.map((_, i) => ({ d: 600, ms: ms.slice(0, i + 1), born: i, snd: "paint" })); perLine(D, 850).slice(0, 8).forEach((s) => a.push({ d: 850, ms, l: s.l, who: ms.findIndex((m) => has(s.l, String(m[0]).toLowerCase())), snd: "bonk" })); return a; },
      draw(g, s, k, t) {
        sky(g, "#1a0f2e", "#5a2a66"); grass(g); box(g, 8, 28, 76, 50, "#1d3d8f", 4, "#7fd3ff"); text(g, "class Monster", 46, 40, 10, C.white); text(g, "the blueprint", 46, 53, 9, "#7fd3ff"); text(g, "name · hp", 46, 66, 9, "#7fd3ff"); const n = s.ms.length, kinds = ["slime", "bat", "alien", "rock"];
        s.ms.forEach((m, i) => { const x = 160 - n * 48 + i * 96 + 20, roar = s.who === i, z = 56 * (s.born === i ? clamp(k * 1.8) : roar ? pop(k) : 1); img(g, kinds[i], x + 28 - z / 2, 196 - z + (roar ? Math.sin(t / 25) * 2 : 0), z); bar(g, x, 122, 56, 11, 1, C.red, `${show(m[1])} hp`); text(g, show(m[0]), x + 28, 114, 12, C.white, "center", 80); }); if (s.l) banner(g, s.l, 90, "#c42036", C.white, 16);
      },
    },
    "cls-methods": {
      evals: ["(lambda m: [[m.hp, m.is_alive()], (m.hit(12), [m.hp, m.is_alive()])[1], (m.hit(10), [m.hp, m.is_alive()])[1], (m.hit(50), [m.hp, m.is_alive()])[1]])(Monster('Zog', 30))"], idle: { hp: 30, dmg: 0 },
      steps: (D) => { const e = D.evals[0]; if (!e || !e.val) return []; const want = [[30, true], [18, true], [8, true], [0, false]], dm = [0, 12, 10, 50]; return e.val.map((v, i) => { const ok = v[0] === want[i][0] && v[1] === want[i][1]; return { d: 1100, hp: v[0], alive: v[1], was: i ? e.val[i - 1][0] : v[0], dmg: dm[i], ok, label: i ? `zog.hit(${dm[i]})  then  zog.is_alive()` : "zog.is_alive()", snd: i ? "bonk" : "step" }; }); },
      draw(g, s, k, t) {
        sky(g, "#1a0f2e", "#5a2a66"); grass(g); pixel(g, 40, 148, 3); const dead = s.alive === false, q = clamp((k - .3) * 3); if (s.dmg && k < .35) img(g, "laser", 90 + k * 340, 158, 18); g.save(); if (dead) { g.globalAlpha = 1 - clamp((k - .4) * 2) * .7; } img(g, "slime", 212 + (s.dmg && k > .3 && k < .6 ? Math.sin(t / 20) * 4 : 0), 132, 64); g.restore(); if (s.dmg) { sparks(g, 244, 164, q * .99, C.orange, 12, 44); if (k > .3) text(g, `-${s.dmg}`, 244, 118 - k * 12, 20, C.red); }
        const hp = num(s.hp) && num(s.was) ? Math.round(s.was + (s.hp - s.was) * q) : s.hp; text(g, "Zog", 244, 58, 13, C.white); bar(g, 190, 68, 108, 16, num(hp) ? hp / 30 : 0, C.red, `${show(hp)} hp`); if (s.alive !== undefined) text(g, `is_alive() → ${show(s.alive)}`, 90, 78, 14, s.alive ? C.green : "#ffb0b0"); if (dead && k > .5) banner(g, "MONSTER DEFEATED", 108, "#1f7a45", C.white, 14);
      },
    },
    "cls-bug": {
      idle: { i: -1 }, steps: (D) => perLine(D, 1000, (l) => ({ f: +(/(\d+)\s*fuel/.exec(l) || [])[1], snd: "coin" })),
      draw(g, s, k, t) { night(g, t); const at = s.i < 0 ? 0 : Math.min(3, s.i + clamp(k)); circ(g, 288, 60, 34, C.purple); circ(g, 278, 50, 8, "#8a4ae0"); g.save(); g.translate(60 + at * 66, 150 - at * 24); g.rotate(1.2); if (s.l && k < 1) { circ(g, 0, 36, 9, C.orange); circ(g, 0, 33, 5, "#ffe14d"); } img(g, "ship", -30, -30, 60); g.restore(); const f = num(s.f) ? s.f : 100; bar(g, 14, 14, 150, 19, s.i < 0 ? 1 : f / 100, C.green, s.i < 0 ? "fuel 100" : num(s.f) ? `fuel ${f}` : "fuel ?"); if (s.l) banner(g, s.l, 214, "#141b3d", C.white, 15); else text(g, "s.fly() should launch it", 160, 214, 12, C.dim); },
    },
    "cls-inherit": {
      evals: ["(lambda b: [[b.shield, b.hp]] + [(b.hit(60), [b.shield, b.hp])[1] for _ in range(4)])(Boss('Dragon'))"], idle: { sh: 100, hp: 500 },
      steps: (D) => { const e = D.evals[0]; if (!e || !e.val) return []; const want = [[100, 500], [40, 500], [0, 500], [0, 440], [0, 380]]; return e.val.map((v, i) => { const p = i ? e.val[i - 1] : v; return { d: i ? 950 : 600, sh: v[0], hp: v[1], p, i, ok: v[0] === want[i][0] && v[1] === want[i][1], label: i ? "boss.hit(60)" : "the boss appears", snd: i ? "bonk" : "paint" }; }); },
      draw(g, s, k, t) {
        sky(g, "#2a0a14", "#8c1f3a"); grass(g); pixel(g, 30, 148, 3); const q = clamp((k - .3) * 3), L = (a, b) => num(a) && num(b) ? Math.round(a + (b - a) * q) : b, sh = s.p ? L(s.p[0], s.sh) : s.sh, hp = s.p ? L(s.p[1], s.hp) : s.hp; if (s.i && k < .3) img(g, "laser", 80 + k * 400, 146, 20);
        img(g, "bat", 178 + (s.i && k > .3 && k < .6 ? Math.sin(t / 20) * 4 : 0), 74 + Math.sin(t / 300) * 5, 112); if (num(sh) && sh > 0) { g.globalAlpha = .25 + sh / 300; circ(g, 234, 132, 64, C.blue); g.globalAlpha = 1; } if (s.i) sparks(g, 210, 140, q * .99, C.orange, 12, 50);
        text(g, "shield", 12, 41, 11, C.white, "left"); bar(g, 54, 33, 130, 15, num(sh) ? sh / 100 : 0, C.blue, show(sh)); text(g, "hp", 12, 62, 11, C.white, "left"); bar(g, 54, 54, 130, 15, num(hp) ? hp / 500 : 0, C.red, show(hp));
      },
    },
  };
  const PR = { sword: 50, potion: 10, shield: 30 };
  function bag(g, s, k, min = 3) { room(g, "#23406b", "#4a3a2a"); text(g, "INVENTORY", 160, 40, 16, C.gold); box(g, 10, 54, 300, 104, "#141b3dcc", 12, C.line); slots(g, s.v, 70, { min, on: s.on, k }); pixel(g, 20, 178, 3); }

  // ------------------------------------------------------------ framework
  function stepsFor(sc, D, warm) {
    let a = [];
    try { a = sc.steps(D, warm) || []; } catch (e) { console.warn("scene", e); }
    let res = []; a = a.map((s) => { if (s.ok !== undefined) res = [...res, s.ok]; return { ...s, res }; });
    const last = a.at(-1) || { ...sc.idle, d: 0, res: [] };
    if (D.error) a.push({ ...last, d: 900, frozen: true, crash: a.length ? "THE GAME CRASHED" : "THE GAME CAN'T START YET", snd: "bonk" });
    else if (!a.length) a.push({ ...last, d: 500, note: "Your code ran, but nothing changed in the game." });
    const total = a.reduce((x, s) => x + s.d, 0), f = Math.min(1, 9000 / total);  // never more than about 9 seconds
    a.forEach((s) => (s.d *= f)); return a;
  }
  function render(ctx, sc, s, k, t, heroHex) {
    const g = ctx; hero = StageView.heroColor(null, heroHex, t) || heroHex || C.orange;
    g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
    s = s || sc.idle;
    try { sc.draw(g, s, s.frozen ? 1 : k, s.frozen ? 0 : t); } catch (e) { console.warn("scene draw", e); }
    g.globalAlpha = 1; g.setLineDash([]);
    if (s.label || (s.res && s.res.length)) {
      box(g, 0, 0, W, 21, "#070b1aee"); const n = (s.res || []).length, tw = W - 22 - n * 15;
      if (s.label) text(g, "🎮 " + s.label, 7, 11, 11.5, C.white, "left", tw);
      (s.res || []).forEach((r, i) => { const x = W - 10 - (n - 1 - i) * 15, on = i < n - 1 || k > .55 || s.frozen; circ(g, x, 10.5, 6, !on ? "#3a3f55" : r ? C.green : C.red); if (on) text(g, r ? "✓" : "✗", x, 11, 9, r ? C.ink : C.white); });
    }
    if (s.crash) { g.globalAlpha = .55; box(g, 0, 0, W, H, "#070b1a"); g.globalAlpha = 1; for (let y = 0; y < H; y += 6) box(g, 0, y, W, 1, "#ff4d4d22"); banner(g, s.crash, 112, "#c42036", C.white, 20); text(g, "Fix the red error below and run it again.", 160, 140, 12, C.white); }
    if (s.note) banner(g, s.note, 222, "#3a3f55", C.white, 11);
    g.restore();
  }
  const spec = (sc, warm) => ({ watch: sc.watch || [], tests: warm ? [] : sc.tests || [], calls: warm ? [] : sc.calls || [], evals: warm ? [] : sc.evals || [] });
  window.CQScenes = { get: (id, warm) => warm ? (S[id] && S[id].warm ? S[id] : S[id] ? talk : null) : S[id] || null, ids: Object.keys(S), spec, steps: stepsFor, render };
})();
