// Draws the stage: grid worlds (played back frame by frame) and live game frames.
(function () {
  const TILE = 20, W = 320, H = 240;
  const ORANGE = "#ff9f1c";
  const HERO = [
    "       aa       ",
    "       dd       ",
    "    dddddddd    ",
    "   dbbbbbbbbd   ",
    "  dbbbbbbbbbbd  ",
    "  dbwwbbbbwwbd  ",
    "  dbwkbbbbwkbd  ",
    "  dbbbbbbbbbbd  ",
    "  dbbbddddbbbd  ",
    "   dbbbbbbbbd   ",
    "    dddddddd    ",
    "   dbbbbbbbbd   ",
    "  dbbbllllbbbd  ",
    "  dbbbllllbbbd  ",
    "   dddd  dddd   ",
    "   dd      dd   ",
  ];

  function heroColor(c, profileColor, t) {
    let col = c;
    if ((!c || c.toLowerCase() === ORANGE) && profileColor) col = profileColor;
    if (col === "rainbow") col = `hsl(${(t / 8) % 360}, 90%, 60%)`;
    return col;
  }

  function drawHero(ctx, x, y, color, scale = 1) {
    for (let r = 0; r < 16; r++) {
      const row = HERO[r];
      for (let c = 0; c < 16; c++) {
        const ch = row[c];
        if (ch === " ") continue;
        ctx.fillStyle = ch === "d" ? "#0d1430" : ch === "w" ? "#ffffff" : ch === "k" ? "#0d1430"
          : ch === "a" ? "#ffc83d" : ch === "l" ? "rgba(255,255,255,0.55)" : color;
        if (ch === "l") { ctx.fillStyle = color; ctx.fillRect(x + c * scale, y + r * scale, scale, scale); ctx.fillStyle = "rgba(255,255,255,0.45)"; }
        ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
      }
    }
  }

  function drawCoin(ctx, x, y, size = 12, t = 0) {
    const squish = Math.abs(Math.cos(t / 300)) * 0.6 + 0.4;
    const cx = x + size / 2, cy = y + size / 2;
    ctx.fillStyle = "#b8860b";
    ctx.beginPath(); ctx.ellipse(cx, cy, size / 2 * squish, size / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffc83d";
    ctx.beginPath(); ctx.ellipse(cx, cy, size / 2 * squish - 1.5, size / 2 - 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.fillRect(cx - 1, cy - size / 4, 2, size / 2);
  }

  function drawWall(ctx, x, y) {
    ctx.fillStyle = "#6b4a3a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#8c6450";
    ctx.fillRect(x + 1, y + 1, 8, 4); ctx.fillRect(x + 11, y + 1, 8, 4);
    ctx.fillRect(x + 1, y + 7, 3, 5); ctx.fillRect(x + 6, y + 7, 8, 5); ctx.fillRect(x + 16, y + 7, 3, 5);
    ctx.fillRect(x + 1, y + 14, 8, 5); ctx.fillRect(x + 11, y + 14, 8, 5);
  }

  function drawFlag(ctx, x, y, t) {
    ctx.fillStyle = "#e8e8f0"; ctx.fillRect(x + 5, y + 2, 2, 17);
    const wave = Math.sin(t / 200) * 1.5;
    ctx.fillStyle = "#ff4d4d";
    ctx.beginPath(); ctx.moveTo(x + 7, y + 2); ctx.lineTo(x + 17, y + 5 + wave); ctx.lineTo(x + 7, y + 10); ctx.fill();
  }

  function bubble(ctx, text, hx, hy) {
    if (!text) return;
    ctx.font = "bold 9px Nunito, sans-serif";
    const s = text.length > 40 ? text.slice(0, 38) + "…" : text;
    const w = Math.min(ctx.measureText(s).width + 10, 300);
    let bx = Math.max(2, Math.min(W - w - 2, hx + 10 - w / 2));
    let by = hy - 18;
    if (by < 2) by = hy + 22;
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#0d1430"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(bx, by, w, 15, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0d1430"; ctx.fillText(s, bx + 5, by + 11);
  }

  // f = one grid frame; pos = [x, y] in tiles (possibly between tiles while animating)
  function renderGrid(ctx, f, pos, opts = {}) {
    const t = performance.now();
    ctx.fillStyle = f.bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += TILE) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += TILE) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
    for (const [x, y, c] of (f.gh || [])) {
      ctx.globalAlpha = 0.18; ctx.fillStyle = c; ctx.fillRect(x * TILE + 1, y * TILE + 1, TILE - 1, TILE - 1); ctx.globalAlpha = 1;
      ctx.setLineDash([3, 2]); ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.strokeRect(x * TILE + 2.5, y * TILE + 2.5, TILE - 4, TILE - 4); ctx.setLineDash([]);
    }
    for (const [x, y, c] of f.p) { ctx.fillStyle = c; ctx.fillRect(x * TILE + 1, y * TILE + 1, TILE - 1, TILE - 1); }
    for (const [x, y] of f.w) drawWall(ctx, x * TILE, y * TILE);
    if (f.g) drawFlag(ctx, f.g[0] * TILE, f.g[1] * TILE, t);
    for (const [x, y] of f.k) drawCoin(ctx, x * TILE + 4, y * TILE + 4, 12, t);
    const shake = f.b ? Math.sin(t / 25) * 2 : 0;
    const hx = pos[0] * TILE + 2 + shake, hy = pos[1] * TILE + 2;
    drawHero(ctx, hx, hy, heroColor(f.c, opts.heroColor, t));
    if (f.b) { ctx.font = "bold 9px Nunito, sans-serif"; ctx.fillStyle = "#ffe14d"; ctx.fillText("BONK!", hx - 4, hy - 4); }
    bubble(ctx, f.s, hx, hy);
  }

  function renderGame(ctx, cmds, opts = {}) {
    const t = performance.now();
    ctx.fillStyle = "#14204a"; ctx.fillRect(0, 0, W, H);
    for (const c of cmds) {
      const k = c[0];
      if (k === "clear") { ctx.fillStyle = c[1]; ctx.fillRect(0, 0, W, H); }
      else if (k === "rect") { ctx.fillStyle = c[5]; ctx.fillRect(c[1], c[2], c[3], c[4]); }
      else if (k === "circle") { ctx.fillStyle = c[4]; ctx.beginPath(); ctx.arc(c[1], c[2], Math.max(0, c[3]), 0, Math.PI * 2); ctx.fill(); }
      else if (k === "text") { ctx.fillStyle = c[4]; ctx.font = `bold ${c[5]}px Nunito, sans-serif`; ctx.textBaseline = "top"; ctx.fillText(c[1], c[2], c[3]); ctx.textBaseline = "alphabetic"; }
      else if (k === "hero") drawHero(ctx, Math.round(c[1]), Math.round(c[2]), heroColor(c[3], opts.heroColor, t));
      else if (k === "coin") drawCoin(ctx, c[1], c[2], 12, t);
    }
  }

  // Pygame Zero frame. Like the real thing, the screen is NOT wiped between frames
  // unless the game calls screen.clear() or screen.fill().
  const ANCHOR = { topleft: ["left", "top"], center: ["center", "middle"], midtop: ["center", "top"], midbottom: ["center", "bottom"],
    topright: ["right", "top"], bottomleft: ["left", "bottom"], bottomright: ["right", "bottom"], midleft: ["left", "middle"], midright: ["right", "middle"] };
  function renderPgz(ctx, cmds) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.imageSmoothingEnabled = false;
    for (const c of cmds) {
      const k = c[0];
      if (k === "fill") { ctx.fillStyle = c[1]; ctx.fillRect(0, 0, W, H); }
      else if (k === "frect") { ctx.fillStyle = c[5]; ctx.fillRect(c[1], c[2], c[3], c[4]); }
      else if (k === "rect") { ctx.strokeStyle = c[5]; ctx.lineWidth = c[6]; ctx.strokeRect(c[1] + c[6] / 2, c[2] + c[6] / 2, c[3] - c[6], c[4] - c[6]); }
      else if (k === "fcircle") { ctx.fillStyle = c[4]; ctx.beginPath(); ctx.arc(c[1], c[2], Math.max(0, c[3]), 0, Math.PI * 2); ctx.fill(); }
      else if (k === "circle") { ctx.strokeStyle = c[4]; ctx.lineWidth = c[5]; ctx.beginPath(); ctx.arc(c[1], c[2], Math.max(0, c[3]), 0, Math.PI * 2); ctx.stroke(); }
      else if (k === "line") { ctx.strokeStyle = c[5]; ctx.lineWidth = c[6]; ctx.beginPath(); ctx.moveTo(c[1], c[2]); ctx.lineTo(c[3], c[4]); ctx.stroke(); }
      else if (k === "text") {
        const [al, bl] = ANCHOR[c[4]] || ANCHOR.topleft;
        ctx.font = `bold ${Math.round(c[5] * 0.8)}px Nunito, Arial, sans-serif`; ctx.textAlign = al; ctx.textBaseline = bl; ctx.fillStyle = c[6];
        String(c[1]).split("\n").forEach((line, i) => ctx.fillText(line, c[2], c[3] + i * c[5] * 0.9));
        ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      } else if (k === "img" && window.CQAssets) {
        const im = CQAssets.image(c[1]);
        if (c[6]) { ctx.save(); ctx.translate(c[2] + c[4] / 2, c[3] + c[5] / 2); ctx.rotate(-c[6] * Math.PI / 180); ctx.drawImage(im, -c[4] / 2, -c[5] / 2, c[4], c[5]); ctx.restore(); }
        else ctx.drawImage(im, Math.round(c[2]), Math.round(c[3]), c[4], c[5]);
      }
    }
  }

  function renderIdle(ctx, msg) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    ctx.fillStyle = "#0d1430"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#8a8fa3"; ctx.font = `bold ${Math.round(w / 28)}px Nunito, sans-serif`; ctx.textAlign = "center";
    ctx.fillText(msg, w / 2, h / 2); ctx.textAlign = "left";
  }

  window.StageView = { heroColor, renderGrid, renderGame, renderPgz, renderIdle, drawHero, W, H, TILE };
})();
