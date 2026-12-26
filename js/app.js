// Code Quest app: profiles, map, levels, rewards, parent view.
(function () {
"use strict";
const VERSION = "1.9.0";
const PYODIDE_URL = (() => { try { return localStorage.getItem("cq.pyodideURL"); } catch (e) { return null; } })() || new URL("vendor/pyodide/", document.baseURI).href;
const STORE_KEY = "codequest.v1";
const WORLDS = window.CQ_WORLDS, LEVELS = window.CQ_LEVELS;
const LEVEL_INDEX = Object.fromEntries(LEVELS.map((l, i) => [l.id, i]));
WORLDS.forEach((w) => LEVELS.filter((l) => l.world === w.n).forEach((l, i) => (l.num = `${w.n}-${i + 1}`)));
const TOTAL_STARS = LEVELS.length * 3;
// Level ids from version 1 (40 numbered levels) -> stable ids used now
const OLD_IDS = { "1-1": "hello", "1-2": "move", "1-3": "blocks1", "1-4": "vars", "1-5": "score-math", "1-6": "bug-score", "1-7": "brain-vars",
  "2-1": "if", "2-2": "else", "2-3": "elif", "2-4": "smart-hero", "2-5": "and", "2-6": "bug-password", "2-7": "brain-choices",
  "3-1": "for", "3-2": "paint-trail", "3-3": "bug-countdown", "3-4": "stairs", "3-5": "while", "3-6": "wall-walk", "3-7": "nested",
  "4-1": "def", "4-2": "params", "4-3": "return", "4-4": "block-builder", "4-5": "bug-area", "4-6": "take-hit",
  "5-1": "lists", "5-2": "loot", "5-3": "rainbow", "5-4": "high-score", "5-5": "brain-lists", "5-6": "dicts", "5-7": "bug-worlds",
};
const OLD_W6 = ["pixels", "paint-screen", "game-loop", "alive", "controls", "jump", "coin-catcher", "dodge", "final-boss"];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// local calendar day (not UTC), so evening play counts for the right day
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = () => dayKey(new Date());
const fmtTime = (s) => { s = Math.round(s || 0); if (s < 60) return s ? "<1 min" : "0 min"; const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr ${m % 60} min`; };

// ------------------------------------------------------------------ ranks, colors, badges
const RANKS = [
  { xp: 0, name: "Rookie" }, { xp: 300, name: "Code Cadet" }, { xp: 900, name: "Script Scout" },
  { xp: 1800, name: "Loop Ranger" }, { xp: 3000, name: "Function Knight" }, { xp: 4500, name: "Data Wizard" },
  { xp: 6000, name: "Code Legend" },
];
const rankOf = (xp) => { let r = 0; RANKS.forEach((k, i) => { if (xp >= k.xp) r = i; }); return r; };
const HERO_COLORS = [
  { id: "orange", hex: "#ff9f1c", rank: 0 }, { id: "green", hex: "#3ddc84", rank: 0 }, { id: "blue", hex: "#3d8bff", rank: 0 },
  { id: "purple", hex: "#a66cff", rank: 0 }, { id: "red", hex: "#ff4d4d", rank: 0 },
  { id: "pink", hex: "#ff7ac6", rank: 1 }, { id: "teal", hex: "#1ec8b8", rank: 2 }, { id: "lime", hex: "#a6f04a", rank: 3 },
  { id: "white", hex: "#f2f4ff", rank: 4 }, { id: "gold", hex: "#ffc83d", rank: 5 }, { id: "rainbow", hex: "rainbow", rank: 6 },
];
const colorHex = (id) => (HERO_COLORS.find((c) => c.id === id) || HERO_COLORS[0]).hex;
const done = (p, id) => !!(p.levels[id] && p.levels[id].done);
const worldDone = (p, n) => LEVELS.filter((l) => l.world === n).every((l) => done(p, l.id));
const typeDone = (p, t) => LEVELS.filter((l) => l.type === t).every((l) => done(p, l.id));
const BADGES = [
  { id: "hello", icon: "👋", name: "Hello, Coder", desc: "Finish your first level", test: (p) => done(p, "hello") },
  ...WORLDS.map((w) => ({ id: "w" + w.n, icon: w.icon, name: w.name + " Cleared", desc: `Finish all of World ${w.n}`, test: (p) => worldDone(p, w.n) })),
  { id: "bugs", icon: "🐛", name: "Bug Squasher", desc: "Finish every Bug Hunt level", test: (p) => typeDone(p, "fix") },
  { id: "brain", icon: "🧠", name: "Mind Reader", desc: "Finish every Brain Scan level", test: (p) => typeDone(p, "predict") },
  { id: "blocks", icon: "🧩", name: "Translator", desc: "Turn every block program into Python", test: (p) => typeDone(p, "translate") },
  { id: "solo", icon: "🦾", name: "Solo Coder", desc: "Finish 5 levels without any hints", test: (p) => Object.values(p.levels).filter((l) => l.done && !l.hints).length >= 5 },
  { id: "perfect", icon: "⭐", name: "Perfectionist", desc: "Get 3 stars on every level in a world", test: (p) => WORLDS.some((w) => LEVELS.filter((l) => l.world === w.n).every((l) => (p.levels[l.id] || {}).stars === 3)) },
  { id: "streak", icon: "🔥", name: "On a Roll", desc: "Code on 3 different days", test: (p) => Object.keys(p.time || {}).length >= 3 },
  { id: "tinker", icon: "🛠️", name: "Tinkerer", desc: "Run your own code in Free Build", test: (p) => !!p.freeRuns },
  { id: "designer", icon: "💡", name: "Game Designer", desc: "Suggest a new level idea", test: (p) => !!p.suggested },
  { id: "bosses", icon: "👾", name: "Boss Hunter", desc: "Beat 3 world bosses", test: (p) => LEVELS.filter((l) => l.boss && done(p, l.id)).length >= 3 },
  { id: "warm", icon: "🧪", name: "Lab Rat", desc: "Try 5 warm-ups", test: (p) => Object.values(p.levels).filter((l) => l.warmed).length >= 5 },
  { id: "arcade", icon: "🕹️", name: "Arcade Player", desc: "Beat a mini-game that runs on your code", test: (p) => Object.values(p.minis || {}).some((m) => m.won) },
  { id: "arcade9", icon: "🏆", name: "Arcade Champion", desc: "Beat all 9 mini-games", test: (p) => WORLDS.every((w) => ((p.minis || {})[w.n] || {}).won) },
  { id: "legend", icon: "👑", name: "Code Legend", desc: "Beat the final boss", test: (p) => done(p, "final-boss") },
];

// ------------------------------------------------------------------ storage
let DB = load();
function load() {
  let raw = null;
  try { raw = localStorage.getItem(STORE_KEY); const d = JSON.parse(raw); if (d && d.profiles) return migrate(d); } catch (e) {}
  // unreadable save: keep a copy so a grown-up can recover it, instead of overwriting it
  if (raw) { try { localStorage.setItem(STORE_KEY + ".broken." + Date.now(), raw); } catch (e) {} }
  return { version: 3, profiles: [], pin: null, rewards: [], suggestions: [], created: Date.now() };
}
function migrate(d) {
  d.rewards = Array.isArray(d.rewards) ? d.rewards : []; d.suggestions = Array.isArray(d.suggestions) ? d.suggestions : [];
  d.profiles = d.profiles.filter((p) => p && p.id).map((p) => Object.assign({ name: "Player", color: "orange", xp: 0, levels: {}, badges: [], time: {},
    seenIntro: Object.keys(p.levels || {}).length > 0 }, p));
  if ((d.version || 1) < 2) {
    d.profiles.forEach((p) => { const nl = {}; for (const [k, v] of Object.entries(p.levels || {})) nl[OLD_IDS[k] || k] = v; p.levels = nl; });
    d.version = 2;
  }
  if (d.version < 3) {
    // World 6 was rebuilt with real Pygame Zero; its old levels no longer exist
    d.profiles.forEach((p) => OLD_W6.forEach((id) => delete p.levels[id]));
    d.version = 3;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
  }
  return d;
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); } catch (e) { console.warn(e); } }
const P = () => DB.profiles.find((p) => p.id === S.profileId);
function newProfile(name, color) {
  return { id: "p" + Date.now().toString(36), name, color, xp: 0, levels: {}, badges: [], time: {}, created: Date.now(), freeCode: "", unlockAll: false };
}
function lv(p, id) { return (p.levels[id] = p.levels[id] || { done: false, stars: 0, attempts: 0, hints: 0, time: 0, code: null }); }
function unlocked(p, id) { const i = LEVEL_INDEX[id]; return p.unlockAll || i === 0 || done(p, LEVELS[i - 1].id) || done(p, id); }
function currentLevel(p) { return LEVELS.find((l) => !done(p, l.id)) || null; }

// ------------------------------------------------------------------ Python runner
class Py {
  constructor() { this.listeners = []; this.pending = new Map(); this.seq = 0; this.start(); }
  on(f) { this.listeners.push(f); }
  emit() { this.listeners.forEach((f) => { try { f(this.status); } catch (e) {} }); }
  async start() {
    this.status = "loading"; this.emit();
    try {
      if (!this.srcs) {
        const get = (u) => fetch(u + "?v=" + VERSION).then((r) => { if (!r.ok) throw new Error(u); return r.text(); });
        const [a, b, c] = await Promise.all([get("py/stage.py"), get("py/runner.py"), get("py/minigames.py")]);
        this.srcs = { a, b, c };
      }
      this.w = new Worker("js/py-worker.js?v=" + VERSION, { type: "module" });
      this.ready = new Promise((res, rej) => { this._res = res; this._rej = rej; });
      this.w.onmessage = (e) => this.onMsg(e.data);
      this.w.onerror = (e) => { this._rej && this._rej(e.message); };
      this.w.postMessage({ type: "init", indexURL: PYODIDE_URL, stageSrc: this.srcs.a, runnerSrc: this.srcs.b, miniSrc: this.srcs.c, images: window.CQAssets ? CQAssets.sizes() : {} });
      await this.ready;
      this.status = "ready";
    } catch (e) {
      console.error(e); this.status = "error";
    }
    this.emit();
  }
  onMsg(m) {
    if (m.type === "ready") return this._res();
    const p = this.pending.get(m.id);
    if (m.type === "fatal" && !p) return this._rej && this._rej(m.error);
    if (!p) return;
    clearTimeout(p.timer); this.pending.delete(m.id);
    if (m.type === "fatal") p.rej({ fatal: m.error }); else p.res(JSON.parse(m.json));
  }
  restart() {
    try { this.w && this.w.terminate(); } catch (e) {}
    for (const p of this.pending.values()) { clearTimeout(p.timer); p.rej({ restarted: true }); }
    this.pending.clear();
    this.start();
  }
  async call(type, o, timeout) {
    if (this.status === "error") throw { fatal: "Python couldn't load. Check the internet connection and refresh." };
    await this.ready;
    return new Promise((res, rej) => {
      const id = ++this.seq;
      const timer = setTimeout(() => { this.pending.delete(id); rej({ timeout: true }); this.restart(); }, timeout);
      this.pending.set(id, { res, rej, timer });
      this.w.postMessage({ type, id, json: JSON.stringify(o) });
    });
  }
  run(o, ms = 8000) { return this.call("run", o, ms); }
  scene(o, ms = 5000) { return this.call("scene", o, ms); }
  mini(o) { return this.call("mini", o, 8000); }
  frame(held, pressed, clicks) { return this.call("frame", { held, pressed, clicks }, 2500); }
}
const py = new Py();

// ------------------------------------------------------------------ app state + router
const S = { screen: "profiles", profileId: null, levelId: null };
const app = $("#app");
function go(screen, extra = {}) {
  stopLevel();
  Object.assign(S, { screen }, extra);
  window.scrollTo(0, 0);
  ({ profiles: renderProfiles, map: renderMap, level: renderLevel, mini: renderMini, parent: renderParent }[screen])();
}
py.on((st) => {
  const el = $("#boot-status");
  if (el) el.innerHTML = bootText(st);
  if ((S.screen === "level" || S.screen === "mini") && L) L.onPyStatus(st);
});
// Offline play: sw.js saves the whole game on this computer. The version in the address makes each release refresh the saved copy.
let offline = "serviceWorker" in navigator ? "saving" : "no";
function offlineText() { return { saving: "📥 Saving the game for offline play…", ready: "📶 Works without wifi on this computer", no: "" }[offline]; }
function setOffline(s) { offline = s; const el = $("#offline-status"); if (el) el.textContent = offlineText(); }
if (offline === "saving") {
  navigator.serviceWorker.register("sw.js?v=" + VERSION).then((reg) => {
    const sw = reg.installing;
    if (sw) sw.addEventListener("statechange", () => { if (sw.state === "redundant" && !reg.active) setOffline("no"); });
  }).catch((e) => { console.warn(e); if (!navigator.serviceWorker.controller) setOffline("no"); });
  navigator.serviceWorker.ready.then(() => setOffline("ready"));
  // ask Chrome-family browsers (which don't show a prompt) not to clear the saved game or progress when the disk fills up
  if (navigator.userAgentData && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
function bootText(st) {
  return st === "ready" ? "🐍 Python is ready!" : st === "error" ? "⚠️ Python couldn't load. Check the internet and refresh the page." : "🐍 Warming up Python…";
}

// ------------------------------------------------------------------ small UI helpers
function heroCanvas(color, size = 16) {
  const c = document.createElement("canvas"); c.width = 16; c.height = 16;
  const ctx = c.getContext("2d");
  StageView.drawHero(ctx, 0, 0, color === "rainbow" ? "#ff7ac6" : color);
  if (color === "rainbow") {
    let h = 0; const tick = () => { if (!c.isConnected) return; h = (h + 4) % 360; ctx.clearRect(0, 0, 16, 16); StageView.drawHero(ctx, 0, 0, `hsl(${h},90%,60%)`); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  return c;
}
function modal(html, opts = {}) {
  const root = $("#modal-root");
  root.innerHTML = `<div class="modal-back"><div class="modal ${opts.wide ? "wide" : ""}">${html}</div></div>`;
  const back = $(".modal-back", root);
  if (opts.dismiss !== false) back.addEventListener("mousedown", (e) => { if (e.target === back) closeModal(); });
  return $(".modal", root);
}
function closeModal() { $("#modal-root").innerHTML = ""; }
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function confetti() {
  const c = $("#confetti"), ctx = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const cols = ["#ffc83d", "#3ddc84", "#3d8bff", "#ff4d4d", "#a66cff", "#ff7ac6"];
  const ps = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, s: 4 + Math.random() * 6, c: cols[Math.random() * cols.length | 0], r: Math.random() * 6 }));
  let f = 0;
  (function step() {
    ctx.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.99; p.r += 0.2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore(); });
    if (++f < 150) requestAnimationFrame(step); else ctx.clearRect(0, 0, c.width, c.height);
  })();
}
async function sha(s) {
  try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("cq:" + s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
  catch (e) { return "plain:" + s; }
}

// ------------------------------------------------------------------ sound effects
const Sound = {
  ctx: null,
  muted: (() => { try { return localStorage.getItem("cq.muted") === "1"; } catch (e) { return false; } })(),
  toggle() { this.muted = !this.muted; try { localStorage.setItem("cq.muted", this.muted ? "1" : "0"); } catch (e) {} return this.muted; },
  tone(freq, dur, type = "square", vol = 0.05, delay = 0) {
    if (this.muted) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur);
    } catch (e) {}
  },
  step() { this.tone(220, 0.05, "triangle", 0.03); },
  coin() { this.tone(988, 0.08, "square", 0.04); this.tone(1319, 0.18, "square", 0.04, 0.07); },
  bonk() { this.tone(110, 0.15, "sawtooth", 0.05); },
  paint() { this.tone(660, 0.05, "sine", 0.04); },
  error() { this.tone(300, 0.12, "square", 0.04); this.tone(200, 0.2, "square", 0.04, 0.1); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, "square", 0.045, i * 0.1)); },
  click() { this.tone(880, 0.03, "triangle", 0.03); },
};
const muteBtn = () => `<button class="btn small" id="mute" title="Sound on/off">${Sound.muted ? "🔇" : "🔊"}</button>`;
function bindMute() { const b = $("#mute"); if (b) b.onclick = () => { b.textContent = Sound.toggle() ? "🔇" : "🔊"; }; }

// ------------------------------------------------------------------ activity timer
let lastInput = Date.now();
["keydown", "mousedown", "mousemove", "touchstart"].forEach((ev) => addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true }));
setInterval(() => {
  const p = P();
  if (!p || document.hidden || Date.now() - lastInput > 60000) return;
  if (!["level", "map", "mini"].includes(S.screen)) return;
  p.time[today()] = (p.time[today()] || 0) + 15;
  if (S.screen === "level" && S.levelId && S.levelId !== "free") lv(p, S.levelId).time += 15;
  p.lastActive = Date.now();
  save();
}, 15000);

// ================================================================== PROFILES
function renderProfiles() {
  S.profileId = null;
  app.innerHTML = `<div class="center-wrap">
    <div class="big-logo">CODE QUEST</div>
    <div class="tagline">Learn real Python, one level at a time.</div>
    <h2 style="font-size:22px;margin-bottom:18px">Who's playing?</h2>
    <div class="profile-grid" id="pgrid"></div>
    <div class="boot-status" id="boot-status">${bootText(py.status)}</div>
    <div class="boot-status" id="offline-status">${offlineText()}</div>
    <div class="parent-link"><button class="btn small ghost" id="to-parent">🔒 Parent view</button></div>
  </div>`;
  const grid = $("#pgrid");
  DB.profiles.forEach((p) => {
    const b = document.createElement("button");
    b.className = "profile-card";
    b.appendChild(heroCanvas(colorHex(p.color)));
    b.insertAdjacentHTML("beforeend", `<div class="pname">${esc(p.name)}</div><div class="prank">${RANKS[rankOf(p.xp)].name}</div>`);
    b.onclick = () => { S.profileId = p.id; go("map"); };
    grid.appendChild(b);
  });
  const add = document.createElement("button");
  add.className = "profile-card add";
  add.innerHTML = `<div class="plus">+</div><div>New player</div>`;
  add.onclick = newPlayerModal;
  grid.appendChild(add);
  $("#to-parent").onclick = () => parentGate();
}
function colorPicker(p, selected, onPick) {
  const rk = p ? rankOf(p.xp) : 0;
  const wrap = document.createElement("div"); wrap.className = "color-pick";
  HERO_COLORS.forEach((c) => {
    const b = document.createElement("button");
    const locked = c.rank > rk;
    b.className = (c.id === selected ? "sel " : "") + (locked ? "lockd" : "");
    b.title = locked ? `Unlocks at ${RANKS[c.rank].name}` : c.id;
    b.appendChild(heroCanvas(c.hex));
    b.onclick = (e) => { e.preventDefault(); if (locked) return toast(`🔒 ${c.id} unlocks when you reach ${RANKS[c.rank].name}`); onPick(c.id); $$("button", wrap).forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); };
    wrap.appendChild(b);
  });
  return wrap;
}
function newPlayerModal() {
  let color = "orange";
  const m = modal(`<h2>New Player</h2>
    <label class="field">Name<input id="np-name" maxlength="20" placeholder="Your name" autocomplete="off"></label>
    <div class="field">Pick your hero's color<div id="np-colors"></div></div>
    <div class="note" style="text-align:left">More colors unlock as you level up!</div>
    <div class="modal-actions"><button class="btn" id="np-cancel">Cancel</button><button class="btn primary" id="np-go">Let's go! ▶</button></div>`);
  $("#np-colors", m).appendChild(colorPicker(null, color, (c) => (color = c)));
  $("#np-name", m).focus();
  $("#np-cancel", m).onclick = closeModal;
  const create = () => {
    const name = $("#np-name", m).value.trim();
    if (!name) return $("#np-name", m).focus();
    const p = newProfile(name, color);
    DB.profiles.push(p); save(); closeModal();
    S.profileId = p.id; go("map");
  };
  $("#np-go", m).onclick = create;
  $("#np-name", m).onkeydown = (e) => { if (e.key === "Enter") create(); };
}

// ================================================================== MAP
const TYPE_ICON = { code: "⌨️", fix: "🐛", predict: "🧠", translate: "🧩" };
function starsStr(n) { return "★".repeat(n) + "☆".repeat(3 - n); }
function renderMap() {
  const p = P(); if (!p) return go("profiles");
  const rk = rankOf(p.xp), next = RANKS[rk + 1];
  const pct = next ? ((p.xp - RANKS[rk].xp) / (next.xp - RANKS[rk].xp)) * 100 : 100;
  const doneCount = LEVELS.filter((l) => done(p, l.id)).length;
  const starCount = Object.values(p.levels).reduce((a, l) => a + (l.stars || 0), 0);
  const cur = currentLevel(p);
  const rewards = pendingRewards(p).slice(0, 2);
  app.innerHTML = `
  <div class="topbar"><span class="logo">CODE QUEST</span><span class="spacer"></span>
    ${muteBtn()}
    <button class="btn small" id="m-ref">📖 Commands</button>
    <button class="btn small" id="m-switch">👥 Switch player</button></div>
  <div class="map-wrap">
    <div class="player-strip">
      <span id="m-hero"></span>
      <div style="flex:1;min-width:220px">
        <div style="font-size:24px;font-weight:900">${esc(p.name)} <span style="font-size:14px;color:var(--accent)">${RANKS[rk].name}</span></div>
        <div class="xpbar" style="margin-top:6px"><div style="width:${pct}%"></div></div>
        <div class="note" style="margin-top:4px">${next ? `${p.xp} XP · ${next.xp - p.xp} XP to <b>${next.name}</b>` : `${p.xp} XP · MAX RANK!`}</div>
      </div>
      <div class="stat"><b>${doneCount}/${LEVELS.length}</b><span>levels</span></div>
      <div class="stat"><b>${starCount}</b><span>stars</span></div>
      <div class="stat"><b>${p.badges.length}</b><span>badges</span></div>
      ${cur ? `<button class="btn go" id="m-continue">▶ ${done(p, "hello") ? "CONTINUE" : "START"}</button>` : ""}
    </div>
    ${rewardsFor(p).filter((r) => (r.earned || {})[p.id] && !(r.given || {})[p.id]).map((r) => `<div class="reward-banner">🎉 You earned: <span style="color:var(--accent)">${esc(r.text)}</span>! Go tell a grown-up.</div>`).join("")}
    ${rewards.map((r) => `<div class="reward-banner">🎁 Next reward: <span style="color:var(--accent)">${esc(r.text)}</span> when you ${esc(rewardGoalText(r))} ${rewardProgress(p, r)}</div>`).join("")}
    <div class="map-actions">
      <button class="btn small" id="m-badges">🏅 Badges</button>
      <button class="btn small" id="m-notes">📓 Notebook</button>
      <button class="btn small" id="m-color">🎨 Hero color</button>
      <button class="btn small" id="m-free" ${done(p, "move") || p.unlockAll ? "" : "disabled title='Unlocks after Make a Move'"}>🛠️ Free Build</button>
      <button class="btn small" id="m-suggest">💡 Suggest a level</button>
    </div>
    <div id="worlds"></div>
  </div>`;
  $("#m-hero").appendChild(heroCanvas(colorHex(p.color)));
  const worlds = $("#worlds");
  WORLDS.forEach((w) => {
    const levels = LEVELS.filter((l) => l.world === w.n);
    const open = unlocked(p, levels[0].id);
    const wdone = levels.filter((l) => done(p, l.id)).length;
    const sec = document.createElement("section");
    sec.className = "world" + (open ? "" : " locked");
    sec.style.borderColor = open ? w.color + "88" : "";
    sec.innerHTML = `<div class="world-head"><span class="wicon">${w.icon}</span><div><h2 style="color:${w.color}">WORLD ${w.n}: ${w.name.toUpperCase()}</h2><div class="wsub">${w.skill} · ${wdone}/${levels.length} done ${open ? "" : "· 🔒 locked"}</div></div></div><div class="nodes"></div>`;
    const nodes = $(".nodes", sec);
    levels.forEach((l) => {
      const st = p.levels[l.id] || {};
      const b = document.createElement("button");
      const isBoss = !!l.boss;
      b.className = "node" + (st.done ? " done" : "") + (cur && cur.id === l.id ? " current" : "") + (isBoss ? " boss" : "");
      b.disabled = !unlocked(p, l.id);
      b.title = l.title;
      b.innerHTML = `<span class="num">${l.num}</span><span class="ntype">${b.disabled ? "🔒" : isBoss ? (l.id === "final-boss" ? "👑" : "👾") : TYPE_ICON[l.type]}</span><span class="nstars" style="color:var(--accent)">${st.done ? starsStr(st.stars) : ""}</span>`;
      b.onclick = () => go("level", { levelId: l.id });
      const wrap = document.createElement("div"); wrap.className = "node-wrap";
      wrap.appendChild(b);
      wrap.insertAdjacentHTML("beforeend", `<div class="nlabel">${b.disabled ? (isBoss ? "BOSS" : "") : isBoss ? (l.id === "final-boss" ? "FINAL BOSS" : "BOSS") : esc(l.title)}</div>`);
      nodes.appendChild(wrap);
    });
    const mg = miniOf(w.n);
    if (mg) {
      const ok = miniOpen(p, w.n), rec = (p.minis || {})[w.n] || {}, wrap = document.createElement("div"); wrap.className = "node-wrap";
      wrap.innerHTML = `<button class="node mini${rec.won ? " done" : ""}" ${ok ? "" : "disabled"} title="${ok ? esc(mg.name) : "Beat this world's boss to unlock its mini-game"}"><span class="num">PLAY</span><span class="ntype">${ok ? mg.icon : "🔒"}</span><span class="nstars" style="color:var(--accent)">${rec.won ? "🏆" : ""}</span></button><div class="nlabel">${ok ? esc(mg.name) : "MINI-GAME"}</div>`;
      $("button", wrap).onclick = () => go("mini", { miniN: w.n });
      nodes.appendChild(wrap);
    }
    worlds.appendChild(sec);
  });
  $("#m-switch").onclick = () => go("profiles");
  $("#m-ref").onclick = refModal;
  $("#m-badges").onclick = badgesModal;
  $("#m-notes").onclick = () => notebookModal();
  $("#m-suggest").onclick = suggestModal;
  $("#m-free").onclick = () => go("level", { levelId: "free" });
  $("#m-color").onclick = () => {
    const m = modal(`<h2>Hero Color</h2><div id="cp"></div><div class="note">Reach new ranks to unlock more colors (and a secret one at Code Legend 🌈).</div><div class="modal-actions"><button class="btn primary" id="cp-ok">Done</button></div>`);
    $("#cp", m).appendChild(colorPicker(p, p.color, (c) => { p.color = c; save(); }));
    $("#cp-ok", m).onclick = () => { closeModal(); renderMap(); };
  };
  if (cur) $("#m-continue").onclick = () => go("level", { levelId: cur.id });
  bindMute();
  if (!p.seenIntro) introModal(p);
}
function introModal(p) {
  const slides = [
    { t: `Hi ${esc(p.name)}! I'm Pixel.`, b: `You already know how to code with blocks. Now you'll learn to <b>type real Python</b>, the same language real programmers use. By the end, you'll build a whole game from scratch!` },
    { t: "How every level works", b: `<div style="text-align:left;line-height:1.9">1️⃣ New idea? A 🧪 <b>Try it first</b> warm-up lets you play with it, and you'll see the MakeCode block next to the Python.<br>2️⃣ Type your code in the editor. (The 🧰 <b>Toolbox</b> under it adds commands with one click.)<br>3️⃣ Press <b>▶ RUN</b>, or Ctrl + Enter, and watch what your code does in a real game scene.<br>4️⃣ Pass the check, earn ⭐ stars and XP!</div>` },
    { t: "Errors are normal!", b: `Every coder gets errors, all day long. When you see a <span style="color:#ff9aa6;font-weight:900">red message</span>, read it. It tells you the line and what to fix.<br><br>Stuck? Use a 💡 <b>hint</b>. Solve a level with no hints for ⭐⭐⭐.` },
  ];
  let i = 0;
  const show = () => {
    const m = modal(`<div id="intro-hero" style="margin-bottom:8px"></div><h2>${slides[i].t}</h2><div style="font-size:17px;line-height:1.55">${slides[i].b}</div>
      <div class="note" style="margin-top:14px">${i + 1} / ${slides.length}</div>
      <div class="modal-actions">${i > 0 ? `<button class="btn" id="in-back">◀ Back</button>` : ""}<button class="btn primary" id="in-next">${i < slides.length - 1 ? "Next ▶" : "Let's code! 🚀"}</button></div>`, { dismiss: false });
    const c = heroCanvas(colorHex(p.color)); c.style.cssText = "width:96px;height:96px;image-rendering:pixelated"; $("#intro-hero", m).appendChild(c);
    if ($("#in-back", m)) $("#in-back", m).onclick = () => { i--; show(); };
    $("#in-next", m).onclick = () => { Sound.click(); if (i < slides.length - 1) { i++; show(); } else { p.seenIntro = true; save(); closeModal(); } };
  };
  show();
}
function badgesModal() {
  const p = P();
  modal(`<h2>🏅 Badges (${p.badges.length}/${BADGES.length})</h2><div class="badge-grid">${BADGES.map((b) =>
    `<div class="badge ${p.badges.includes(b.id) ? "" : "off"}"><div class="bicon">${b.icon}</div><div class="bname">${b.name}</div><div class="bdesc">${b.desc}</div></div>`).join("")}</div>
    <div class="modal-actions"><button class="btn primary" onclick="document.getElementById('modal-root').innerHTML=''">Close</button></div>`, { wide: true });
}
function suggestModal() {
  const p = P();
  const m = modal(`<h2>💡 Suggest a Level</h2>
    <p class="note" style="text-align:left">Got an idea for a level or a challenge? Describe it! A grown-up will see it.</p>
    <label class="field">Your idea<textarea id="sg" rows="5" maxlength="1000" placeholder="A level where Pixel has to..."></textarea></label>
    <div class="modal-actions"><button class="btn" id="sg-x">Cancel</button><button class="btn primary" id="sg-go">Send idea</button></div>`);
  $("#sg", m).focus();
  $("#sg-x", m).onclick = closeModal;
  $("#sg-go", m).onclick = () => {
    const t = $("#sg", m).value.trim(); if (!t) return;
    DB.suggestions.push({ profileId: p.id, name: p.name, text: t, date: Date.now() });
    p.suggested = true; save(); closeModal();
    const nb = awardBadges(p); save();
    toast(nb.length ? `💡 Idea sent! New badge: ${nb[0].name}` : "💡 Idea sent! Thanks, game designer.");
  };
}
function refModal() {
  const row = (a, b) => `<tr><td><code>${a}</code></td><td>${b}</td></tr>`;
  modal(`<h2>📖 Command Book</h2><div class="ref">
  <h4>= or == ?</h4><table>
  ${row("coins = 5", "ONE equals sign STORES a value. Read it as \"coins becomes 5\". Like MakeCode's <b>set coins to 5</b>.")}
  ${row("if coins == 5:", "TWO equals signs ASK a question: \"is coins equal to 5?\" The answer is True or False. Like MakeCode's <b>0 = 0</b> compare block.")}
  </table>
  <h4>Comparing numbers</h4><table>
  ${row("speed > 100", "more than 100 (101, 150, 999...)")}
  ${row("speed < 100", "less than 100")}
  ${row("speed >= 100", "100 or more")}
  ${row("speed <= 100", "100 or less")}
  ${row("speed == 100", "EXACTLY 100, only that one number")}
  ${row("speed != 100", "anything except 100")}
  </table>
  <h4>Long lines</h4><table>
  ${row("draw(a, b,<br>&nbsp;&nbsp;&nbsp;&nbsp; c, d)", "Inside ( ) or [ ], you can press Enter after a comma and keep going on the next line. Line it up under the first thing in the brackets. Real Python code keeps lines under about 80 letters.")}
  </table>
  <h4>Pixel's commands (grid levels)</h4><table>
  ${row("move_right(3)", "Walk right 3 squares. Also move_left, move_up, move_down.")}
  ${row('say("Hi!")', "Speech bubble")}
  ${row('paint("red")', "Paint the square Pixel is on")}
  ${row('path_clear("right")', "True if Pixel can step that way")}
  ${row("at_goal()", "True if Pixel is on the flag")}
  ${row("coins_collected()", "How many coins Pixel has")}
  ${row('hero_color("blue") / background("navy")', "Change colors")}
  </table>
  <h4>Pygame Zero game commands (World 6 on, and Free Build)</h4>
  <p class="note">This is real Pygame Zero. These work on any computer with <code>pgzrun game.py</code>.</p><table>
  ${row("WIDTH = 640 / HEIGHT = 480", "Window size (put at the top)")}
  ${row("def draw():", "Paint the screen. Called every frame")}
  ${row("def update():", "Change things. Called 60 times a second, before draw()")}
  ${row("def on_key_down(key):", "Runs once when a key is pressed. if key == keys.SPACE:")}
  ${row("def on_mouse_down(pos):", "Runs when you click. pos is (x, y)")}
  ${row('hero = Actor("hero", (320, 240))', "A sprite. The position is its center")}
  ${row("hero.draw()", "Draw it (inside draw())")}
  ${row("hero.x / hero.y / hero.pos", "Where it is (center)")}
  ${row("hero.left / .right / .top / .bottom", "Its edges")}
  ${row('hero.image = "hero_walk"', "Change its picture")}
  ${row("hero.colliderect(coin)", "True if two actors (or Rects) overlap")}
  ${row("hero.distance_to(bat)", "How far away something is")}
  ${row("keyboard.left / .space / .a", "True while that key is held")}
  ${row('screen.fill("skyblue") / screen.clear()', "Fill the whole screen")}
  ${row('screen.draw.text("Hi", (10, 10), fontsize=40, color="gold")', "Text. Or center=(320, 240)")}
  ${row('screen.draw.filled_rect(Rect(x, y, w, h), "green")', "Filled rectangle")}
  ${row('screen.draw.filled_circle((x, y), r, "gold")', "Filled circle. Also circle() for an outline")}
  ${row('screen.draw.line((x1, y1), (x2, y2), "white")', "A line")}
  ${row("sounds.coin.play()", "Play a sound")}
  ${row("clock.schedule_interval(spawn, 1.0)", "Call spawn() every second")}
  ${row("global score", "Let a function change a variable made outside it")}
  </table>
  <h4>Pictures</h4><p class="note">${(window.CQAssets ? CQAssets.names : []).join(", ")}</p>
  <h4>Sounds</h4><p class="note">${(window.CQAssets ? CQAssets.SOUND_NAMES : []).map((n) => "sounds." + n).join(", ")}</p>
  <h4>Grid colors (Worlds 1–5)</h4><p class="note">red, orange, yellow, green, blue, purple, pink, white, black, gray, brown, navy, sky, gold, teal, lime, darkgreen, darkblue, maroon</p>
  <h4>Game colors (World 6 on)</h4><p class="note">Any normal color name: red, orange, gold, yellow, green, forestgreen, limegreen, skyblue, dodgerblue, navy, midnightblue, purple, violet, pink, hotpink, white, black, gray, lightgray, brown, saddlebrown, tan, turquoise, salmon, tomato... or numbers like (255, 120, 0).</p>
  <h4>Python cheat sheet</h4><table>
  ${row('print("hi")', "Show a message")}
  ${row("x = 5", "Store a value in a variable")}
  ${row("if x > 3:  /  elif:  /  else:", "Decisions. == means equal, != means not equal")}
  ${row("for i in range(5):", "Repeat 5 times")}
  ${row("while x > 0:", "Repeat while something is true")}
  ${row("def name(a, b):  /  return a", "Make your own function")}
  ${row('items = ["a", "b"]  /  items.append("c")', "Lists")}
  ${row("import random  /  random.randint(1, 6)", "Random numbers")}
  </table></div>
  <div class="modal-actions"><button class="btn primary" onclick="document.getElementById('modal-root').innerHTML=''">Close</button></div>`, { wide: true });
}

// ================================================================== REWARDS
function rewardGoalText(r) {
  if (r.kind === "world") return `finish World ${r.value} (${WORLDS[r.value - 1].name})`;
  if (r.kind === "count") return `finish ${r.value} levels`;
  if (r.kind === "stars") return `collect ${r.value} stars`;
  return "beat the final boss";
}
function rewardMet(p, r) {
  if (r.kind === "world") return worldDone(p, +r.value);
  if (r.kind === "count") return LEVELS.filter((l) => done(p, l.id)).length >= +r.value;
  if (r.kind === "stars") return Object.values(p.levels).reduce((a, l) => a + (l.stars || 0), 0) >= +r.value;
  return done(p, "final-boss");
}
function rewardProgress(p, r) {
  if (r.kind === "world") { const ls = LEVELS.filter((l) => l.world === +r.value); return `(${ls.filter((l) => done(p, l.id)).length}/${ls.length})`; }
  if (r.kind === "count") return `(${LEVELS.filter((l) => done(p, l.id)).length}/${r.value})`;
  if (r.kind === "stars") return `(${Object.values(p.levels).reduce((a, l) => a + (l.stars || 0), 0)}/${r.value})`;
  return "";
}
const rewardsFor = (p) => DB.rewards.filter((r) => r.who === "all" || r.who === p.id);
const pendingRewards = (p) => rewardsFor(p).filter((r) => !(r.earned || {})[p.id]);
function checkRewards(p) {
  const got = [];
  for (const r of pendingRewards(p)) if (rewardMet(p, r)) { r.earned = r.earned || {}; r.earned[p.id] = Date.now(); got.push(r); }
  return got;
}
function awardBadges(p) {
  const nb = BADGES.filter((b) => !p.badges.includes(b.id) && b.test(p));
  nb.forEach((b) => p.badges.push(b.id));
  return nb;
}

// ================================================================== LEVEL SCREEN
function tbOpen(lvl) {
  try { const v = localStorage.getItem("cq.toolbox"); if (v) return v === "open"; } catch (e) {}
  return lvl.free ? false : lvl.world <= 6;
}
function toolsFor(lvl) {
  const w = lvl.free ? 6 : lvl.world;
  const mode = lvl.mode, t = [];
  const usesPaint = /paint\(/.test(lvl.learn + JSON.stringify((window.CQ_LESSONS || {})[lvl.id] || "") + lvl.starter + (lvl.task || "")) || lvl.free;
  if (mode === "console") t.push('print("")');
  if (mode === "grid" || mode === "auto") {
    t.push("move_right(1)", "move_left(1)", "move_up(1)", "move_down(1)", 'say("Hi!")');
    if (usesPaint) t.push('paint("red")');
    if (w >= 2) t.push('path_clear("right")');
  }
  if (w >= 2) t.push("if :", "else:");
  if (w >= 2 && (lvl.free || w > 2 || LEVEL_INDEX[lvl.id] >= LEVEL_INDEX["elif"])) t.push("elif :");
  if (w >= 3) t.push("for i in range(3):", "while :");
  if (w >= 4) t.push("def name():", "return ");
  if (w >= 5) t.push("[]", ".append()", "len()");
  if (mode === "game" || mode === "auto") {
    t.push("def draw():", "def update():", 'screen.fill("skyblue")', 'screen.draw.text("Score", (10, 10))', 'Actor("hero", (320, 240))', "hero.draw()", "keyboard.left", "hero.colliderect(coin)", 'screen.draw.filled_rect(Rect(0, 440, 640, 40), "forestgreen")', 'screen.draw.filled_circle((320, 240), 20, "gold")', "sounds.coin.play()", "global score");
    if (w >= 6 && (lvl.free || LEVEL_INDEX[lvl.id] >= LEVEL_INDEX["pz-keydown"])) t.push("def on_key_down(key):", "key == keys.SPACE");
    if (w >= 7 && (lvl.free || lvl.world >= 7)) t.push("class Name:", "def __init__(self):", "self.");
    if (lvl.free || lvl.world >= 9) t.push("import math", "math.cos()", "math.sin()");
  }
  if (mode === "console" && w >= 4) t.push("str()");
  return t;
}
let L = null; // the open level controller
function stopLevel() { if (L) { L.destroy(); L = null; } closeModal(); }

function makeEditor(host, value, opts = {}) {
  if (window.CodeMirror) {
    const cm = CodeMirror(host, {
      value, mode: "python", lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false,
      matchBrackets: true, autoCloseBrackets: true, readOnly: !!opts.readOnly, viewportMargin: Infinity,
      lineWrapping: true,
      extraKeys: {
        Tab: (c) => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"),
        "Shift-Tab": (c) => c.indentSelection("subtract"),
        "Ctrl-Enter": () => opts.onRun && opts.onRun(), "Cmd-Enter": () => opts.onRun && opts.onRun(),
      },
    });
    // Long lines wrap instead of scrolling sideways. The wrapped part is pushed in further than
    // the line's own indent, so it never looks like it belongs to a different block.
    const cw = () => cm.defaultCharWidth();
    cm.on("renderLine", (c, line, elt) => {
      const lead = (line.text.match(/^\s*/) || [""])[0].length;
      const hang = 4;
      elt.style.textIndent = `-${(lead + hang) * cw()}px`;
      elt.style.paddingLeft = `${(lead + hang) * cw() + 4}px`;
    });
    let marked = null;
    cm.refresh();
    cm.on("change", () => { if (marked !== null) { cm.removeLineClass(marked, "background", "cm-error-line"); marked = null; } opts.onChange && opts.onChange(); });
    let touched = false;
    cm.on("focus", () => { touched = true; });
    cm.on("beforeChange", (c, ch) => {
      if (ch.text && ch.update && ch.text.some((l) => /[“”‘’]/.test(l))) ch.update(ch.from, ch.to, ch.text.map((l) => l.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")));
    });
    return {
      insert: (txt) => {
        if (!touched) { const last = cm.lastLine(); cm.setCursor({ line: last, ch: cm.getLine(last).length }); }
        const cur = cm.getCursor(), line = cm.getLine(cur.line), before = line.slice(0, cur.ch);
        const inline = /(\bif |\bwhile |\belif |\(|, |= |\+ |\band |\bor |\bnot |\[)$/.test(before);
        if (!inline && line.trim() !== "") {
          cm.setCursor({ line: cur.line, ch: line.length });
          cm.execCommand("newlineAndIndent");
        }
        cm.replaceSelection(txt);
        const c = cm.getCursor();
        if (/^(if|elif|while) :$/.test(txt)) cm.setCursor({ line: c.line, ch: c.ch - 1 });
        else if (/""\)$/.test(txt)) cm.setCursor({ line: c.line, ch: c.ch - 2 });
        else if (/\(\)$/.test(txt)) cm.setCursor({ line: c.line, ch: c.ch - 1 });
        else if (txt.endsWith(":")) cm.execCommand("newlineAndIndent");
        touched = true;
        cm.focus();
      },
      get: () => cm.getValue(), set: (v) => cm.setValue(v), focus: () => cm.focus(), refresh: () => cm.refresh(),
      fit: () => {
        // fill the space left on screen, leaving room for the toolbox and the feedback line
        const top = cm.getWrapperElement().getBoundingClientRect().top + window.scrollY;
        if (opts.readOnly) { cm.setSize(null, Math.min(420, cm.lineCount() * 21 + 24)); return; }  // predict: just fit the code
        cm.setSize(null, Math.max(240, window.innerHeight - top - 130));
      },
      mark: (n) => { if (marked !== null) cm.removeLineClass(marked, "background", "cm-error-line"); marked = null; if (n < 1 || n > cm.lineCount()) return; marked = n - 1; cm.addLineClass(marked, "background", "cm-error-line"); },
    };
  }
  const ta = document.createElement("textarea"); ta.className = "plain-editor"; ta.value = value; ta.spellcheck = false; ta.readOnly = !!opts.readOnly;
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); opts.onRun && opts.onRun(); }
  });
  ta.addEventListener("input", () => opts.onChange && opts.onChange());
  host.appendChild(ta);
  return { get: () => ta.value, set: (v) => (ta.value = v), focus: () => ta.focus(), refresh() {}, mark() {},
    insert: (txt) => { const s = ta.selectionStart; ta.setRangeText(txt, s, ta.selectionEnd, "end"); ta.focus(); } };
}

function freeLevel(p) {
  return { id: "free", world: 0, title: "Free Build", type: "code", mode: "auto", free: true,
    story: "Your sandbox. No goals, no checker. Build anything!",
    learn: `<p>If your code has <code>def draw():</code> or <code>def update():</code>, it runs as a real <b>Pygame Zero game</b> (and you can download it!). Otherwise Pixel acts out your commands on the grid.</p><p>Open the 📖 Commands book for every command you can use.</p>`,
    task: "Make something awesome. Your code saves automatically.",
    setup: "_level(hero=(1,6))",
    starter: p.freeCode || `# Free Build: try anything!\nfor i in range(6):\n    paint("purple")\n    move_right(1)\nsay("I made this!")\n`,
    hints: [] };
}

// Lessons: «code» and **bold** markup, everything else is escaped.
function lmd(t) {
  return esc(t).replace(/«(.+?)»/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}
// Code that wraps on a narrow panel: the wrapped part is pushed in further than its line.
function hangCode(code) {
  return code.split("\n").map((ln) => {
    const n = ln.length - ln.trimStart().length;
    return `<span style="display:block;padding-left:${n + 4}ch;text-indent:-4ch">${esc(ln.trimStart()) || "&nbsp;"}</span>`;
  }).join("");
}
// What the level is for: shown before coding, on the win screen and in the Notebook.
const purposeOf = (lvl) => (window.CQ_PURPOSE || {})[lvl.id];
function purposeHtml(lvl) {
  const u = purposeOf(lvl); if (!u) return "";
  return `<div class="purpose"><div class="pu-b">🎮 <b>${lvl.type === "predict" ? "You're practicing:" : "You're building:"}</b> ${esc(u.b)}.</div><div class="pu-r">🌍 <b>Outside games:</b> ${esc(u.r)}</div></div>`;
}
function builtHtml(lvl) {
  const u = purposeOf(lvl); if (!u) return "";
  return `<div class="built"><div class="pu-b">🎮 <b>${lvl.type === "predict" ? "You just practiced:" : "You just built:"}</b> ${esc(u.b)}.</div><div class="pu-r">🌍 <b>Outside games:</b> ${esc(u.r)}</div></div>`;
}
function learnedLine(lvl) {
  const L = (window.CQ_LESSONS || {})[lvl.id];
  if (!L || lvl.type === "predict") return "";
  const first = L.idea[0].split(/(?<=[.!])\s/)[0];
  return `<div class="learned">🧠 <b>The Python you used:</b> ${lmd(first)}<div class="note">It's saved in your 📓 Notebook.</div></div>`;
}
function notebookModal(focusId) {
  const p = P(); if (!p) return;
  const L = window.CQ_LESSONS || {};
  const got = LEVELS.filter((l) => L[l.id] && l.type !== "predict" && (done(p, l.id) || l.id === focusId));
  const byWorld = WORLDS.map((w) => ({ w, ls: got.filter((l) => l.world === w.n) })).filter((x) => x.ls.length);
  const body = byWorld.length ? byWorld.map(({ w, ls }) => `<h3 style="color:${w.color}">${w.icon || ""} World ${w.n}: ${esc(w.name)}</h3>` + ls.map((l) => {
    const x = L[l.id];
    return `<details class="nb-item"${l.id === focusId ? " open" : ""}><summary><b>${l.num} ${esc(l.title)}</b>: ${lmd(x.idea[0].split(/(?<=[.!])\s/)[0])}</summary>
      ${purposeOf(l) ? `<p class="nb-use">🎮 <b>Used for:</b> ${esc(purposeOf(l).b)}.</p>` : ""}${x.idea.map((t) => `<p>${lmd(t)}</p>`).join("")}${x.extra || ""}${x.ex ? `<pre class="hang">${hangCode(x.ex)}</pre>` : ""}${x.watch ? `<ul>${x.watch.map((t) => `<li>⚠️ ${lmd(t)}</li>`).join("")}</ul>` : ""}</details>`;
  }).join("")).join("") : `<p>Your notebook fills up as you beat levels. Every lesson you finish gets saved here, so you can look things up later.</p>`;
  modal(`<h2>📓 My Notebook</h2><p class="note">Everything you've learned so far. Click a lesson to open it.</p><div class="notebook lesson">${body}</div><div class="modal-actions"><button class="btn primary" id="nb-close">Close</button></div>`);
  $("#nb-close").onclick = closeModal;
}
function lessonHtml(lvl, bridge = "") {
  const L = (window.CQ_LESSONS || {})[lvl.id];
  if (!L) return `<div class="learn">${lvl.learn}</div>${bridge}`;
  const stepsTitle = lvl.type === "predict" ? "🔍 How to work it out" : lvl.boss ? "🗺️ Plan of attack" : "🔍 How Python reads it";
  return `<div class="learn lesson">
    <div class="l-idea">${L.idea.map((p) => `<p>${lmd(p)}</p>`).join("")}</div>${bridge}
    ${L.extra ? `<div class="l-extra">${L.extra}</div>` : ""}
    ${L.ex ? `<div class="l-box"><div class="l-lbl">👀 Example</div><pre class="hang">${hangCode(L.ex)}</pre></div>` : ""}
    ${L.steps ? `<div class="l-box"><div class="l-lbl">${stepsTitle}</div><ol>${L.steps.map((x) => `<li>${lmd(x)}</li>`).join("")}</ol></div>` : ""}
    ${L.watch ? `<div class="l-box l-warn"><div class="l-lbl">⚠️ Watch out</div><ul>${L.watch.map((x) => `<li>${lmd(x)}</li>`).join("")}</ul></div>` : ""}
  </div>`;
}

function renderLevel() {
  const p = P(); if (!p) return go("profiles");
  const lvl = S.levelId === "free" ? freeLevel(p) : LEVELS[LEVEL_INDEX[S.levelId]];
  if (!lvl || (!lvl.free && !unlocked(p, lvl.id))) return go("map");
  const w = WORLDS[lvl.world - 1];
  const st = lvl.free ? null : lv(p, lvl.id);
  const isPredict = lvl.type === "predict";
  const scened = lvl.mode === "console" && !isPredict && !!window.CQScenes && !!CQScenes.get(lvl.id);
  const typeName = { code: "⌨️ Code", fix: "🐛 Bug Hunt", predict: "🧠 Brain Scan", translate: "🧩 Blocks → Python" }[lvl.type];
  const blocksHtml = (bs) => bs.map((b) => `<div class="blk ${b.c}">${esc(b.t)}${b.kids ? `<div class="inner">${blocksHtml(b.kids)}</div>` : ""}</div>`).join("");
  const inject = lvl.inject ? Object.entries(lvl.inject).map(([k, v]) => `<code>${esc(k)} = ${esc(JSON.stringify(v).replace(/^true$/, "True").replace(/^false$/, "False"))}</code>`).join(" ") : "";

  app.innerHTML = `
  <div class="topbar">
    <button class="btn small" id="lv-back">◀ Map</button>
    <div><div style="font-weight:900;font-size:19px">${lvl.free ? "🛠️ " : `<span style="color:${w.color}">${lvl.num}</span> · `}${esc(lvl.title)} ${lvl.free ? "" : `<span class="typetag">${lvl.boss ? "👾 Boss" : typeName}</span>`}</div>
    ${lvl.free ? "" : `<div class="note">World ${w.n}: ${w.name}</div>`}</div>
    <span class="spacer"></span>
    ${muteBtn()}
    ${lvl.free ? "" : `<button class="btn small" id="lv-notes" title="Every lesson you've finished">📓 Notebook</button>`}
    <button class="btn small" id="lv-ref">📖 Commands</button>
    ${lvl.hints.length ? `<button class="btn small" id="lv-hint">💡 Hint (<span id="hint-left">3</span> left)</button>` : ""}
  </div>
  <div class="level">
    <aside class="side">
      <h3>MISSION</h3><div class="story">${lvl.story}</div>${purposeHtml(lvl)}
      <h3>LEARN</h3>${lessonHtml(lvl, lvl.bridge ? `<div class="bridge"><div class="bcol"><div class="blabel">🧩 You know this block from MakeCode:</div><div class="blocks">${blocksHtml(lvl.bridge.blocks)}</div></div><div class="barrow">⬇ same thing in Python ⬇</div><div class="bcol"><pre>${esc(lvl.bridge.py)}</pre></div></div>` : "")}
    </aside>
    <section class="main">
      <div class="taskbar">
      ${lvl.warmup ? `<div id="warmup-box" class="hidden"><h3>🧪 TRY IT FIRST</h3><div class="warmup">${lvl.warmup.text}<div class="note" style="margin-top:8px">No checker here. Just play! <a href="#" id="wu-skip">Skip ▶</a></div></div></div>` : ""}
      <div id="task-box"><h3>YOUR TASK ${lvl.warmup ? `<a href="#" id="wu-again" class="note" style="font-family:var(--body);font-size:12px;margin-left:6px">🧪 warm-up</a>` : ""}</h3><div class="task">${lvl.task}${lvl.blocks ? `<div class="blocks">${blocksHtml(lvl.blocks)}</div>` : ""}
        ${inject ? `<div class="inject">🎮 The game sets: ${inject} (I'll test other values too!)</div>` : ""}</div></div>
      <div id="hints"></div>
      </div>
      <div class="workbench">
        <div class="editor-card">
          <div class="editor-tools">
            ${isPredict ? `<span class="note">Read the code. What will it print?</span>` : `<button class="btn go" id="lv-run">▶ RUN</button>`}
            <button class="btn small hidden" id="lv-stop">■ Stop</button>
            <span class="spacer"></span>
            ${lvl.mode === "game" || lvl.free ? `<button class="btn small" id="lv-dl" title="Download this game to play on your computer">💾 Download game</button>` : ""}
            ${isPredict ? "" : `<button class="btn small" id="lv-reset" title="Start over with the original code">↺ Reset code</button>`}
          </div>
          <div id="editor"></div>
          ${isPredict ? "" : `<div class="toolbox ${tbOpen(lvl) ? "" : "closed"}"><button class="tb-label" id="tb-toggle">🧰 Toolbox <span class="note">${tbOpen(lvl) ? "click to add ▾" : "show ▸"}</span></button>${(() => { const prev = !lvl.free && LEVEL_INDEX[lvl.id] > 0 ? LEVELS.slice(0, LEVEL_INDEX[lvl.id]).flatMap(toolsFor) : null; return toolsFor(lvl).map((t) => `<button class="chip${prev && !prev.includes(t) ? " new" : ""}" data-t="${esc(t)}"${prev && !prev.includes(t) ? ' title="New in this level!"' : ""}>${esc(t)}</button>`).join(""); })()}</div>`}
          ${isPredict ? `<div class="choices" id="choices">${lvl.choices.map((c, i) => `<button class="choice" data-i="${i}">${esc(c)}</button>`).join("")}</div>` : ""}
        </div>
        <div class="stage-card">
          <div class="editor-tools">
            <b style="font-size:14px">${scened ? "🎮 What your code does in the game" : lvl.mode === "console" ? "📟 Output" : "🖥️ Screen"}</b><span class="spacer"></span>
            <div class="speed ${lvl.mode === "grid" || lvl.mode === "auto" || scened ? "" : "hidden"}" id="speed">Speed
              <button class="btn small" data-s="1">1×</button><button class="btn small" data-s="2">2×</button><button class="btn small" data-s="5">5×</button></div>
          </div>
          <div class="stage-wrap ${lvl.mode === "console" && !scened ? "hidden" : ""}" id="stage-wrap" tabindex="0"${scened ? ' title="Click to skip to the end"' : ""}>
            <canvas id="stage" width="320" height="240"></canvas>
            <div class="stage-overlay hidden" id="stage-overlay"></div>
          </div>
          ${scened ? `<div class="con-lbl">📟 Printed output</div>` : ""}
          <div class="console${scened ? " short" : ""}" id="console"><span class="muted">${lvl.mode === "console" ? "Your printed output shows up here." : "print() output shows up here."}</span></div>
        </div>
      </div>
      <div id="feedback"></div>
    </section>
  </div>`;
  L = new LevelCtl(p, lvl, st);
}

// ------------------------------------------------------------------ running games
const nextFrame = () => new Promise(requestAnimationFrame);
// Arrow keys and friends, only while the game screen is selected. "extra" adds more keys, plus a-z and 0-9.
class GameKeys {
  constructor(screen, active, extra = null) {
    const names = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", " ": "space", Enter: "return", ...extra };
    this.held = new Set(); this.pressed = [];
    this.on = (e) => {
      if (document.activeElement !== screen || !active()) return;
      const k = names[e.key] || (extra && /^[a-z0-9]$/i.test(e.key) ? e.key.toLowerCase() : null);
      if (!k) return;
      e.preventDefault();
      if (e.type === "keydown") { if (!e.repeat) this.pressed.push(k); this.held.add(k); } else this.held.delete(k);
    };
    addEventListener("keydown", this.on); addEventListener("keyup", this.on);
    screen.addEventListener("blur", () => this.held.clear());
    screen.addEventListener("mousedown", () => screen.focus());
  }
  clear() { this.held.clear(); this.pressed = []; }
  destroy() { removeEventListener("keydown", this.on); removeEventListener("keyup", this.on); }
}
// Play the game Python has loaded: 60 steps a second, in time with the screen so movement stays smooth.
// alive() says when to stop, draw(r) shows a frame and returns false to stop, fail(e) handles a frozen game.
async function playFrames(ctx, keys, clicks, alive, draw, fail) {
  const STEP = 1000 / 60;
  let last = -STEP;
  while (alive()) {
    const now = await nextFrame();
    if (now - last < STEP - 1.5) continue;  // a screen faster than 60 Hz: wait for its next refresh
    last = Math.max(last + STEP, now - STEP);
    let r;
    try { r = await py.frame([...keys.held], keys.pressed.splice(0), clicks.splice(0)); } catch (e) { if (alive()) fail(e); return; }
    if (!alive()) return;
    const [w, h] = r.size, c = ctx.canvas;
    if (c.width !== w || c.height !== h) sizeStage(w, h);
    StageView.renderPgz(ctx, r.cmds);
    r.sounds.forEach((n) => CQAssets.play(n, Sound.muted));
    if (draw(r) === false) return;
  }
}
function sizeStage(w, h) {
  const c = $("#stage");
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  c.style.aspectRatio = `${w} / ${h}`;
  c.style.imageRendering = w > 400 ? "auto" : "pixelated";
}

// ------------------------------------------------------------------ mini-games (one after each boss)
const miniOf = (n) => (window.CQ_MINIS || []).find((m) => m.world === n);
const bossOf = (n) => LEVELS.find((l) => l.world === n && l.boss);
const miniOpen = (p, n) => !!p.unlockAll || done(p, bossOf(n).id);
function renderMini() {
  const p = P(), mg = miniOf(S.miniN); if (!p) return go("profiles");
  if (!mg || !miniOpen(p, mg.world)) return go("map");
  const w = WORLDS[mg.world - 1];
  app.innerHTML = `
  <div class="topbar">
    <button class="btn small" id="mg-back">◀ Map</button>
    <div><div style="font-weight:900;font-size:19px">${mg.icon} ${esc(mg.name)} <span class="typetag">🕹️ Mini-game</span></div><div class="note">World ${w.n}: ${w.name}</div></div>
    <span class="spacer"></span>${muteBtn()}
    <button class="btn go" id="mg-run">⏳ LOADING</button>
  </div>
  <div class="mini-page">
    <section class="mini-left">
      <div class="stage-wrap" id="stage-wrap" tabindex="0"><canvas id="stage" width="640" height="480"></canvas><div class="stage-overlay hidden" id="stage-overlay"></div></div>
      <div id="feedback"></div>
      <div class="mini-tip">💡 <b>Try this:</b> ${esc(mg.tip)} Then press ▶ RESTART.</div>
    </section>
    <section class="mini-parts"><h3>⚡ THIS GAME RUNS ON YOUR CODE</h3><p class="note">Watch these light up while you play. You can change them here. Your finished levels stay the way they are.</p><div id="mg-parts"></div></section>
  </div>`;
  L = new MiniCtl(p, mg);
}
class MiniCtl {
  constructor(p, mg) {
    this.p = p; this.mg = mg; this.alive = true; this.token = 0;
    p.minis = p.minis || {}; this.rec = p.minis[mg.world] = p.minis[mg.world] || { won: false, best: 0, code: {} }; this.rec.code = this.rec.code || {};
    this.ctx = $("#stage").getContext("2d"); this.parts = {};
    $("#mg-back").onclick = () => go("map"); $("#mg-run").onclick = () => this.play(); bindMute();
    this.keys = new GameKeys($("#stage-wrap"), () => true);
    StageView.renderIdle(this.ctx, "Getting your code ready...");
    this.onPyStatus(py.status);
  }
  destroy() { this.saveParts(); this.alive = false; this.token++; this.keys.destroy(); }
  onPyStatus(s) {
    if (!this.alive) return;
    const b = $("#mg-run"), ov = $("#stage-overlay"), ok = s === "ready";
    b.disabled = !ok; b.textContent = ok ? (this.played ? "▶ RESTART" : "▶ PLAY") : s === "error" ? "⚠️ NO PYTHON" : "⏳ LOADING";
    ov.classList.toggle("hidden", ok); ov.textContent = s === "error" ? "⚠️ Python couldn't load. Check the internet and refresh." : "🐍 Warming up Python…";
    if (ok && !this.loaded) { this.loaded = true; this.loadParts().then(() => this.alive && this.play()); }
  }
  // Use the player's saved code when it passes its level's check. If not, use a working example.
  async loadParts() {
    $("#mg-run").disabled = true;
    for (const part of this.mg.parts) {
      const lvl = LEVELS[LEVEL_INDEX[part.id]], st = this.p.levels[part.id], ex = (window.CQ_MINI_EXAMPLES || {})[part.id];
      let mine = null;
      if (st && st.done && st.code) {
        try { const r = await py.run({ code: st.code, setup: lvl.setup || "", check: lvl.check || "", mode: lvl.mode, inject: lvl.inject || null }, 15000); if (r.ok) mine = st.code; } catch (e) {}
        if (!this.alive) return;
      }
      if (!mine && !ex) continue;
      const base = mine || ex, own = !!mine, tweak = this.rec.code[part.id];
      const card = document.createElement("div"); card.className = "mp";
      card.innerHTML = `<div class="mp-head"><b>${lvl.num} ${esc(lvl.title)}</b><span class="mp-tag${own ? "" : " ex"}">${own ? "your code" : "example code"}</span><button class="btn small mp-reset" title="Put back the code from the level">↺</button></div>
        <div class="mp-why">${esc(part.why)}</div><div class="mp-ed"></div><div class="mp-live"></div>`;
      $("#mg-parts").appendChild(card);
      const x = this.parts[part.id] = { card, base, setup: lvl.setup || "", live: $(".mp-live", card) };
      x.ed = makeEditor($(".mp-ed", card), tweak ?? base, { onRun: () => this.play(), onChange: () => { x.changed = true; card.classList.toggle("tweaked", x.ed.get() !== base); } });
      card.classList.toggle("tweaked", (tweak ?? base) !== base);
      $(".mp-reset", card).onclick = () => { x.ed.set(base); x.changed = true; };
    }
    if (this.alive) $("#mg-run").disabled = false;
  }
  saveParts() {
    for (const [id, x] of Object.entries(this.parts)) { const c = x.ed.get(); if (c !== x.base) this.rec.code[id] = c; else delete this.rec.code[id]; }
    save();
  }
  feedback(kind, html) { $("#feedback").innerHTML = html ? `<div class="feedback ${kind}">${html}</div>` : ""; }
  // Light up the piece of code the game just used.
  light(ev) {
    const x = this.parts[ev.id]; if (!x) return;
    const live = ev.error ? `<span class="err">🐞 ${esc(ev.error)}</span>` : `▶ ${ev.what ? `<code>${esc(ev.what)}</code>` : "ran"}${ev.out ? ` → <b>${esc(ev.out)}</b>` : ""}`;
    if (live !== x.shown) x.live.innerHTML = x.shown = live;  // only touch the page when something changed
    x.card.classList.toggle("bad", !!ev.error);
    if (ev.error) { this.bad = this.bad || {}; if (!this.bad[ev.id]) { this.bad[ev.id] = 1; const l = LEVELS[LEVEL_INDEX[ev.id]]; this.feedback("bad", `🐞 The game got stuck on your code from <b>${l.num} ${esc(l.title)}</b>. Fix it (or press ↺) and restart.`); const m = /^Line (\d+):/.exec(ev.error); if (m) x.ed.mark(+m[1]); } }
    clearTimeout(x.off); x.card.classList.add("lit");
    // while playing, bring the running code into view (never while they're typing)
    const box = $(".mini-parts"), now = performance.now();
    if (box && document.activeElement === $("#stage-wrap") && now - (this.scrolled || 0) > 1500 && box.scrollHeight > box.clientHeight) {
      const b = box.getBoundingClientRect(), c = x.card.getBoundingClientRect();
      if (c.top < b.top || c.bottom > b.bottom) { this.scrolled = now; box.scrollTo({ top: box.scrollTop + c.top - b.top - 40, behavior: "smooth" }); }
    }
    x.off = setTimeout(() => x.card.classList.remove("lit"), 900);
  }
  async play() {
    if (py.status !== "ready" || !this.alive) return;
    const token = ++this.token; this.played = true; this.bad = null; this.keys.clear();
    this.saveParts(); this.feedback("", ""); $("#mg-run").textContent = "▶ RESTART";
    Object.values(this.parts).forEach((x) => { x.live.innerHTML = x.shown = ""; x.card.classList.remove("bad"); });
    const parts = {}; for (const [id, x] of Object.entries(this.parts)) parts[id] = { code: x.ed.get(), setup: x.setup };
    const slow = `Your code ran for too long, so I stopped it. Did you change a while loop so it never ends? Fix it (or press ↺). Python is restarting.`;
    try { await py.mini({ n: this.mg.world, parts, player: this.p.name, day: new Date().toLocaleDateString("en-US", { weekday: "long" }) }); }
    catch (e) { if (this.alive && token === this.token) this.feedback("bad", `🐞 ${e.timeout ? slow : "The game couldn't start. Press RESTART to try again."}`); return; }
    if (!this.alive || token !== this.token) return;
    $("#stage-wrap").focus({ preventScroll: true });
    let state = "title";
    await playFrames(this.ctx, this.keys, [], () => this.alive && token === this.token, (r) => {
      const m = r.mini || {}; (m.used || []).forEach((ev) => this.light(ev));
      if (r.error) { this.feedback("bad", `🐞 The game got stuck: ${esc(r.error.replace(/^Line \d+: */, ""))} Check the code you changed, or press ↺ to put it back.`); return false; }
      if (m.state !== state) { state = m.state; if (state === "win") this.won(m.score); }
    }, (e) => this.feedback("bad", `🐞 ${e.timeout ? slow : "The game stopped. Press RESTART to try again."}`));
  }
  won(score) {
    const p = this.p, first = !this.rec.won, best = Math.round(+score || 0) > (this.rec.best || 0), old = rankOf(p.xp);
    this.rec.won = true; if (best) this.rec.best = Math.round(+score);
    if (first) p.xp += 100;
    const nb = awardBadges(p); checkRewards(p); save(); confetti();
    this.feedback("good", `🏆 You won a game that runs on <b>your own code</b>!${first ? " <b>+100 XP</b>" : ""}${best ? ` Best score: ${this.rec.best}` : ""}${rankOf(p.xp) > old ? ` ⬆️ Rank up: ${RANKS[rankOf(p.xp)].name}!` : ""}`);
    if (nb.length) toast(`🏅 New badge: ${nb[0].name}!`);
  }
}

class LevelCtl {
  constructor(p, lvl, st) {
    this.p = p; this.lvl = lvl; this.st = st; this.alive = true;
    this.sessionHints = 0; this.sessionFails = 0; this.wrong = 0;
    this.speed = +(localStorage.getItem("cq.speed") || 1);
    this.view = { kind: "idle", msg: "" };
    this.gameOn = false; this.anim = 0;
    this.ctx = $("#stage").getContext("2d");
    this.scened = lvl.mode === "console" && lvl.type !== "predict" && !!window.CQScenes && !!CQScenes.get(lvl.id);
    this.phase = lvl.warmup && st && !st.warmed && !st.done && st.code == null ? "warmup" : "mission";
    const code = this.phase === "warmup" ? lvl.warmup.code : lvl.free ? lvl.starter : (st.code ?? lvl.starter);
    let saveT;
    this.ed = makeEditor($("#editor"), lvl.type === "predict" ? lvl.starter : code, {
      readOnly: lvl.type === "predict", onRun: () => this.run(),
      onChange: () => { clearTimeout(saveT); saveT = setTimeout(() => this.saveCode(), 600); },
    });
    if (this.ed.fit) { this.ed.fit(); this.fit = () => this.ed.fit(); addEventListener("resize", this.fit); }
    $("#lv-back").onclick = () => { this.saveCode(); go("map"); };
    $("#lv-ref").onclick = refModal;
    if ($("#lv-notes")) $("#lv-notes").onclick = () => notebookModal();
    if ($("#lv-run")) $("#lv-run").onclick = () => this.run();
    $("#lv-stop").onclick = () => this.stopGame();
    if ($("#lv-reset")) $("#lv-reset").onclick = () => {
      const m = modal(`<h2>Reset code?</h2><p>This puts back the starting code. Your changes will be erased.</p><div class="modal-actions"><button class="btn" id="r-n">Keep mine</button><button class="btn danger" id="r-y">Reset</button></div>`);
      $("#r-n", m).onclick = closeModal;
      $("#r-y", m).onclick = () => { closeModal(); this.ed.set(this.lvl.free ? freeLevel({}).starter : this.lvl.starter); this.saveCode(); this.showInitial(); };
    };
    if ($("#lv-hint")) { $("#lv-hint").onclick = () => this.hint(); this.updateHintBtn(); }
    $$("#speed button").forEach((b) => { b.classList.toggle("primary", +b.dataset.s === this.speed); b.onclick = () => { this.speed = +b.dataset.s; localStorage.setItem("cq.speed", this.speed); $$("#speed button").forEach((x) => x.classList.toggle("primary", x === b)); }; });
    $$("#choices .choice").forEach((b) => (b.onclick = () => this.answer(+b.dataset.i, b)));
    $$(".toolbox .chip").forEach((b) => (b.onclick = () => { Sound.click(); this.ed.insert(b.dataset.t); }));
    if ($("#tb-toggle")) $("#tb-toggle").onclick = () => {
      const tb = $(".toolbox"), open = tb.classList.toggle("closed") === false;
      $("#tb-toggle .note").textContent = open ? "click to add ▾" : "show ▸";
      try { localStorage.setItem("cq.toolbox", open ? "open" : "closed"); } catch (e) {}
      this.ed.refresh(); if (this.fit) this.fit();
    };
    bindMute();
    if ($("#lv-dl")) $("#lv-dl").onclick = () => this.download();
    if ($("#wu-skip")) $("#wu-skip").onclick = (e) => { e.preventDefault(); this.startMission(); };
    if ($("#wu-again")) $("#wu-again").onclick = (e) => { e.preventDefault(); this.startWarmup(); };
    this.showPhase();
    this.keys = new GameKeys($("#stage-wrap"), () => this.gameOn, { Escape: "escape", Shift: "lshift" });
    this.clicks = [];
    $("#stage").addEventListener("mousedown", (e) => {
      if (this.scened) { this.skipScene = true; return; }
      if (!this.gameOn) return;
      const c = e.target, b = c.getBoundingClientRect();
      this.clicks.push([Math.round((e.clientX - b.left) * c.width / b.width), Math.round((e.clientY - b.top) * c.height / b.height)]);
    });
    this.loop();
    this.onPyStatus(py.status);
    if (st && st.done && lvl.type !== "predict") this.feedback("info", `✅ You already beat this level with ${starsStr(st.stars)}. Replay it to practice or get more stars!`);
  }
  async download() {
    const code = this.ed.get();
    if (this.mode(code) !== "game") return toast("Download works for Pygame Zero games (code with def draw():).");
    const title = this.lvl.free ? "My Code Quest game" : this.lvl.title;
    const blob = await CQAssets.exportGame(code, title);
    const name = (this.lvl.free ? "my-game" : this.lvl.id) + ".zip";
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    modal(`<h2>💾 Play it on your computer!</h2>
      <div style="text-align:left;line-height:1.7;font-size:16px">Your game downloaded as <b>${esc(name)}</b>. It has your code (<code>game.py</code>) plus the <code>images</code> and <code>sounds</code> folders.<br><br>
      1. Unzip it (right-click → <b>Extract Here</b>).<br>
      2. Right-click inside the folder → <b>Open in Terminal</b>.<br>
      3. Type <code>pgzrun game.py</code> and press Enter.<br><br>
      <span class="note">Your computer needs Pygame Zero installed once. A grown-up can check the setup steps in the parent view.</span></div>
      <div class="modal-actions"><button class="btn primary" onclick="document.getElementById('modal-root').innerHTML=''">Got it!</button></div>`);
  }
  showPhase() {
    const w = this.phase === "warmup";
    if ($("#warmup-box")) $("#warmup-box").classList.toggle("hidden", !w);
    $("#task-box").classList.toggle("hidden", w);
    if (this.fit) this.fit();
    if ($("#lv-hint")) $("#lv-hint").classList.toggle("hidden", w);
    if ($("#lv-reset")) $("#lv-reset").classList.toggle("hidden", w);
  }
  startWarmup() {
    this.saveCode();
    this.runId = (this.runId || 0) + 1; this.anim++;  // forget a run that is still playing
    this.phase = "warmup"; this.showPhase();
    this.ed.set(this.lvl.warmup.code); this.feedback("", ""); $("#console").innerHTML = "";
    this.showInitial();
  }
  startMission() {
    Sound.click();
    this.runId = (this.runId || 0) + 1; this.anim++;  // forget a run that is still playing
    this.phase = "mission";
    if (this.st) { this.st.warmed = true; const nb = awardBadges(this.p); save(); if (nb.length) toast(`🏅 New badge: ${nb[0].name}!`); }
    this.showPhase();
    this.ed.set(this.st.code ?? this.lvl.starter);
    this.feedback("info", "🎯 Mission time! Read YOUR TASK above the code.");
    $("#console").innerHTML = "";
    this.stopGame(); this.anim++;
    this.showInitial();

  }
  destroy() { this.saveCode(); this.alive = false; this.gameOn = false; this.keys.destroy(); if (this.fit) removeEventListener("resize", this.fit); }
  saveCode() {
    if (!this.alive || this.lvl.type === "predict" || this.phase === "warmup") return;
    if (this.lvl.free) this.p.freeCode = this.ed.get(); else this.st.code = this.ed.get();
    save();
  }
  onPyStatus(s) {
    if (!this.alive) return;
    const ov = $("#stage-overlay"), run = $("#lv-run");
    if (s === "ready") { ov.classList.add("hidden"); if (run && !this.running) { run.disabled = false; run.textContent = "▶ RUN"; } if (!this.shownInitial || (this.scened && this.view.kind === "idle")) this.showInitial(); }
    else { ov.classList.remove("hidden"); ov.textContent = s === "error" ? "⚠️ Python couldn't load. Check the internet and refresh." : "🐍 Warming up Python…"; if (run) { run.disabled = true; run.textContent = s === "error" ? "⚠️ NO PYTHON" : "⏳ LOADING"; } this.view = { kind: "idle", msg: "" }; }
  }
  mode(code) { return this.lvl.mode === "auto" ? (/^\s*def\s+(update|draw)\s*\(/m.test(code) ? "game" : "grid") : this.lvl.mode; }
  scene() { return this.scened ? CQScenes.get(this.lvl.id, this.phase === "warmup") : null; }
  // Act out what the code really did. The scene is extra: if anything goes wrong here, the level still works.
  async playScene(code) {
    const sc = this.scene(); if (!sc) return;
    let D = null;
    try { D = await py.scene({ code, setup: this.lvl.setup || "", inject: this.lvl.inject || null, spec: CQScenes.spec(sc, this.phase === "warmup") }); } catch (e) { return; }
    if (!D || !this.alive) return;
    const steps = CQScenes.steps(sc, D, this.phase === "warmup"), token = ++this.anim;
    this.skipScene = false;
    for (const s of steps) {
      let t0 = performance.now(), k = 0;
      if (s.snd && !this.skipScene && Sound[s.snd]) Sound[s.snd]();
      while (k < 1) {
        if (!this.alive || token !== this.anim) return;
        k = this.skipScene ? 1 : Math.min(1, (performance.now() - t0) * this.speed / s.d);
        this.view = { kind: "scene", sc, s, k };
        if (k < 1) await nextFrame();
      }
    }
    if (!this.skipScene) await new Promise((r) => setTimeout(r, 700 / this.speed));  // a moment to look at the result
  }
  async showInitial() {
    this.shownInitial = true;
    if (this.scened) { sizeStage(640, 480); this.view = { kind: "scene", sc: this.scene(), s: null, k: 0 }; return; }
    const m = this.mode(this.ed.get());
    if (m === "grid") {
      sizeStage(320, 240);
      try { const r = await py.run({ code: "", setup: this.lvl.setup || "", mode: "grid" }); if (r.frames && r.frames[0]) this.view = { kind: "grid", f: r.frames[0], pos: r.frames[0].h }; } catch (e) {}
    } else if (m === "game") { sizeStage(640, 480); this.view = { kind: "idle", msg: "Press ▶ RUN to start your game" }; }
  }
  loop() {
    if (!this.alive) return;
    const v = this.view, hc = colorHex(this.p.color);
    if (this.lvl.mode !== "console" || this.scened) {
      if (v.kind === "scene") CQScenes.render(this.ctx, v.sc, v.s, v.k, performance.now(), hc);
      else if (v.kind === "grid") StageView.renderGrid(this.ctx, v.f, v.pos, { heroColor: hc });
      else if (v.kind === "idle") StageView.renderIdle(this.ctx, v.msg || "");
      // "pgz" frames are drawn once when they arrive (the screen keeps what was drawn, like real Pygame Zero)
    }
    requestAnimationFrame(() => this.loop());
  }
  print(html, cls = "") { const c = $("#console"); c.insertAdjacentHTML("beforeend", `<div class="${cls}">${html}</div>`); c.scrollTop = c.scrollHeight; }
  feedback(kind, html) { $("#feedback").innerHTML = html ? `<div class="feedback ${kind}">${html}</div>` : ""; }
  updateHintBtn() { const b = $("#lv-hint"); if (!b) return; const left = 3 - this.sessionHints; $("#hint-left").textContent = left; b.disabled = left <= 0; }
  showHints() {
    $("#hints").innerHTML = this.lvl.hints.slice(0, this.sessionHints).map((h, i) =>
      `<h3>HINT ${i + 1}</h3><div class="hint-box ${h.includes("\n") || /\(.*\)/.test(h) && i === 2 ? "code" : ""}">${esc(h)}</div>`).join("");
    if (this.fit) this.fit();

  }
  hint() {
    if (this.sessionHints >= 3) return;
    const go2 = () => { this.sessionHints++; if (!this.lvl.free) { this.st.hints = Math.max(this.st.hints || 0, this.sessionHints); save(); } this.updateHintBtn(); this.showHints(); };
    if (this.sessionHints === 0 && !(this.st && this.st.done)) {
      const m = modal(`<h2>💡 Use a hint?</h2><p>Hints help, but you'll earn fewer ⭐ stars for this level.</p><p class="note">Tip: read the error message and try one more time first!</p><div class="modal-actions"><button class="btn" id="h-n">I'll keep trying</button><button class="btn primary" id="h-y">Show hint</button></div>`);
      $("#h-n", m).onclick = closeModal; $("#h-y", m).onclick = () => { closeModal(); go2(); };
    } else go2();
  }
  async answer(i, btn) {
    if (this.answered) return;
    if (i === this.lvl.answer) {
      this.answered = true; btn.classList.add("right");
      $$("#choices .choice").forEach((b) => (b.disabled = true));
      this.feedback("good", `🧠 Correct! ${esc(this.lvl.explain)}`);
      this.print(`<span class="muted">Running it to prove it…</span>`);
      try { const r = await py.run({ code: this.lvl.starter, mode: "console" }); this.print(esc(r.out.trim())); } catch (e) {}
      const stars = this.wrong === 0 ? 3 : this.wrong === 1 ? 2 : 1;
      setTimeout(() => this.complete(stars), 700);
    } else {
      this.wrong++; btn.classList.add("wrong"); btn.disabled = true;
      if (!this.lvl.free) { this.st.attempts++; save(); }
      const how = ((window.CQ_LESSONS || {})[this.lvl.id] || {}).steps || [];
      const tip = how.length ? how[how.length - 1 - ((this.wrong - 1) % how.length)] : "Go one line at a time.";
      this.feedback("bad", `Not quite! Tip: ${lmd(tip)} ${this.wrong >= 2 ? "Or try a 💡 hint." : ""}`);
    }
  }
  limit() { return !this.lvl.free && this.lvl.world >= 8 ? 15000 : 8000; }
  stopGame() { this.gameOn = false; const b = $("#lv-stop"); if (b && this.alive) b.classList.add("hidden"); }
  async run() {
    if (this.running || py.status !== "ready") return;
    this.running = true; this.stopGame(); this.anim++;
    const runId = this.runId = (this.runId || 0) + 1;
    const code = this.ed.get(); this.saveCode();
    const mode = this.mode(code);
    const runBtn = $("#lv-run"); runBtn.disabled = true; runBtn.textContent = "⏳ RUNNING";
    $("#console").innerHTML = ""; this.feedback("", "");
    let res;
    try {
      res = await py.run({ code, setup: this.lvl.setup || "", check: this.lvl.free || this.phase === "warmup" ? "" : (this.lvl.check || ""), mode, inject: this.lvl.inject || null }, this.limit());
    } catch (e) {
      res = { error: e.timeout ? `Your code ran for too long (over ${this.limit() / 1000} seconds), so I stopped it. ${mode === "game"
          ? "Is there a while loop that never ends, at the top of your code or inside update() or draw()? Games don't need while loops: update() already repeats 60 times a second."
          : "A loop never ended! A while loop keeps going until its condition is False, so something inside the loop has to change, like fuel = fuel - 15 (not just fuel - 15)."} Python is restarting, so RUN works again in a few seconds.`
        : e.fatal ? "Python had a problem: " + e.fatal : "Python restarted. Try running again.", out: "", ok: false, frames: [] };
    }
    this.running = false;
    if (!this.alive) return;
    if (py.status === "ready") { runBtn.disabled = false; runBtn.textContent = "▶ RUN"; }
    if (this.lvl.free) { this.p.freeRuns = (this.p.freeRuns || 0) + 1; const nb = awardBadges(this.p); save(); if (nb.length) toast(`🏅 New badge: ${nb[0].name}!`); }
    else if (this.phase !== "warmup") { this.st.attempts++; save(); }
    if (res.out) this.print(esc(res.out.replace(/\n$/, "")));
    if (mode === "grid" && res.frames && res.frames.length) { sizeStage(320, 240); await this.play(res.frames); }
    if (this.scened && py.status === "ready") { runBtn.disabled = false; await this.playScene(code); }
    if (!this.alive || runId !== this.runId) return;  // a newer run started while this one was still playing
    if (res.error) {
      this.print(`🐞 ${esc(res.error)}`, "err");
      const m = /^Line (\d+):/.exec(res.error); if (m) this.ed.mark(+m[1]);
      this.sessionFails++; Sound.error();
      if (this.phase === "warmup") {
        this.feedback("bad", `🐞 Oops, an error! Read the red message, fix it, and run again. <button class="btn small" id="wu-go" style="margin-left:auto">Skip to mission ▶</button>`);
        $("#wu-go").onclick = () => this.startMission();
        return;
      }
      const first = res.error.split("\n")[0];
      this.feedback("bad", `🐞 ${esc(first)}${m ? ` <span class="note">(that line is marked in red)</span>` : ""}${this.stuckTip()}`);
      return;
    }
    if (!res.out && mode === "console") this.print(`<span class="muted">(nothing was printed)</span>`);
    if (mode === "game" && res.hasUpdate) this.startGame(res.size);
    else if (mode === "game" && this.lvl.free) this.print(`<span class="muted">Tip: add def draw(): to make a game.</span>`);
    if (this.lvl.free) return;
    if (this.phase === "warmup") {
      this.feedback("good", `🧪 ${res.error ? "Errors are part of experimenting! " : "Nice! "}Try changing it again, or… <button class="btn primary small" id="wu-go" style="margin-left:auto">Start the mission ▶</button>`);
      $("#wu-go").onclick = () => this.startMission();
      return;
    }
    if (res.ok) {
      this.feedback("good", `✅ ${esc(res.msg)}`);
      const stars = this.starsNow();
      if (mode === "game") setTimeout(() => this.alive && this.complete(stars), 1800); else this.complete(stars);
    }
    else { this.sessionFails++; this.feedback("bad", `🤔 ${esc(res.msg)}${this.stuckTip()}`); }
  }
  stuckTip() {
    if (this.sessionFails < 4 || this.lvl.free) return "";
    const tips = [];
    if (window.CQ_LESSONS && window.CQ_LESSONS[this.lvl.id]) tips.push("reread the 👀 Example on the left, it's the same shape");
    if (this.sessionHints < 3) tips.push("try a 💡 hint");
    return tips.length ? `<div class="note" style="margin-top:6px">Stuck? ${tips.join(", or ")}.</div>` : "";
  }
  starsNow() { const h = this.sessionHints; return h === 0 ? 3 : h === 1 ? 2 : 1; }
  play(frames) {
    const token = ++this.anim;
    return new Promise((resolve) => {
      let i = 0;
      // long runs speed up so a big program never takes more than about 10 seconds to watch
      const per = () => (this.speed >= 5 ? 30 : Math.max(30, Math.min(240 / this.speed, 10000 / frames.length)));
      let t0 = performance.now();
      this.view = { kind: "grid", f: frames[0], pos: frames[0].h };
      const step = (now) => {
        if (token !== this.anim || !this.alive) return resolve();
        const a = frames[i], b = frames[i + 1];
        if (!b) { this.view = { kind: "grid", f: a, pos: a.h }; return resolve(); }
        const k = Math.min(1, (now - t0) / per());
        this.view = { kind: "grid", f: k < 0.5 ? a : b, pos: [a.h[0] + (b.h[0] - a.h[0]) * k, a.h[1] + (b.h[1] - a.h[1]) * k] };
        if (k >= 1) {
          i++; t0 = now;
          const nf = frames[i];
          if (nf && this.speed < 5) {
            if (nf.n > a.n) Sound.coin(); else if (nf.b) Sound.bonk(); else if (nf.p.length > a.p.length) Sound.paint(); else if (nf.h[0] !== a.h[0] || nf.h[1] !== a.h[1]) Sound.step();
          }
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  async startGame(size) {
    const token = this.gameToken = (this.gameToken || 0) + 1;
    this.gameOn = true; this.keys.clear(); this.clicks.length = 0;
    const [w, h] = size || [800, 600];
    sizeStage(w, h);
    this.view = { kind: "pgz" };
    this.ctx.fillStyle = "#000"; this.ctx.fillRect(0, 0, w, h);
    $("#lv-stop").classList.remove("hidden");
    $("#stage-wrap").focus();
    this.print(`<span class="ok">🎮 Game running! Click the screen, then use the keys.</span>`);
    let lines = 0;
    await playFrames(this.ctx, this.keys, this.clicks, () => this.gameOn && this.alive && token === this.gameToken, (r) => {
      if (r.out && lines < 300) { this.print(esc(r.out.replace(/\n$/, ""))); lines += r.out.split("\n").length; }
      if (r.error) { this.print(`🐞 ${esc(r.error)}`, "err"); Sound.error(); const m = /^Line (\d+):/.exec(r.error); if (m) this.ed.mark(+m[1]); return false; }
    }, (e) => this.print(`🐞 ${e.timeout ? "update() or draw() took too long. Is there a loop inside that never ends?" : "The game stopped."}`, "err"));
    if (token === this.gameToken) this.stopGame();
  }
  complete(stars) {
    const p = this.p, st = this.st, first = !st.done;
    const prev = st.stars || 0;
    stars = Math.max(stars, prev);
    let xp = first ? 100 + 25 * stars : 25 * (stars - prev);
    const oldRank = rankOf(p.xp);
    st.done = true; st.stars = stars; if (first) st.completedAt = Date.now();
    p.xp += xp;
    const newBadges = awardBadges(p);
    const newRewards = checkRewards(p);
    save();
    const newRank = rankOf(p.xp);
    const idx = LEVEL_INDEX[this.lvl.id], next = LEVELS[idx + 1];
    const worldFinished = next && next.world !== this.lvl.world;
    confetti(); Sound.win();
    const mg = this.lvl.boss && miniOf(this.lvl.world);
    const m = modal(`
      <h2>${this.lvl.id === "final-boss" ? "👑 YOU BEAT CODE QUEST! 👑" : this.lvl.boss ? `👾 BOSS DEFEATED! WORLD ${this.lvl.world} COMPLETE! 🎉` : worldFinished ? `🎉 WORLD ${this.lvl.world} COMPLETE! 🎉` : "LEVEL COMPLETE!"}</h2>
      <div class="stars-big" style="color:var(--accent)">${[0, 1, 2].map((i) => `<span>${i < stars ? "★" : "☆"}</span>`).join("")}</div>
      ${builtHtml(this.lvl)}
      ${learnedLine(this.lvl)}
      ${xp ? `<div style="font-size:22px;font-weight:900">+${xp} XP</div>` : `<div class="note">Replay done. Same stars as before.</div>`}
      ${stars < 3 ? `<div class="note" style="margin-top:6px">${this.lvl.type === "predict" ? "Get it on the first try for 3 stars." : "Solve it with no hints for 3 stars. Running your code as many times as you want is free!"}</div>` : ""}
      ${newRank > oldRank ? `<div style="margin-top:14px;font-size:18px;font-weight:900">⬆️ RANK UP: <span style="color:var(--accent)">${RANKS[newRank].name}</span>!${HERO_COLORS.some((c) => c.rank === newRank) ? `<br><span class="note">New hero color unlocked! 🎨</span>` : ""}</div>` : ""}
      ${newBadges.map((b) => `<div style="margin-top:12px;font-size:17px;font-weight:800">${b.icon} New badge: ${b.name}</div>`).join("")}
      ${newRewards.map((r) => `<div class="reward-banner" style="margin-top:14px">🎁 YOU EARNED A REWARD: <span style="color:var(--accent)">${esc(r.text)}</span><br><span class="note">Go tell a grown-up!</span></div>`).join("")}
      ${mg ? `<div class="mini-promo">${mg.icon} <b>Mini-game unlocked: ${esc(mg.name)}!</b><br><span class="note">It runs on the code YOU wrote in this world.</span></div>` : ""}
      <div class="modal-actions">
        <button class="btn" id="c-stay">Stay here</button>
        <button class="btn" id="c-map">Map</button>
        ${next ? `<button class="btn${mg ? "" : " primary"}" id="c-next">Next level ▶</button>` : ""}
        ${mg ? `<button class="btn primary" id="c-mini">🕹️ Play it!</button>` : ""}
      </div>`, { dismiss: false });
    $("#c-stay", m).onclick = closeModal;
    $("#c-map", m).onclick = () => go("map");
    if (mg) $("#c-mini", m).onclick = () => go("mini", { miniN: mg.world });
    if (next) $("#c-next", m).onclick = () => go("level", { levelId: next.id });
    this.sessionHints = 0; this.sessionFails = 0; this.updateHintBtn();
  }
}

// ================================================================== PARENT VIEW
function setPin(after) {
  const m = modal(`<h2>🔒 Set a Parent PIN</h2><p class="note">Pick a 4-digit PIN so only grown-ups can open the parent view.</p>
    <input class="pin-input" id="pin1" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="····"><br><br>
    <input class="pin-input" id="pin2" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="again">
    <div class="note" id="pin-err" style="color:var(--bad);margin-top:8px"></div>
    <div class="modal-actions"><button class="btn" id="pn">Cancel</button><button class="btn primary" id="py">Save PIN</button></div>`);
  $("#pin1", m).focus(); $("#pn", m).onclick = closeModal;
  $("#py", m).onclick = async () => {
    const a = $("#pin1", m).value, b = $("#pin2", m).value;
    if (!/^\d{4}$/.test(a)) return ($("#pin-err", m).textContent = "Use exactly 4 numbers.");
    if (a !== b) return ($("#pin-err", m).textContent = "The two PINs don't match.");
    DB.pin = await sha(a); save(); closeModal(); after && after();
  };
}
async function parentGate() {
  if (!DB.pin) return setPin(() => go("parent"));
  const m = modal(`<h2>🔒 Parent PIN</h2><input class="pin-input" id="pin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="····">
    <div class="note" id="pin-err" style="color:var(--bad);margin-top:8px"></div>
    <div class="modal-actions"><button class="btn" id="pn">Cancel</button><button class="btn primary" id="py">Open</button></div>
    <div class="note" style="margin-top:14px">Forgot it? <a href="#" id="pin-forgot" style="color:var(--dim)">Reset the PIN</a></div>`);
  const tryPin = async () => { if ((await sha($("#pin", m).value)) === DB.pin) { closeModal(); go("parent"); } else { $("#pin-err", m).textContent = "Wrong PIN."; $("#pin", m).value = ""; } };
  $("#pin", m).focus(); $("#pn", m).onclick = closeModal; $("#py", m).onclick = tryPin;
  $("#pin", m).onkeydown = (e) => { if (e.key === "Enter") tryPin(); };
  $("#pin-forgot", m).onclick = (e) => {
    e.preventDefault();
    const q = modal(`<h2>Reset PIN?</h2><p>To reset it, type <b>RESET PIN</b> below. All progress stays safe.</p><label class="field"><input id="rp"></label><div class="modal-actions"><button class="btn" id="rn">Cancel</button><button class="btn danger" id="ry">Reset</button></div>`);
    $("#rn", q).onclick = closeModal;
    $("#ry", q).onclick = () => { if ($("#rp", q).value.trim().toUpperCase() === "RESET PIN") { closeModal(); setPin(() => go("parent")); } };
  };
}

function weekTime(p) { let t = 0; for (let i = 0; i < 7; i++) { const d = dayKey(new Date(Date.now() - i * 864e5)); t += p.time[d] || 0; } return t; }
function kidStatus(p) {
  const cur = currentLevel(p);
  if (!cur) return { cls: "ok", html: "👑 Finished every level in Code Quest, including building a full game from scratch. They can write real Python now! Next step: try Godot or keep building in Free Build." };
  const w = WORLDS[cur.world - 1];
  const st = p.levels[cur.id] || {};
  const days = p.lastActive ? Math.floor((Date.now() - p.lastActive) / 864e5) : null;
  const learning = `<b>Now learning: ${w.skill}.</b> ${w.parent}`;
  if (!p.lastActive) return { cls: "idle", html: `Hasn't started yet. ${learning}` };
  if ((st.time || 0) > 900 || (st.attempts || 0) >= 8)
    return { cls: "warn", html: `⚠️ <b>Might be stuck</b> on level ${cur.num} "${esc(cur.title)}" (${fmtTime(st.time)}, ${st.attempts || 0} tries, ${st.hints || 0} hints).<br>A great way to help, even without knowing code: ask them to explain the problem to you out loud. Saying it often makes the answer click. The 💡 hints also walk them to the answer.<br><br>${learning}` };
  if (days !== null && days >= 7) return { cls: "idle", html: `Hasn't played in ${days} days. Currently on level ${cur.num} "${esc(cur.title)}". ${learning}` };
  return { cls: "ok", html: `✅ Cruising. On level ${cur.num} "${esc(cur.title)}". ${learning}` };
}

function renderParent() {
  S.profileId = null;
  app.innerHTML = `
  <div class="topbar"><span class="logo">CODE QUEST</span><b style="font-size:18px">· Parent View</b><span class="spacer"></span>
    <button class="btn small" id="pv-exit">◀ Exit parent view</button></div>
  <div class="parent">
    <div class="note" style="font-size:15px">You don't need to know code to use this page. It shows each kid's progress in plain English, lets you set real-world rewards, and keeps their save file safe.</div>
    <h2>👦 Players</h2><div id="kids"></div>
    <h2>🎁 Rewards</h2>
    <p class="note">Set real rewards for reaching goals. Kids see their next reward on their map, and the game celebrates when they earn it.</p>
    <div id="rewards"></div>
    <div class="pcard"><b>Add a reward</b>
      <div class="row" style="margin-top:10px">
        <select id="rw-who" class="btn small"></select>
        <select id="rw-kind" class="btn small">
          ${WORLDS.map((w) => `<option value="world:${w.n}">finishes World ${w.n} (${w.name})</option>`).join("")}
          ${[10, 20, 30, 40, 50].map((n) => `<option value="count:${n}">finishes ${n} levels</option>`).join("")}
          <option value="stars:${Math.round(TOTAL_STARS / 2)}">collects ${Math.round(TOTAL_STARS / 2)} stars</option><option value="stars:${TOTAL_STARS}">collects all ${TOTAL_STARS} stars</option>
          <option value="boss:1">beats the final boss</option>
        </select>
      </div>
      <label class="field">Reward<input id="rw-text" maxlength="80" placeholder="e.g. Pizza night 🍕, 30 min extra game time, pick the movie"></label>
      <button class="btn primary" id="rw-add">Add reward</button>
    </div>
    <h2>💡 Level ideas from the kids</h2><div id="ideas"></div>
    <h2>⚙️ Settings & backup</h2>
    <div class="pcard">
      <p class="note">Progress is saved in <b>this browser on this computer</b>. Clearing the browser's history/data would erase it, so download a backup now and then (it's a small file).</p>
      <div class="row"><button class="btn" id="bk-dl">⬇️ Download backup</button><label class="btn">⬆️ Restore from backup<input type="file" id="bk-up" accept=".json" class="hidden"></label><button class="btn" id="pin-change">🔑 Change PIN</button></div>
    </div>
    <h2>💻 Playing their games on the computer</h2>
    <div class="pcard note" style="font-size:15px">
      <p>From World 6 on, every game is real Python with Pygame Zero. The <b>💾 Download game</b> button saves a zip they can play outside the browser. The computer needs Pygame Zero installed once. On Zorin / Ubuntu, open Terminal and run:</p>
      <pre>sudo apt update
sudo apt install python3-pip idle3
pip install --user --break-system-packages pgzero</pre>
      <p>Log out and back in once. Then, in an unzipped game folder: right-click → Open in Terminal → <code>pgzrun game.py</code></p>
    </div>
    <h2>❓ How Code Quest works</h2>
    <div class="pcard note" style="font-size:15px">
      <p><b>${LEVELS.length} levels in ${WORLDS.length} worlds</b>, from "print a message" to "build a whole game from scratch." Each world teaches one big idea, and ends with a 👾 <b>boss level</b> that mixes everything from that world. Every new idea gets an easy level, a practice level and a challenge, starts with a 🧪 <b>try-it-first warm-up</b>, and shows the MakeCode block they already know next to the Python version:</p>
      <ul class="plist">${WORLDS.map((w) => `<li><b>${w.icon} World ${w.n}, ${w.name}:</b> ${w.parent}</li>`).join("")}</ul>
      <p><b>Level types:</b> ⌨️ write code · 🐛 Bug Hunt (fix broken code) · 🧠 Brain Scan (predict what code does) · 🧩 Blocks → Python (rewrite MakeCode-style blocks in Python).</p>
      <p><b>Stars:</b> 3 for solving a level with no hints, 2 with one hint, 1 with more. Running code is always free, so they're encouraged to experiment. Only the third hint shows the full answer.</p>
      <p><b>Python is real Python.</b> Everything they type here works in real Python, like in the DK book or any job.</p>
    </div>
  </div>`;
  $("#pv-exit").onclick = () => go("profiles");
  const kids = $("#kids");
  if (!DB.profiles.length) kids.innerHTML = `<div class="pcard note">No players yet. Go back and tap "New player".</div>`;
  DB.profiles.forEach((p) => {
    const doneN = LEVELS.filter((l) => done(p, l.id)).length;
    const stars = Object.values(p.levels).reduce((a, l) => a + (l.stars || 0), 0);
    const hints = Object.values(p.levels).reduce((a, l) => a + (l.hints || 0), 0);
    const total = Object.values(p.time).reduce((a, b) => a + b, 0);
    const s = kidStatus(p);
    const recent = LEVELS.filter((l) => done(p, l.id)).sort((a, b) => (p.levels[b.id].completedAt || 0) - (p.levels[a.id].completedAt || 0)).slice(0, 5);
    const card = document.createElement("div"); card.className = "pcard";
    card.innerHTML = `<div class="pcard-head"><span class="ph"></span><div style="flex:1"><h3>${esc(p.name)}</h3><div class="note">${RANKS[rankOf(p.xp)].name} · ${p.xp} XP · ${p.badges.length} badges</div></div>
      <button class="btn small" data-a="rename">Rename</button><button class="btn small" data-a="unlock">${p.unlockAll ? "🔓 All levels open" : "Unlock all levels"}</button><button class="btn small danger" data-a="del">Delete</button></div>
      <div style="margin-top:12px"><b>${doneN} of ${LEVELS.length} levels</b><div class="progress"><div style="width:${doneN / LEVELS.length * 100}%"></div></div></div>
      <div class="status ${s.cls}">${s.html}</div>
      <div class="pgrid">
        <div class="pstat"><b>${fmtTime(p.time[today()])}</b><span>coding today</span></div>
        <div class="pstat"><b>${fmtTime(weekTime(p))}</b><span>last 7 days</span></div>
        <div class="pstat"><b>${fmtTime(total)}</b><span>total</span></div>
        <div class="pstat"><b>${stars} / ${TOTAL_STARS}</b><span>stars</span></div>
        <div class="pstat"><b>${hints}</b><span>hints used</span></div>
      </div>
      ${recent.length ? `<div style="margin-top:12px"><b>Recent wins</b><ul class="plist">${recent.map((l) => `<li>${l.num} "${esc(l.title)}" ${starsStr(p.levels[l.id].stars)} · ${new Date(p.levels[l.id].completedAt).toLocaleDateString()}</li>`).join("")}</ul></div>` : ""}`;
    $(".ph", card).appendChild(heroCanvas(colorHex(p.color)));
    $$("button[data-a]", card).forEach((b) => (b.onclick = () => {
      const a = b.dataset.a;
      if (a === "rename") {
        const m = modal(`<h2>Rename</h2><label class="field"><input id="rn" maxlength="20" value="${esc(p.name)}"></label><div class="modal-actions"><button class="btn" id="x">Cancel</button><button class="btn primary" id="y">Save</button></div>`);
        $("#x", m).onclick = closeModal; $("#y", m).onclick = () => { const v = $("#rn", m).value.trim(); if (v) { p.name = v; save(); } closeModal(); renderParent(); };
      } else if (a === "unlock") { p.unlockAll = !p.unlockAll; save(); renderParent(); toast(p.unlockAll ? "All levels unlocked for " + p.name : "Levels lock in order again"); }
      else if (a === "del") {
        const m = modal(`<h2>Delete ${esc(p.name)}?</h2><p>This erases all of their progress and can't be undone. Type their name to confirm.</p><label class="field"><input id="dn"></label><div class="modal-actions"><button class="btn" id="x">Cancel</button><button class="btn danger" id="y">Delete forever</button></div>`);
        $("#x", m).onclick = closeModal;
        $("#y", m).onclick = () => { if ($("#dn", m).value.trim() === p.name) { DB.profiles = DB.profiles.filter((q) => q.id !== p.id); DB.rewards = DB.rewards.filter((r) => r.who !== p.id); save(); closeModal(); renderParent(); } };
      }
    }));
    kids.appendChild(card);
  });
  // rewards
  const rw = $("#rewards");
  const nameOf = (id) => id === "all" ? "Every kid" : (DB.profiles.find((p) => p.id === id) || { name: "?" }).name;
  rw.innerHTML = DB.rewards.length ? "" : `<div class="note">No rewards yet.</div>`;
  DB.rewards.forEach((r) => {
    const el = document.createElement("div"); el.className = "reward-item";
    const kidsFor = r.who === "all" ? DB.profiles : DB.profiles.filter((p) => p.id === r.who);
    el.innerHTML = `<div><b>${esc(r.text)}</b><div class="note">${esc(nameOf(r.who))}, when they ${esc(rewardGoalText(r))}</div>
      <div class="note">${kidsFor.map((p) => { const e = (r.earned || {})[p.id], g = (r.given || {})[p.id];
        return `${esc(p.name)}: ${g ? "✅ given" : e ? `🎉 <b style="color:var(--accent)">EARNED ${new Date(e).toLocaleDateString()}</b> <button class="btn small" data-give="${p.id}">Mark as given</button>` : "not yet " + rewardProgress(p, r)}`; }).join(" · ")}</div></div>
      <button class="btn small danger" data-del>Remove</button>`;
    $$("[data-give]", el).forEach((b) => (b.onclick = () => { r.given = r.given || {}; r.given[b.dataset.give] = Date.now(); save(); renderParent(); }));
    $("[data-del]", el).onclick = () => { DB.rewards = DB.rewards.filter((x) => x !== r); save(); renderParent(); };
    rw.appendChild(el);
  });
  $("#rw-who").innerHTML = `<option value="all">Every kid</option>` + DB.profiles.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  $("#rw-add").onclick = () => {
    const text = $("#rw-text").value.trim(); if (!text) return $("#rw-text").focus();
    const [kind, value] = $("#rw-kind").value.split(":");
    const r = { id: "r" + Date.now().toString(36), who: $("#rw-who").value, kind, value: +value, text, earned: {}, given: {} };
    DB.rewards.push(r);
    DB.profiles.forEach((p) => { if ((r.who === "all" || r.who === p.id) && rewardMet(p, r)) r.earned[p.id] = Date.now(); });
    save(); renderParent();
  };
  // ideas
  $("#ideas").innerHTML = DB.suggestions.length ? DB.suggestions.slice().reverse().map((s, i) =>
    `<div class="reward-item"><div><b>${esc(s.name)}</b> <span class="note">${new Date(s.date).toLocaleDateString()}</span><div style="margin-top:4px;white-space:pre-wrap">${esc(s.text)}</div></div><button class="btn small" data-rm="${DB.suggestions.length - 1 - i}">Dismiss</button></div>`).join("")
    : `<div class="note">No ideas yet. Kids can send them from the "💡 Suggest a level" button.</div>`;
  $$("[data-rm]").forEach((b) => (b.onclick = () => { DB.suggestions.splice(+b.dataset.rm, 1); save(); renderParent(); }));
  // backup
  $("#bk-dl").onclick = () => {
    const blob = new Blob([JSON.stringify(DB, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `codequest-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("#bk-up").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text()); if (!d || !Array.isArray(d.profiles)) throw 0;
      const m = modal(`<h2>Restore backup?</h2><p>This replaces everything on this computer with the backup from the file (${d.profiles.length} player${d.profiles.length === 1 ? "" : "s"}).</p><div class="modal-actions"><button class="btn" id="x">Cancel</button><button class="btn danger" id="y">Restore</button></div>`);
      $("#x", m).onclick = closeModal;
      $("#y", m).onclick = () => { const pin = DB.pin; DB = migrate(Object.assign({ rewards: [], suggestions: [], version: 1 }, d)); DB.pin = DB.pin || pin; save(); closeModal(); renderParent(); toast("Backup restored!"); };
    } catch (err) { toast("That file isn't a Code Quest backup."); }
  };
  $("#pin-change").onclick = () => setPin(() => toast("PIN changed"));
}

go("profiles");
})();
