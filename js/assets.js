// Code Quest game assets: pixel-art pictures and sound effects that work like
// Pygame Zero's images/ and sounds/ folders, plus a tiny zip maker for downloads.
(function () {
  const SCALE = 2;
  const HERO = [
    "       aa       ", "       dd       ", "    dddddddd    ", "   dbbbbbbbbd   ", "  dbbbbbbbbbbd  ", "  dbwwbbbbwwbd  ",
    "  dbwkbbbbwkbd  ", "  dbbbbbbbbbbd  ", "  dbbbddddbbbd  ", "   dbbbbbbbbd   ", "    dddddddd    ", "   dbbbbbbbbd   ",
    "  dbbbllllbbbd  ", "  dbbbllllbbbd  ", "   dddd  dddd   ", "   dd      dd   "];
  const heroPal = { d: "#0d1430", b: "#ff9f1c", w: "#ffffff", k: "#0d1430", a: "#ffc83d", l: "#ffd08a" };
  const MAPS = {
    hero: { rows: HERO, pal: heroPal },
    hero_walk: { rows: HERO.slice(0, 14).concat(["  dddd    dddd  ", " dd          dd "]), pal: heroPal },
    hero_jump: { rows: ["   d   aa   d   ", "   d   dd   d   "].concat(HERO.slice(2, 13)).concat(["  dbbbllllbbbd  ", "    dddddddd    ", "                "]), pal: heroPal },
    coin: { rows: ["    yyyy    ", "  yyYYYYyy  ", " yYYYYYYYYy ", " yYYwYYYYYy ", "yYYYwYYYYYYy", "yYYYwYYYYYYy", "yYYYwYYYYYYy", "yYYYYYYYYYYy", " yYYYYYYYYy ", " yYYYYYYYYy ", "  yyYYYYyy  ", "    yyyy    "],
      pal: { y: "#b8860b", Y: "#ffc83d", w: "#fff3b0" } },
    gem: { rows: ["            ", "   cccccc   ", "  cCCwCCCc  ", " cCCwCCCCCc ", "cccccccccccc", " cCCCCCCCCc ", "  cCCCCCCc  ", "   cCCCCc   ", "    cCCc    ", "     cc     ", "            ", "            "],
      pal: { c: "#1e88c8", C: "#7fd3ff", w: "#ffffff" } },
    heart: { rows: ["            ", "  rrr  rrr  ", " rRRRrrRRRr ", "rRwRRRRRRRRr", "rRRRRRRRRRRr", "rRRRRRRRRRRr", " rRRRRRRRRr ", "  rRRRRRRr  ", "   rRRRRr   ", "    rRRr    ", "     rr     ", "            "],
      pal: { r: "#8c1f3a", R: "#ff4d6d", w: "#ffd0d8" } },
    rock: { rows: ["     gggggg     ", "   ggGGGGGGgg   ", "  gGGGGGGGGGGg  ", " gGGhGGGGGGGGGg ", " gGhhGGGGGGGGGg ", "gGGGGGGGGGGGGGGg", "gGGGGGGGGGGGGGGg", "gGGGGGGGGGGgGGGg",
      "gGGGGGGGGGGGGGGg", "gGGGGGGgGGGGGGGg", "gGGGGGGGGGGGGGGg", " gGGGGGGGGGGGGg ", " gGGGGGGGGGGGGg ", "  gGGGGGGGGGGg  ", "   ggGGGGGGgg   ", "     gggggg     "],
      pal: { g: "#4a4f63", G: "#8a8fa3", h: "#c8ccd8" } },
    slime: { rows: ["                ", "                ", "                ", "                ", "      dddd      ", "    ddSSSSdd    ", "   dSSSSSSSSd   ", "  dSSsSSSSSSSd  ",
      "  dSSsSSSSSSSd  ", " dSSwkSSSSwkSSd ", " dSSwkSSSSwkSSd ", " dSSSSSSSSSSSSd ", "dSSSSSddddSSSSSd", "dSSSSSSSSSSSSSSd", "dSSSSSSSSSSSSSSd", " dddddddddddddd "],
      pal: { d: "#0f4d2a", S: "#3ddc84", s: "#a6f04a", w: "#ffffff", k: "#0d1430" } },
    bat: { rows: ["                ", "                ", "                ", "  p    pp    p  ", " pp   pPPp   pp ", " ppp pPPPPp ppp ", "pPPPppPPPPppPPPp", "pPPPPPPPPPPPPPPp",
      "pPPPPPwkPwkPPPPp", " pPPPPPPPPPPPPp ", "  pP pPPPPp Pp  ", "  p   pPPp   p  ", "       pp       ", "                ", "                ", "                "],
      pal: { p: "#3a1a5c", P: "#a66cff", w: "#ffffff", k: "#ff4d4d" } },
    ship: { rows: ["       ww       ", "       ww       ", "      wBBw      ", "      wBBw      ", "     wBccBw     ", "     wBccBw     ", "    wBBBBBBw    ", "   wBBBBBBBBw   ",
      "  wBBBBBBBBBBw  ", " wBBBrBBBBrBBBw ", "wBBBrrBBBBrrBBBw", "wBBwwwBBBBwwwBBw", "www  wBBBBw  www", "      oooo      ", "      oOOo      ", "       oo       "],
      pal: { w: "#e8e8f0", B: "#3d8bff", c: "#7fd3ff", r: "#ff4d4d", o: "#ff9f1c", O: "#ffe14d" } },
    alien: { rows: ["                ", "      pppp      ", "    ppPPPPpp    ", "   pPPPPPPPPp   ", "  pPPwwPPwwPPp  ", "  pPPwkPPwkPPp  ", "  pPPPPPPPPPPp  ", "   pPPPddPPPp   ",
      "    pPPPPPPp    ", "   pp pPPp pp   ", "  pp  pPPp  pp  ", "  p    pp    p  ", "                ", "                ", "                ", "                "],
      pal: { p: "#1f7a45", P: "#a6f04a", w: "#ffffff", k: "#0d1430", d: "#1f7a45" } },
    laser: { rows: [" rr ", "rRRr", "rRRr", "rRRr", "rRRr", "rRRr", "rRRr", "rRRr", "rRRr", " rr "], pal: { r: "#ff4d4d", R: "#ffe0e0" } },
    star: { rows: ["   yy   ", "   yy   ", "yyyyyyyy", " yyyyyy ", "  yyyy  ", " yy  yy ", "yy    yy", "        "], pal: { y: "#ffe14d" } },
  };
  // procedural tiles (16x16)
  const PROC = {
    block(c) { c.fillStyle = "#5a2f1e"; c.fillRect(0, 0, 16, 16); c.fillStyle = "#b5603a";
      [[0, 0, 7, 3], [8, 0, 8, 3], [0, 4, 3, 3], [4, 4, 7, 3], [12, 4, 4, 3], [0, 8, 7, 3], [8, 8, 8, 3], [0, 12, 3, 4], [4, 12, 7, 4], [12, 12, 4, 4]].forEach((r) => c.fillRect(...r));
      c.fillStyle = "#d9845a"; [[0, 0, 7, 1], [8, 0, 8, 1], [4, 4, 7, 1], [0, 8, 7, 1], [8, 8, 8, 1], [4, 12, 7, 1]].forEach((r) => c.fillRect(...r)); },
    grass(c) { c.fillStyle = "#8a5a2b"; c.fillRect(0, 0, 16, 16); c.fillStyle = "#6b4420"; [[2, 8], [9, 10], [5, 13], [12, 6], [13, 13]].forEach(([x, y]) => c.fillRect(x, y, 2, 1));
      c.fillStyle = "#3ddc84"; c.fillRect(0, 0, 16, 4); c.fillStyle = "#1f7a45"; for (let x = 0; x < 16; x += 2) c.fillRect(x, 4, 1, (x * 7) % 3 + 1); c.fillStyle = "#a6f04a"; c.fillRect(0, 0, 16, 1); },
    flag(c) { c.fillStyle = "#e8e8f0"; c.fillRect(3, 1, 2, 15); c.fillStyle = "#ff4d4d"; for (let i = 0; i < 6; i++) c.fillRect(5, 2 + i, 10 - i * 1.5, 1); c.fillStyle = "#8a8fa3"; c.fillRect(1, 15, 6, 1); },
    door(c) { c.fillStyle = "#3a2214"; c.fillRect(2, 0, 12, 16); c.fillStyle = "#8c5a2f"; c.fillRect(3, 1, 10, 15); c.fillStyle = "#6b4420"; c.fillRect(8, 1, 1, 15);
      c.fillStyle = "#ffc83d"; c.fillRect(10, 8, 2, 2); },
    spike(c) { c.fillStyle = "#c8ccd8"; for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) c.fillRect(k * 8 + i / 2, 15 - i * 2, 8 - i, 2); c.fillStyle = "#8a8fa3"; c.fillRect(0, 15, 16, 1); },
  };
  const cache = {};
  function build(name) {
    let w, h, paint;
    if (MAPS[name]) {
      const m = MAPS[name]; h = m.rows.length; w = Math.max(...m.rows.map((r) => r.length));
      paint = (c) => m.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== " " && m.pal[ch]) { c.fillStyle = m.pal[ch]; c.fillRect(x, y, 1, 1); } }));
    } else { w = 16; h = 16; paint = PROC[name]; }
    const small = document.createElement("canvas"); small.width = w; small.height = h;
    paint(small.getContext("2d"));
    const big = document.createElement("canvas"); big.width = w * SCALE; big.height = h * SCALE;
    const bc = big.getContext("2d"); bc.imageSmoothingEnabled = false; bc.drawImage(small, 0, 0, w * SCALE, h * SCALE);
    return big;
  }
  const NAMES = [...Object.keys(MAPS), ...Object.keys(PROC)];
  function image(name) { return cache[name] || (cache[name] = build(name)); }
  function sizes() { const o = {}; NAMES.forEach((n) => { const c = image(n); o[n] = [c.width, c.height]; }); return o; }

  // ---------------------------------------------------------------- sounds
  const RATE = 22050;
  function synth(name) {
    const out = [];
    const sq = (f, t) => (Math.sin(2 * Math.PI * f * t) >= 0 ? 1 : -1);
    const tone = (freqAt, dur, wave = "sq", vol = 0.35) => {
      const n = Math.floor(dur * RATE); let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / RATE; ph += freqAt(t / dur) / RATE; const env = Math.min(1, i / 60) * (1 - i / n);
        const v = wave === "sq" ? (ph % 1 < 0.5 ? 1 : -1) : wave === "tri" ? 1 - 4 * Math.abs((ph % 1) - 0.5) : Math.random() * 2 - 1;
        out.push(v * env * vol); }
    };
    const noise = (dur, vol, smooth = 1) => { const n = Math.floor(dur * RATE); let last = 0;
      for (let i = 0; i < n; i++) { last += ((Math.random() * 2 - 1) - last) / smooth; out.push(last * vol * Math.pow(1 - i / n, 2)); } };
    if (name === "coin") { tone(() => 988, 0.07); tone(() => 1319, 0.16); }
    else if (name === "jump") tone((k) => 300 + 450 * k, 0.18);
    else if (name === "hit") { noise(0.12, 0.6, 2); tone(() => 110, 0.1); }
    else if (name === "laser") tone((k) => 1400 - 1100 * k, 0.15);
    else if (name === "explode") noise(0.55, 0.9, 6);
    else if (name === "win") [523, 659, 784, 1047].forEach((f) => tone(() => f, 0.12));
    else if (name === "lose") [392, 330, 262].forEach((f) => tone(() => f, 0.18, "tri", 0.5));
    else if (name === "powerup") [440, 554, 659, 880, 1109].forEach((f) => tone(() => f, 0.06));
    return Float32Array.from(out);
  }
  function wav(name) {
    const s = synth(name), b = new ArrayBuffer(44 + s.length * 2), v = new DataView(b);
    const str = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    str(0, "RIFF"); v.setUint32(4, 36 + s.length * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, s.length * 2, true);
    s.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    return new Uint8Array(b);
  }
  const SOUND_NAMES = ["coin", "jump", "hit", "laser", "explode", "win", "lose", "powerup"];
  let actx = null; const buffers = {};
  function play(name, muted) {
    if (muted || !SOUND_NAMES.includes(name)) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (!buffers[name]) { const s = synth(name); const b = actx.createBuffer(1, s.length, RATE); b.copyToChannel(s, 0); buffers[name] = b; }
      const src = actx.createBufferSource(); src.buffer = buffers[name]; const g = actx.createGain(); g.gain.value = 0.5;
      src.connect(g); g.connect(actx.destination); src.start();
    } catch (e) {}
  }

  // ---------------------------------------------------------------- zip (stored, no compression)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) { // files: [{name, data: Uint8Array}]
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true);
      c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + f.data.length;
    }
    const csize = central.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/zip" });
  }
  async function pngBytes(name) {
    const c = image(name);
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  }
  async function exportGame(code, title) {
    const enc = new TextEncoder();
    const files = [{ name: "game.py", data: enc.encode(code) }];
    for (const n of NAMES) files.push({ name: `images/${n}.png`, data: await pngBytes(n) });
    for (const n of SOUND_NAMES) files.push({ name: `sounds/${n}.wav`, data: wav(n) });
    files.push({ name: "HOW-TO-PLAY.txt", data: enc.encode(`${title}\nMade in Code Quest with real Python + Pygame Zero.\n\nTo play on your computer:\n1. Unzip this folder.\n2. Open a Terminal in the folder (right-click > Open in Terminal).\n3. Type:  pgzrun game.py\n\nThe images/ and sounds/ folders hold the pictures and sounds your game uses.\nYou can draw your own pictures too: save a PNG in images/ and use its name in Actor("name").\n`) });
    return zip(files);
  }

  window.CQAssets = { image, sizes, names: NAMES, SOUND_NAMES, play, exportGame };
})();
