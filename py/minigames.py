# Code Quest mini-games: one after each boss. Every game is powered by the player's OWN level code.
# kid.run("level-id", name=value) runs their saved code with the game's values and gives back what happened;
# kid.call("level-id", "function", ...) calls a function they wrote. The page lights up that code when it runs.
import ast, json, math, random
import stage
from stage import Actor, Rect, screen, sounds, keyboard

W, H = 640, 480
DT = 1 / 60


def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and v == v and abs(v) < 1e9


def num(v, default=0):
    return v if is_num(v) else default


def clamp(v, a, b):
    return max(a, min(b, v))


class Kid:
    """Runs the player's code pieces and remembers what each one did, so the page can show it."""
    def __init__(self, parts):
        self.parts = parts            # id -> {"code", "setup"}
        self.results, self.events, self.pictures = {}, [], {}

    def note(self, id, what, out="", error=None):
        self.events.append({"id": id, "what": what, "out": str(out)[:160], "error": error})

    def _code(self, id, vars):
        """Their code, minus lines like  coins = 7  that the game now sets."""
        code = self.parts[id]["code"]
        if not vars:
            return code
        try:
            tree = ast.parse(code)
        except SyntaxError:
            return code
        lines = code.split("\n")
        for n in tree.body:
            if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name) and n.targets[0].id in vars:
                try:
                    ast.literal_eval(n.value)
                except Exception:
                    continue
                for i in range(n.lineno - 1, n.end_lineno):
                    lines[i] = ""
        return "\n".join(lines)

    def run(self, id, _quiet=False, **vars):
        key = id + json.dumps(vars, sort_keys=True, default=str)
        r = self.results.get(key)
        if r is None:
            keep = stage.P
            try:
                r = stage.run(self._code(id, vars), self.parts[id].get("setup", ""), json.loads(json.dumps(vars)))
            finally:
                stage.P = keep
            if len(self.results) > 200:
                self.results.clear()
            self.results[key] = r
        if not _quiet:
            what = ", ".join(f"{k} = {v!r}" for k, v in vars.items())
            self.note(id, what, " / ".join(r.lines[:6]), r.error)
        return r

    def lines(self, id, **vars):
        return self.run(id, **vars).lines[:12]

    def get(self, id, name, **vars):
        r = self.run(id, _quiet=True, **vars)
        v = (r.ns or {}).get(name)
        self.note(id, ", ".join(f"{k} = {x!r}" for k, x in vars.items()), f"{name} is {v!r}", r.error)
        return v

    def ns(self, id):
        r = self.run(id, _quiet=True)
        if r.error:
            self.note(id, "", "", r.error)
        return r.ns or {}

    def call(self, id, fname, *args, quiet=False):
        r = self.run(id, _quiet=True)
        what = f"{fname}({', '.join(repr(a) for a in args)})"
        if r.error:
            self.note(id, what, "", r.error)
            return None
        v, out, err = stage.call(r, fname, *args)
        if err or not quiet:
            self.note(id, what, out.strip() or f"returned {v!r}", err)
        self.printed = [l for l in out.splitlines() if l.strip()]
        return v

    def do(self, id, what, fn, *args, quiet=False):
        """Use one of their objects or methods safely."""
        v, out, err = stage.capture(fn, *args)
        if err or not quiet:
            self.note(id, what, out.strip(), err)
        return v

    def picture(self, id):
        """Everything their draw() puts on the screen."""
        if id not in self.pictures:
            r = self.run(id, _quiet=True)
            keep = stage.P
            try:
                cmds, _, err, _ = stage.frame(r) if not r.error else ([], "", r.error, [])
            finally:
                stage.P = keep
            self.pictures[id] = list(cmds)
            self.note(id, "draw()", f"drew {len(cmds)} things", err)
        stage.P["cmds"].extend(self.pictures[id])


# ---------------------------------------------------------------- drawing helpers
def text(s, x, y, size=28, color="white", anchor="center"):
    s = str(s)
    size = min(size, 1150 / max(1, len(s)) + 6)
    screen.draw.text(s, fontsize=size, color="black", **{anchor: (x + 2, y + 2)})
    screen.draw.text(s, fontsize=size, color=color, **{anchor: (x, y)})


def rect(x, y, w, h, color):
    stage.P["cmds"].append(["frect", int(x), int(y), int(w), int(h), stage._pc(color)])


def pic(name, x, y):
    Actor(name, (x, y)).draw()


def panel(y, h, color=(13, 20, 48)):
    rect(50, y, W - 100, h, (61, 139, 255)); rect(53, y + 3, W - 106, h - 6, color)


def chest(x, y):
    rect(x - 20, y - 14, 40, 30, (58, 34, 20)); rect(x - 17, y - 11, 34, 24, (181, 118, 58)); rect(x - 17, y, 34, 3, (58, 34, 20)); rect(x - 4, y - 2, 8, 8, "gold")


def stars_sky(t, seed=3):
    screen.fill((9, 13, 34))
    for i in range(45):
        x = (i * 97 + seed * 31) % W; y = (i * 53) % H
        c = int(120 + 100 * math.sin(t * 2 + i)); rect(x, y, 2, 2, (max(40, c), max(40, c), max(60, c)))


class Mini:
    name, how, goal = "Mini-game", ["Arrow keys to move"], ""
    hearts = 3
    press = True   # show "Press SPACE to play"

    def __init__(self, kid, player):
        self.kid, self.player, self.t = kid, player, 0.0
        self.state, self.score, self.msg, self.msg_t = "title", 0, "", 0
        self.sparks, self.safe = [], 0
        self.setup()

    def setup(self): pass
    def start(self): pass
    def play(self): pass
    def show(self): pass
    def key(self, k): pass

    def say(self, s, secs=2.2):
        self.msg, self.msg_t = str(s), secs

    def spark(self, x, y, color="gold", n=12):
        for _ in range(n):
            a = random.uniform(0, 6.28); v = random.uniform(1, 4)
            self.sparks.append([x, y, math.cos(a) * v, math.sin(a) * v - 1, 24, color])

    def win(self):
        if self.state == "play":
            self.state = "win"; self.t_end = self.t; sounds.win.play()

    def lose(self):
        if self.state == "play":
            self.state = "lose"; self.t_end = self.t; sounds.lose.play()

    def hurt(self):
        """Lose a heart, then be safe for a moment."""
        if self.safe > 0:
            return False
        self.lives -= 1; self.safe = 1.5; sounds.hit.play()
        if self.lives <= 0:
            self.lose()
        return True

    def on_key_down(self, key):
        if self.state == "title":
            if key in ("space", "return"):
                self.state = "play"; self.t = 0.0; self.lives = self.hearts; self.start()
        elif self.state in ("win", "lose"):
            if key in ("space", "return") and self.t - self.t_end > 0.8:
                self.__init__(self.kid, self.player)
                self.state = "play"; self.lives = self.hearts; self.start()
        else:
            self.key(key)

    def update(self):
        self.t += DT; self.msg_t -= DT; self.safe -= DT
        for s in self.sparks:
            s[0] += s[2]; s[1] += s[3]; s[3] += .15; s[4] -= 1
        self.sparks = [s for s in self.sparks if s[4] > 0]
        if self.state == "play":
            self.play()

    def move(self, a, speed, up_down=False):
        if keyboard.left: a.x -= speed
        if keyboard.right: a.x += speed
        if up_down and keyboard.up: a.y -= speed
        if up_down and keyboard.down: a.y += speed

    def hero_draw(self, a):
        if self.safe <= 0 or int(self.t * 12) % 2:
            a.draw()

    def draw_hearts(self, x=14, y=10):
        for i in range(self.lives):
            screen.blit("heart", (x + i * 28, y))

    def title(self):
        stars_sky(self.t)
        text(self.name, W / 2, 110, 54, "gold")
        text(f"powered by {self.player}'s code", W / 2, 160, 22, "skyblue")

    def end_lines(self):
        return []

    def draw(self):
        if self.state == "title":
            self.title()
            if self.how:
                panel(255, 34 + 30 * len(self.how))
                for i, l in enumerate(self.how):
                    text(l, W / 2, 286 + i * 30, 22)
            if self.press and int(self.t * 2.5) % 3:
                text("Press SPACE to play", W / 2, 450, 28, "lime")
            return
        self.show()
        for x, y, _, _, life, color in self.sparks:
            screen.draw.filled_circle((x, y), life / 7, color)
        if self.msg_t > 0 and self.msg and self.state == "play":
            w = min(W - 40, len(self.msg) * 13 + 40)
            rect(W / 2 - w / 2, 62, w, 40, (13, 20, 48)); text(self.msg, W / 2, 82, 26, "gold")
        if self.state != "play":
            lines = self.end_lines()
            panel(110, 150 + 32 * len(lines))
            text("YOU WIN!" if self.state == "win" else "SO CLOSE!", W / 2, 152, 52, "gold" if self.state == "win" else "tomato")
            for i, l in enumerate(lines):
                text(l, W / 2, 200 + i * 32, 25)
            text("Press SPACE to play again", W / 2, 228 + 32 * len(lines), 22, "lime")


# ================================================================ WORLD 1
class CoinDash(Mini):
    name = "Coin Dash"
    how = []

    def title(self):
        # the whole title screen is printed by their Title Screen code
        if not hasattr(self, "tl"):
            self.tl = self.kid.lines("title")
        stars_sky(self.t); rect(0, 420, W, 60, "forestgreen"); pic("hero", 90, 404); pic("slime", 550, 404)
        for i, l in enumerate(self.tl[:5]):
            text(l, W / 2, [110, 190, 240, 280, 310][i], [58, 34, 26, 22, 22][i], ["gold", "white", "skyblue", "white", "white"][i])
        text("Arrow keys: run left and right", W / 2, 340, 20)
        text("Catch coins and chests. Dodge the rocks for 35 seconds!", W / 2, 366, 20)

    def start(self):
        r = self.kid.run("vars")
        self.lives = int(clamp(num((r.ns or {}).get("lives"), 3), 1, 9))
        self.who = str((r.ns or {}).get("player") or self.player)[:14]
        hi = self.kid.lines("hello")
        self.say(hi[0] if hi else "...", 2.5)
        self.hero = Actor("hero", (320, 424)); self.stuff = []; self.coins = 0; self.left = 35.0
        self.next = {"coin": .4, "rock": 1.6, "chest": 6}

    def play(self):
        self.left -= DT
        self.move(self.hero, 6); self.hero.x = clamp(self.hero.x, 18, W - 18)
        self.hero.image = "hero_walk" if (keyboard.left or keyboard.right) and int(self.t * 9) % 2 else "hero"
        for k, gap in (("coin", .55), ("rock", 1.05), ("chest", 9)):
            self.next[k] -= DT
            if self.next[k] <= 0:
                self.next[k] = gap * random.uniform(.7, 1.3)
                self.stuff.append([k, random.randint(30, W - 30), -20, {"coin": 3.6, "rock": 4.4, "chest": 2.8}[k]])
        for s in self.stuff[:]:
            s[2] += s[3]
            if abs(s[1] - self.hero.x) < 30 and abs(s[2] - self.hero.y) < 32:
                self.stuff.remove(s)
                if s[0] == "coin":
                    self.coins += 1; sounds.coin.play(); self.spark(s[1], s[2], n=6)
                elif s[0] == "chest":
                    got = int(clamp(num(self.kid.get("vars-change", "coins")), 0, 999))
                    self.coins += got; self.say(f"Treasure chest! +{got} coins"); sounds.powerup.play(); self.spark(s[1], s[2], n=24)
                elif self.hurt():
                    self.spark(s[1], s[2], "tomato")
            elif s[2] > 450:
                self.stuff.remove(s)
        if self.state == "lose":
            self.final = self.kid.lines("bug-score", score=self.coins)
        elif self.left <= 0:
            bonus = self.lives * 25
            v = self.kid.get("score-math", "score", coins=self.coins, bonus=bonus)
            self.score = num(v); self.final = [f"{self.coins} coins, {bonus} bonus for lives left", f"Your code says the score is {v}"]
            self.win()

    def end_lines(self):
        return self.final[:4]

    def show(self):
        screen.fill("skyblue"); screen.draw.filled_circle((560, 80), 40, "gold"); rect(0, 440, W, 40, "forestgreen")
        for k, x, y, _ in self.stuff:
            chest(x, y) if k == "chest" else pic(k, x, y)
        self.hero_draw(self.hero); text(self.who, self.hero.x, self.hero.y - 32, 17)
        self.draw_hearts(); pic("coin", 512, 24); text(self.coins, 550, 24, 28, "gold"); text(max(0, math.ceil(self.left)), W / 2, 24, 30)


# ================================================================ WORLD 2
ROOMS = [
    ["################", "#......#.......#", "#.o..o.#..o..o.#", "#......#.......#", "#..............D", "#.o..o....o..o.D", "#......#.......#", "#.o..o.#..o..K.#", "#......#.......#", "################"],
    ["################", "#.o....o...o...#", "#..............#", "#..####..####..#", "#.o....o.....o.D", "#..............D", "#..####..####..#", "#.o....o...o...#", "#K...o......o..#", "################"],
    ["################", "#.o...#....o...#", "#.....#........#", "#..o..#..o..o..#", "#.........#....D", "#.........#....D", "#..o..o...#..o.#", "#......#..#....#", "#.o....#o....K.#", "################"],
]


class DungeonDoors(Mini):
    name = "Dungeon Doors"
    how = ["Arrow keys to walk. Watch out for slimes!", "Find the key and 10 coins, then bump the door."]
    T = 40

    def start(self):
        self.health, self.total, self.room = 100, 0, 0
        self.hero = Actor("hero"); self.load()
        self.bonus = 0
        ls = self.kid.lines("weekend", day=self.day)
        if ls:
            self.say(f"{self.day}: {ls[0]}")
            if "bonus" in ls[0].lower():
                self.bonus = 25
        self.status = self.kid.lines("else", health=self.health)

    day = "Monday"

    def load(self):
        self.walls, self.doors, self.gold, self.key_at, self.has_key, self.coins = [], [], [], None, False, 0
        for r, line in enumerate(ROOMS[self.room]):
            for c, ch in enumerate(line):
                x, y = c * self.T, 80 + r * self.T
                if ch == "#": self.walls.append(Rect(x, y, self.T, self.T))
                elif ch == "D": self.doors.append(Rect(x, y, self.T, self.T))
                elif ch == "o": self.gold.append(Actor("coin", (x + 20, y + 20)))
                elif ch == "K": self.key_at = (x + 20, y + 20)
        self.hero.pos = (62, 262)
        self.slimes = [[Actor("slime", (230, 140 + i * 0)) if i == 0 else Actor("slime", (400 + i * 40, 380)) if i == 1 else Actor("bat", (330, 260)), 2.0 + self.room * .5, 0 if i < 2 else 1] for i in range(2 + (self.room > 0))]
        self.bump = 0; self.safe = 1.5

    def blocked(self, a):
        box = Rect(a.x - 13, a.y - 13, 26, 26)
        return any(box.colliderect(w) for w in self.walls)

    def play(self):
        h = self.hero; self.bump -= DT
        for ax, d in (("x", 4 * (bool(keyboard.right) - bool(keyboard.left))), ("y", 4 * (bool(keyboard.down) - bool(keyboard.up)))):
            if d:
                old = getattr(h, ax); setattr(h, ax, old + d)
                box = Rect(h.x - 13, h.y - 13, 26, 26)
                if self.blocked(h): setattr(h, ax, old)
                elif any(box.colliderect(x) for x in self.doors):
                    setattr(h, ax, old)
                    if self.bump <= 0:
                        self.bump = 1.2; self.knock()
                        return
        for c in self.gold[:]:
            if h.distance_to(c) < 26:
                self.gold.remove(c); self.coins += 1; self.total += 1; sounds.coin.play(); self.spark(c.x, c.y, n=6)
        if self.key_at and h.distance_to(self.key_at) < 28:
            self.key_at = None; self.has_key = True; sounds.powerup.play(); self.say("You found the key!")
        for s in self.slimes:
            a, sp, vert = s
            old = a.pos
            if vert: a.y += sp
            else: a.x += sp
            if self.blocked(a) or a.x < 40 or a.x > W - 58 or a.y < 120 or a.y > 440:
                a.pos = old; s[1] = -sp
            if a.distance_to(h) < 28 and self.safe <= 0:
                self.safe = 1.3; self.health = max(0, self.health - 25); sounds.hit.play(); self.spark(h.x, h.y, "tomato")
                self.status = self.kid.lines("else", health=self.health)
                if self.health <= 0:
                    self.lose()

    def knock(self):
        ls = self.kid.lines("and", has_key=self.has_key, coins=self.coins)
        self.say(" / ".join(ls[:2]) or "(your code printed nothing)")
        if any("open" in l.lower() for l in ls):
            sounds.powerup.play(); self.room += 1
            if self.room == len(ROOMS):
                self.score = self.health + self.total + self.bonus
                self.medal = self.kid.lines("elif", score=self.score); self.win()
            else:
                self.load()
        else:
            sounds.hit.play()

    def end_lines(self):
        if self.state == "win":
            return [f"health {self.health} + coins {self.total}" + (f" + bonus {self.bonus}" if self.bonus else "") + f" = {self.score}", "Your medal: " + (", ".join(self.medal) or "(nothing printed)")]
        return [f"You reached room {self.room + 1} of {len(ROOMS)}"]

    def show(self):
        screen.fill((43, 35, 80))
        for w in self.walls:
            rect(w.x, w.y, 39, 39, (107, 74, 58)); rect(w.x + 2, w.y + 2, 35, 15, (140, 100, 80)); rect(w.x + 2, w.y + 20, 35, 16, (125, 88, 70))
        for d in self.doors:
            rect(d.x, d.y, 40, 40, (140, 90, 47)); rect(d.x + 4, d.y, 4, 40, (90, 55, 28)); screen.draw.filled_circle((d.x + 12, d.y + 20), 4, "gold")
        for c in self.gold: c.draw()
        if self.key_at:
            x, y = self.key_at; self.draw_key(x, y + math.sin(self.t * 5) * 3)
        for s in self.slimes: s[0].draw()
        self.hero_draw(self.hero)
        rect(0, 0, W, 78, (13, 20, 48)); screen.blit("heart", (12, 10)); rect(42, 12, 160, 20, (58, 63, 85)); rect(42, 12, 1.6 * self.health, 20, "tomato" if self.health < 30 else "limegreen")
        text(self.status[0] if self.status else "(no message)", 122, 54, 22, "tomato" if self.health < 30 else "lightgreen")
        text(f"Room {self.room + 1} of {len(ROOMS)}", W / 2, 24, 24); pic("coin", 450, 24); text(f"{self.coins}", 482, 24, 28, "gold")
        if self.has_key: self.draw_key(550, 24)
        else: text("no key", 562, 24, 20, "gray")

    def draw_key(self, x, y):
        screen.draw.circle((x - 8, y), 7, "gold", 4); rect(x - 1, y - 2, 18, 4, "gold"); rect(x + 10, y, 4, 9, "gold")


# ================================================================ WORLD 3
class RocketRun(Mini):
    name = "Rocket Run"
    how = ["Pick a level, then tap SPACE to fire your jetpack.", "Fly over and under the blocks. Grab fuel cans!"]
    hearts = 5

    def start(self):
        self.levels = [l for l in self.kid.lines("count")][:10] or ["1"]
        self.phase, self.pick = "choose", 0
        r = self.kid.run("stairs", _quiet=True); seen = []
        for f in r.state.get("frames", []):
            if tuple(f["h"]) not in seen: seen.append(tuple(f["h"]))
        self.stairs = [(x - seen[0][0], y - seen[0][1]) for x, y in seen[:20]] if seen else []
        r = self.kid.run("nested", _quiet=True); p = list(r.state.get("paint", {}))
        mx, my = (min(x for x, _ in p), min(y for _, y in p)) if p else (0, 0)
        self.tiles = [(x - mx, y - my) for x, y in p][:40]

    def key(self, k):
        if self.phase == "choose":
            n = len(self.levels)
            if k == "right": self.pick = (self.pick + 1) % n
            elif k == "left": self.pick = (self.pick - 1) % n
            elif k == "down": self.pick = min(n - 1, self.pick + 5)
            elif k == "up": self.pick = max(0, self.pick - 5)
            elif k in ("space", "return"):
                self.phase = "count"; self.count = self.kid.lines("bug-countdown"); self.ct = 0.0
                self.kid.note("nested", "building the obstacles", f"{len(self.tiles)} blocks each"); self.kid.note("stairs", "placing the coins", f"{len(self.stairs)} in a staircase")
        elif self.phase == "fly" and k in ("space", "up"):
            if self.boosts > 0:
                self.boosts -= 1; self.vy = -4.7; sounds.jump.play(); self.flame = 10
            else:
                self.say("Out of fuel! Land to refill.", 1)

    def launch(self):
        self.phase = "fly"
        self.tank = int(clamp(num(self.kid.get("while", "jumps", fuel=100, jumps=0)), 0, 30)); self.boosts = self.tank
        self.say(f"Your loop says: {self.tank} boosts per tank")
        self.speed = 3.2 + self.pick * .3; self.hero = Actor("hero", (130, 300)); self.vy = -3; self.x = 0; self.flame = 20; self.coins = 0; self.refill = 0
        self.length = 6200; self.blocks, self.gold, self.cans = [], [], []
        s = 22; tall = (max([y for _, y in self.tiles] or [0]) + 1) * s
        for i in range(9):
            x = 800 + i * 600; high = i % 3 == 1; y = 60 if high else clamp(H - 44 - tall - (i % 2) * 70, 60, 420)
            self.blocks += [Rect(x + a * s, y + b * s, s - 1, s - 1) for a, b in self.tiles]
            self.gold += [Actor("coin", (x + 220 + a * 26, clamp((330 if i % 2 else 380) + b * 26, 60, 420))) for a, b in self.stairs]
            self.cans.append([x + 450, 150 + (i * 97) % 200])

    def play(self):
        if self.phase == "count":
            before = int(self.ct / .42); self.ct += DT; now = int(self.ct / .42)
            if now != before and now < len(self.count): sounds.coin.play()
            if now >= len(self.count) + 1: self.launch()
            return
        if self.phase != "fly": return
        h = self.hero; self.x += self.speed; self.flame -= 1
        self.vy = min(self.vy + .22, 7); h.y += self.vy
        if h.top < 0: h.top = 0; self.vy = 0
        if h.bottom >= 440:
            h.bottom = 440; self.vy = 0; self.refill += DT
            if self.refill > .3 and self.boosts < self.tank: self.refill = 0; self.boosts += 1
        box = Rect(self.x + h.x - 11, h.y - 13, 22, 26)
        if self.safe <= 0 and any(box.colliderect(b) for b in self.blocks if abs(b.x - box.x) < 120):
            self.hurt(); self.spark(h.x, h.y, "tomato")
        for c in self.gold[:]:
            if abs(c.x - box.centerx) < 26 and abs(c.y - h.y) < 28:
                self.gold.remove(c); self.coins += 1; sounds.coin.play()
        for c in self.cans[:]:
            if abs(c[0] - box.centerx) < 30 and abs(c[1] - h.y) < 36:
                self.cans.remove(c); self.boosts = self.tank; sounds.powerup.play(); self.spark(h.x, h.y, "lime")
        if self.x > self.length:
            self.score = self.coins * 10 + self.lives * 50; self.win()

    def end_lines(self):
        return [f"Level {self.levels[self.pick]}: {self.coins} coins, score {self.score}"] if self.state == "win" else [f"You flew {int(100 * self.x / self.length)}% of the way"]

    def show(self):
        if self.phase == "choose":
            stars_sky(self.t); text("CHOOSE A LEVEL", W / 2, 80, 42, "gold")
            for i, l in enumerate(self.levels):
                x, y = 140 + i % 5 * 90, 180 + i // 5 * 100; on = i == self.pick
                rect(x - 36, y - 36, 72, 72, "gold" if on else "white"); rect(x - 32, y - 32, 64, 64, "royalblue" if not on else "darkorange"); text(l, x, y, 32)
            text("Arrow keys to choose, SPACE to go. Higher is faster!", W / 2, 390, 22); return
        if self.phase == "count":
            stars_sky(self.t); rect(0, 420, W, 60, (58, 63, 85)); i = int(self.ct / .42)
            last = i >= len(self.count) - 1; pic("ship", W / 2 + (random.randint(-2, 2)), 390 - (max(0, self.ct - .42 * (len(self.count) - 1)) ** 2 * 700))
            text(self.count[min(i, len(self.count) - 1)] if self.count else "(nothing printed)", W / 2, 180, 80, "gold" if last else "white"); return
        q = self.x / self.length; screen.fill((int(90 - 70 * q), int(170 - 130 * q), int(235 - 150 * q)))
        for i in range(6):
            x = (i * 150 - self.x * .4) % 800 - 80; rect(x, 70 + i * 43 % 190, 80, 18, (200, 225, 245))
        rect(0, 440, W, 40, "forestgreen")
        for b in self.blocks:
            if -30 < b.x - self.x < W: rect(b.x - self.x, b.y, 21, 21, "royalblue"); rect(b.x - self.x + 2, b.y + 2, 17, 5, "cornflowerblue")
        for c in self.gold:
            if -30 < c.x - self.x < W + 30: pic("coin", c.x - self.x, c.y)
        for x, y in self.cans:
            if -30 < x - self.x < W + 30: rect(x - self.x - 13, y - 15, 26, 32, "crimson"); rect(x - self.x - 6, y - 21, 14, 6, "darkred"); text("F", x - self.x, y + 1, 24)
        f = self.length + 130 - self.x
        if f < W + 40: pic("flag", f, 424)
        h = self.hero
        if self.flame > 0: screen.draw.filled_circle((h.x - 8, h.y + 22), 8, "orange"); screen.draw.filled_circle((h.x + 8, h.y + 22), 8, "orange")
        rect(h.x - 17, h.y - 2, 7, 18, "gray"); rect(h.x + 10, h.y - 2, 7, 18, "gray"); self.hero_draw(h)
        self.draw_hearts(); text("FUEL", 210, 24, 18)
        for i in range(min(self.tank, 14)): rect(240 + i * 15, 14, 12, 20, "lime" if i < self.boosts else (50, 55, 75))
        pic("coin", 520, 24); text(self.coins, 556, 24, 28, "gold"); rect(0, 474, W * q, 6, "gold")


# ================================================================ WORLD 4
class SlimeBattle(Mini):
    name = "Slime Battle"
    how = ["Up and down to change lanes, SPACE to shoot.", "Beat Rex's score of 150 before time runs out!"]
    LANES = [140, 220, 300, 380]
    RIVAL = 150

    def start(self):
        self.kid.call("params", "greet", self.player)
        self.say(self.kid.printed[0] if getattr(self.kid, "printed", None) else "...", 2.5)
        self.hp, self.lane, self.shots, self.foes, self.left, self.cool, self.next, self.double, self.star = 100, 1, [], [], 40.0, 0, 1.0, 0, None
        self.star_t = 8; self.wall = []
        r = self.kid.run("boss4", _quiet=True)
        if not r.error:
            keep = stage.P; stage._reset(); stage.S["hero"] = [1, 1]
            self.kid.call("boss4", "square", "purple", 3); stage.P = keep
            p = dict(stage.S["paint"])
            if p:
                mx, my = min(x for x, _ in p), min(y for _, y in p)
                for top in (0, 2):
                    self.wall += [[150 + (x - mx) * 24, self.LANES[top] - 32 + (y - my) * 24, c] for (x, y), c in list(p.items())[:30]]

    def key(self, k):
        if k == "up": self.lane = max(0, self.lane - 1)
        elif k == "down": self.lane = min(3, self.lane + 1)

    def hit(self, dmg):
        new = self.kid.call("take-hit", "take_hit", self.hp, dmg); sounds.hit.play(); self.spark(70, self.LANES[self.lane], "tomato")
        if is_num(new): self.hp = new
        else: self.say("take_hit didn't return a number!")
        if self.hp <= 0: self.lose()

    def play(self):
        self.left -= DT; self.cool -= 1; self.next -= DT; self.double -= DT; self.star_t -= DT
        y = self.LANES[self.lane]
        if keyboard.space and self.cool <= 0:
            self.cool = 15; self.shots.append([95, self.lane]); sounds.laser.play()
        if self.next <= 0:
            self.next = max(.55, 1.25 - (40 - self.left) * .018) * random.uniform(.8, 1.2)
            bat = random.random() < .25; self.foes.append([W + 20, random.randrange(4), bat, 2.6 if bat else 1.7])
        if self.star_t <= 0 and not self.star: self.star = [W, random.randrange(4)]; self.star_t = 12
        if self.star:
            self.star[0] -= 3
            if abs(self.star[0] - 70) < 30 and self.star[1] == self.lane:
                self.star = None; self.double = 7; sounds.powerup.play(); self.say("DOUBLE POINTS!", 1.5)
            elif self.star[0] < -20: self.star = None
        for s in self.shots: s[0] += 11
        for f in self.foes[:]:
            f[0] -= f[3]; fy = self.LANES[f[1]]
            hit = next((s for s in self.shots if s[1] == f[1] and abs(s[0] - f[0]) < 22), None)
            tile = next((w for w in self.wall if abs(w[0] + 12 - f[0]) < 20 and abs(w[1] + 12 - fy) < 26), None)
            if hit:
                self.shots.remove(hit); self.foes.remove(f); pts = 10
                if self.double > 0:
                    v = self.kid.call("return", "double_points", 10); pts = v if is_num(v) else 0
                self.score += pts; self.spark(f[0], fy, "lime"); sounds.explode.play()
            elif tile: self.wall.remove(tile); self.foes.remove(f); self.spark(f[0], fy, "violet"); sounds.hit.play()
            elif abs(f[0] - 70) < 26 and f[1] == self.lane: self.foes.remove(f); self.hit(20)
            elif f[0] < 10: self.foes.remove(f); self.hit(10)
        self.shots = [s for s in self.shots if s[0] < W + 20]
        if self.left <= 0 and self.state == "play":
            self.best = self.kid.call("bigger", "bigger", self.score, self.RIVAL)
            if self.best == self.score:
                self.kid.call("def", "cheer"); self.cheer = getattr(self.kid, "printed", []); self.win()
            else: self.lose()

    def end_lines(self):
        if self.hp <= 0: return [f"The slimes got you. Score: {self.score}"]
        out = [f"You {self.score}, Rex {self.RIVAL}", f"bigger() says the winner has {getattr(self, 'best', '?')}"]
        return out + ([" ".join([self.cheer[0]] * 3)] if self.state == "win" and self.cheer else [])

    def show(self):
        screen.fill((58, 42, 102))
        for i, y in enumerate(self.LANES): rect(0, y - 36, W, 72, (72, 54, 122) if i % 2 else (82, 62, 136))
        rect(0, 420, W, 60, "forestgreen")
        for x, y, c in self.wall: rect(x, y, 22, 22, c)
        for x, l in self.shots: rect(x - 10, self.LANES[l] - 3, 20, 6, "tomato"); rect(x - 7, self.LANES[l] - 1, 14, 2, "white")
        for x, l, bat, _ in self.foes: pic("bat" if bat else "slime", x, self.LANES[l] + (math.sin(self.t * 8 + x / 30) * 5 if bat else 0))
        if self.star: pic("star", self.star[0], self.LANES[self.star[1]]); text("x2", self.star[0], self.LANES[self.star[1]] + 22, 20, "gold")
        pic("hero", 70, self.LANES[self.lane]); 
        if self.double > 0: screen.draw.circle((70, self.LANES[self.lane]), 26, "gold", 3)
        rect(0, 0, W, 58, (13, 20, 48)); screen.blit("heart", (12, 16)); rect(42, 18, 150, 22, (58, 63, 85)); rect(42, 18, 1.5 * clamp(self.hp, 0, 100), 22, "tomato" if self.hp < 30 else "limegreen"); text(self.hp, 117, 30, 20)
        text(math.ceil(max(0, self.left)), W / 2, 29, 32); text(f"You {self.score}", 445, 29, 26, "gold"); text(f"Rex {self.RIVAL}", 565, 29, 26, "tomato")


# ================================================================ WORLD 5
class TreasureTrader(Mini):
    name = "Treasure Trader"
    how = ["Arrow keys to grab money bags. Dodge the bats!", "Then spend your gold in the shop. 3 rounds."]

    def start(self):
        self.stats = {"name": self.player, "level": 1, "hp": 100}
        self.gold, self.round, self.items, self.scores = 0, 0, [], []
        r = self.kid.run("rainbow", _quiet=True); self.colors = list(r.state.get("paint", {}).values()) or ["#ffffff"]
        self.kid.note("rainbow", "painting your trail", f"{len(self.colors)} colors", r.error)
        self.hero = Actor("hero", (320, 260)); self.go()

    def go(self):
        self.phase, self.left, self.bags, self.trail, self.hero.pos = "grab", 18.0, [], [], (320, 260)
        self.safe = 1.5; self.on = [self.spot() for _ in range(3)]
        self.bats = [[Actor("bat", (60 + i * 260, 110)), random.choice((-1, 1)) * (2.2 + self.round * .4), 2 + self.round * .4] for i in range(2 + self.round)]

    def spot(self):
        return [random.randint(40, W - 40), random.randint(110, 440), random.randint(3, 15)]

    def play(self):
        if self.phase != "grab": return
        self.left -= DT; h = self.hero; self.move(h, 5, True); h.x = clamp(h.x, 16, W - 16); h.y = clamp(h.y, 80, H - 16)
        if keyboard.left or keyboard.right or keyboard.up or keyboard.down:
            self.trail = (self.trail + [h.pos])[-60:]
        elif self.trail: self.trail.pop(0)
        for b in self.on:
            if h.distance_to(b[:2]) < 32:
                self.bags.append(b[2]); sounds.coin.play(); self.spark(b[0], b[1], n=8); b[:] = self.spot()
        for b in self.bats[:]:
            a = b[0]; a.x += b[1]; a.y += b[2]
            if a.left < 0 or a.right > W: b[1] = -b[1]; a.x = clamp(a.x, 16, W - 16)
            if a.top < 66 or a.bottom > H: b[2] = -b[2]; a.y = clamp(a.y, 82, H - 16)
            if a.distance_to(h) < 28 and self.safe <= 0:
                if "sword" in self.items: self.bats.remove(b); self.spark(a.x, a.y, "violet", 20); sounds.explode.play(); self.safe = .3; continue
                self.stats["hp"] = num(self.stats.get("hp")) - (10 if "shield" in self.items else 20); self.safe = 1.2; sounds.hit.play(); self.spark(h.x, h.y, "tomato")
                if self.stats["hp"] <= 0: self.stats["hp"] = 0; self.lose(); return
        if self.left <= 0: self.bank()

    def bank(self):
        v = self.kid.get("coin-count", "total", bags=self.bags); got = int(clamp(num(v), 0, 99999))
        self.got, self.gold = v, self.gold + got; self.scores.append(got); self.round += 1
        if self.round == 3:
            self.best = self.kid.get("high-score", "best", scores=self.scores); self.score = sum(self.scores); self.win(); return
        p = self.kid.get("dicts", "player", player=self.stats)
        self.up = isinstance(p, dict) and p.get("level") != self.stats["level"]
        if isinstance(p, dict) and is_num(p.get("hp")): self.stats = dict(p)
        self.phase, self.cart, self.pick, self.t_shop = "shop", [], 0, self.t; sounds.powerup.play()
        pr = self.kid.get("cart", "prices", cart=[]); self.prices = {str(k): v for k, v in pr.items() if is_num(v)} if isinstance(pr, dict) else {}
        self.price = 0

    def key(self, k):
        if self.phase != "shop" or self.t - self.t_shop < .6: return
        names = list(self.prices)
        if k == "left" and names: self.pick = (self.pick - 1) % len(names)
        elif k == "right" and names: self.pick = (self.pick + 1) % len(names)
        elif k == "up" and names and len(self.cart) < 6:
            self.cart.append(names[self.pick]); self.price = self.kid.get("cart", "total", cart=self.cart); sounds.coin.play()
        elif k == "down" and self.cart:
            self.cart.pop(); self.price = self.kid.get("cart", "total", cart=self.cart)
        elif k in ("space", "return"):
            cost = num(self.price, None) if self.cart else 0
            if cost is None: self.say("Your cart code didn't make a total!"); return
            if cost > self.gold: self.say(f"That costs {cost}. You have {self.gold}."); sounds.hit.play(); return
            self.gold -= cost
            for i in self.cart:
                if "potion" in i: self.stats["hp"] = num(self.stats.get("hp")) + 30
                else: self.items.append(i)
            self.go()

    def end_lines(self):
        return [f"Rounds: {', '.join(map(str, self.scores))}", f"Your code says your best round was {self.best}"] if self.state == "win" else [f"You made it to round {self.round + 1} of 3"]

    def item(self, n, x, y):
        if "sword" in n: rect(x - 3, y - 22, 6, 30, "lightgray"); rect(x - 11, y + 8, 22, 5, "gold"); rect(x - 2, y + 13, 5, 10, "saddlebrown")
        elif "shield" in n: screen.draw.filled_circle((x, y), 20, "slategray"); screen.draw.filled_circle((x, y), 15, "tomato"); screen.draw.filled_circle((x, y), 6, "white")
        elif "potion" in n: rect(x - 6, y - 20, 12, 14, "white"); screen.draw.filled_circle((x, y + 4), 15, "white"); screen.draw.filled_circle((x, y + 5), 12, "hotpink")
        else: rect(x - 15, y - 15, 30, 30, "mediumpurple"); text(n[:1].upper(), x, y, 24)

    def show(self):
        if self.phase == "shop" and self.state == "play":
            screen.fill((74, 47, 30)); text(f"Round {self.round}: your code counted {self.got} gold", W / 2, 128, 24, "lightgreen")
            text(f"LEVEL UP! You are level {self.stats.get('level')} with {self.stats.get('hp')} hp" if self.up else "No level up this time", W / 2, 158, 22, "gold")
            tips = {"sword": "beats bats", "shield": "half damage", "potion": "+30 hp"}
            for i, (n, v) in enumerate(list(self.prices.items())[:5]):
                x = W / 2 + (i - (min(5, len(self.prices)) - 1) / 2) * 118; on = i == self.pick
                rect(x - 52, 190, 104, 116, "gold" if on else (120, 80, 50)); rect(x - 48, 194, 96, 108, (20, 24, 52)); self.item(n, x, 228); text(n, x, 262, 18); text(f"{v} gold", x, 280, 17, "gold"); text(tips.get(n, "?"), x, 296, 14, "skyblue")
            text("Cart: " + (", ".join(self.cart) or "empty"), W / 2, 338, 22); text(f"Total: {self.price if self.cart else 0}", W / 2, 370, 32, "lime")
            text("Left/right: look    Up: add    Down: take out", W / 2, 416, 20); text("SPACE: pay and start the next round", W / 2, 444, 22, "lime")
            rect(0, 0, W, 58, (13, 20, 48)); pic("coin", 30, 29); text(f"{self.gold} gold", 100, 29, 26, "gold"); text("PIXEL'S SHOP", W / 2, 29, 32); return
        screen.fill((43, 52, 92))
        for i, (x, y) in enumerate(self.trail): screen.draw.filled_circle((x, y + 10), 7, self.colors[i // 8 % len(self.colors)])
        for x, y, n in self.on: screen.draw.filled_circle((x, y), 17, "saddlebrown"); rect(x - 7, y - 22, 14, 8, "peru"); text(n, x, y + 1, 21)
        for b in self.bats: b[0].draw()
        if "shield" in self.items: screen.draw.circle(self.hero.pos, 25, "tomato", 3)
        self.hero_draw(self.hero)
        if "sword" in self.items: self.item("sword", self.hero.x + 22, self.hero.y)
        rect(0, 0, W, 58, (13, 20, 48)); screen.blit("heart", (12, 16)); text(self.stats.get("hp"), 66, 29, 26); text(f"Round {min(3, self.round + 1)}", 170, 29, 22); text(math.ceil(max(0, self.left)), W / 2, 29, 32)
        text(f"bags: {len(self.bags)}", 450, 29, 24, "peachpuff"); pic("coin", 535, 29); text(self.gold, 580, 29, 26, "gold")


# ================================================================ WORLD 6
class SkyHopper(Mini):
    name = "Sky Hopper"
    press = False
    how = []

    def title(self):
        self.kid.picture("pz-hello")
        rect(0, 418, W, 62, (13, 20, 48)); text("Arrow keys to run, up to jump. Get 15 coins, hop over slimes!", W / 2, 434, 19)

    def draw(self):
        super().draw()
        if self.state == "title": rect(0, 446, W, 34, (13, 20, 48)); text("Press SPACE to play", W / 2, 462, 24, "lime")

    def start(self):
        self.hero = Actor("hero", (320, 424)); self.vy, self.coins, self.gold, self.foes, self.next, self.nc = 0, 0, [], [], 2.0, .5
        r = self.kid.run("pz-jump", _quiet=True); keep = stage.P; self.jump = 0
        if not r.error:
            try:
                r.ns["hero"].bottom = r.ns.get("GROUND", 440); r.ns["vy"] = 0; stage.frame(r, held=["up"]); self.jump = clamp(num(r.ns.get("vy")) - .5, -22, 0)
            except Exception: pass
            finally: stage.P = keep
        if self.jump > -1: self.jump = 0
        self.kid.note("pz-jump", "checking your jump", f"jump power {self.jump:g}", r.error)
        self.kid.note("pz-shapes", "painting the world", "your scenery is the background")

    def play(self):
        h = self.hero; self.move(h, 5); h.x = clamp(h.x, 16, W - 16)
        if keyboard.up and h.bottom >= 440 and self.jump: self.vy = self.jump; sounds.jump.play(); self.kid.note("pz-jump", "up arrow pressed", f"vy = {self.jump:g}")
        self.vy += .5; h.y += self.vy
        if h.bottom >= 440: h.bottom = 440; self.vy = 0
        h.image = "hero_jump" if h.bottom < 440 else "hero_walk" if (keyboard.left or keyboard.right) and int(self.t * 9) % 2 else "hero"
        self.next -= DT; self.nc -= DT
        if self.next <= 0:
            self.next = random.uniform(1.3, 2.4); d = random.choice((-1, 1)); self.foes.append([Actor("slime", (-20 if d > 0 else W + 20, 424)), d * (2.6 + self.coins * .1)])
        if self.nc <= 0 and len(self.gold) < 4: self.nc = 1; self.gold.append(Actor("coin", (random.randint(40, 600), random.choice((300, 330, 360, 415)))))
        for c in self.gold[:]:
            if h.colliderect(c):
                self.gold.remove(c); self.coins += 1; self.score = self.coins * 10; sounds.coin.play(); self.spark(c.x, c.y)
                if self.coins >= 15: self.score += self.lives * 50; self.win()
        for f in self.foes[:]:
            f[0].x += f[1]
            if f[0].distance_to(h) < 26:
                if self.vy > 1 and h.y < f[0].y - 8: self.foes.remove(f); self.vy = -8; self.score += 20; self.spark(f[0].x, f[0].y, "lime", 20); sounds.explode.play()
                elif self.hurt(): self.spark(h.x, h.y, "tomato")
            elif not -60 < f[0].x < W + 60: self.foes.remove(f)

    def end_lines(self): return [f"{self.coins} coins, score {self.score}"]

    def show(self):
        self.kid.picture("pz-shapes"); rect(0, 440, W, 40, "darkgreen")
        for c in self.gold: c.draw()
        for f in self.foes: f[0].draw()
        self.hero_draw(self.hero); self.draw_hearts(); pic("coin", 540, 24); text(f"{self.coins}/15", 594, 24, 28, "gold")


# ================================================================ WORLD 7
class MonsterArena(Mini):
    name = "Monster Arena"
    how = ["Arrow keys to fly, hold SPACE to shoot.", "Every monster is an object from YOUR classes."]
    hearts = 5
    NAMES = ["Zog", "Blip", "Grum", "Fizz", "Munk", "Odo", "Pip"]

    def start(self):
        self.ship = Actor("ship", (320, 440)); self.shots, self.foes, self.rocks, self.wave, self.cool, self.boss = [], [], [], 0, 0, None
        self.Monster, self.Boss = self.kid.ns("cls-methods").get("Monster"), self.kid.ns("cls-inherit").get("Boss")
        self.Enemy, self.Bullet = self.kid.ns("cls-enemies").get("Enemy"), self.kid.ns("cls-bullets").get("Bullet"); self.next_wave()

    def next_wave(self):
        self.wave += 1; K = self.kid
        if self.wave <= 2:
            for i in range(3 + self.wave * 2):
                n, hp = self.NAMES[i % 7], 10 + self.wave * 10
                m = K.do("cls-methods", f'Monster("{n}", {hp})', self.Monster, n, hp); e = K.do("cls-enemies", f"Enemy(x, y, speed)", self.Enemy, 60 + i * 80, 80 + i % 3 * 50, random.choice((-1, 1)) * random.uniform(2, 3.5))
                if m is not None and isinstance(getattr(e, "actor", None), Actor): self.foes.append([e, m, hp])
            self.say(f"Wave {self.wave}!")
            if not self.foes: self.say("No monsters! Check your classes.", 5)
        else:
            b = K.do("cls-inherit", 'Boss("Dragon")', self.Boss, "Dragon")
            if b is None: self.win(); return
            self.boss = b; self.bx = 320; self.say("BOSS: Dragon!"); sounds.explode.play()

    def play(self):
        K, s = self.kid, self.ship; self.move(s, 6); s.x = clamp(s.x, 18, W - 18); self.cool -= 1
        if keyboard.space and self.cool <= 0:
            self.cool = 12; b = K.do("cls-bullets", "Bullet(ship.x, ship.top)", self.Bullet, s.x, s.top); sounds.laser.play()
            if isinstance(getattr(b, "actor", None), Actor): self.shots.append(b)
        for b in self.shots: K.do("cls-bullets", "bullet.update()", b.update, quiet=True)
        self.shots = [b for b in self.shots if not getattr(b, "dead", False)][-40:]
        for f in self.foes[:]:
            e, m, full = f; K.do("cls-enemies", "enemy.update()", e.update, quiet=True); a = e.actor; a.y += .3 + self.wave * .1
            for b in self.shots[:]:
                if a.colliderect(b.actor):
                    self.shots.remove(b); n = getattr(m, "name", "?"); K.do("cls-methods", f"{n}.hit(10)", m.hit, 10); alive = K.do("cls-methods", "is_alive()", m.is_alive, quiet=True)
                    self.spark(b.actor.x, b.actor.y, "orange", 6); sounds.hit.play()
                    if alive is False:
                        K.note("cls-methods", f"{n}.is_alive()", "returned False"); self.foes.remove(f); self.score += 50; self.spark(a.x, a.y, "lime", 22); sounds.explode.play()
                    break
            if f in self.foes and (a.y > 410 or a.colliderect(s)):
                self.foes.remove(f); self.hurt(); self.spark(a.x, a.y, "tomato")
        if self.boss and self.state == "play":
            self.bx = 320 + math.sin(self.t * 1.1) * 220
            if random.random() < .03: self.rocks.append(Actor("rock", (self.bx, 170)))
            for b in self.shots[:]:
                if abs(b.actor.x - self.bx) < 60 and b.actor.y < 165:
                    self.shots.remove(b); K.do("cls-inherit", "dragon.hit(20)", self.boss.hit, 20); self.kid.events[-1]["out"] = f"shield {num(getattr(self.boss, 'shield', 0))}, hp {num(getattr(self.boss, 'hp', 0))}"
                    self.spark(b.actor.x, b.actor.y, "deepskyblue" if num(getattr(self.boss, "shield", 0)) > 0 else "orange", 8); sounds.hit.play()
                    if num(getattr(self.boss, "hp", 0)) <= 0: self.score += 500 + self.lives * 50; self.spark(self.bx, 110, "gold", 60); sounds.explode.play(); self.win(); return
        for r in self.rocks[:]:
            r.y += 4.5
            if r.distance_to(s) < 28: self.rocks.remove(r); self.hurt(); self.spark(s.x, s.y, "tomato")
            elif r.y > H + 20: self.rocks.remove(r)
        if self.state == "play" and not self.foes and not self.boss and self.t > 1: self.next_wave()

    def end_lines(self): return [f"Score: {self.score}"] + (["Your Boss class made a real boss fight!"] if self.state == "win" else [f"You reached wave {self.wave}"])

    def show(self):
        stars_sky(self.t)
        for b in self.shots: self.kid.do("cls-bullets", "bullet.draw()", b.draw, quiet=True)
        for e, m, full in self.foes:
            self.kid.do("cls-enemies", "enemy.draw()", e.draw, quiet=True); a = e.actor; hp = num(getattr(m, "hp", 0)); rect(a.x - 18, a.y - 26, 36, 5, "maroon"); rect(a.x - 18, a.y - 26, 36 * clamp(hp / full, 0, 1), 5, "lime"); text(getattr(m, "name", "?"), a.x, a.y - 36, 15)
        if self.boss and self.state == "play":
            sh, hp = num(getattr(self.boss, "shield", 0)), num(getattr(self.boss, "hp", 0))
            if sh > 0: screen.draw.circle((self.bx, 115), 62, "deepskyblue", 5)
            stage.P["cmds"].append(["img", "bat", self.bx - 52, 63, 104, 104, 0.0]); rect(120, 52, 400, 9, (50, 55, 75)); rect(120, 52, 400 * clamp(hp / 500, 0, 1), 9, "tomato"); rect(120, 43, 400 * clamp(sh / 100, 0, 1), 7, "deepskyblue")
        for r in self.rocks: r.draw()
        self.hero_draw(self.ship); self.draw_hearts(); text(f"Wave {self.wave}" if self.wave < 3 else getattr(self.boss, "name", "Boss"), W / 2, 22, 24); text(self.score, 590, 24, 26, "gold")


# ================================================================ WORLD 8
class BigAdventure(Mini):
    name = "Pixel's Big Adventure"
    how = ["Arrow keys to run, up to jump. Land on slimes to pop them!", "Get coins to open the door. YOUR maps are the levels."]
    hearts = 5

    def start(self):
        one, many = self.kid.ns("tilemap").get("LEVEL"), self.kid.ns("platformer").get("LEVELS")
        ok = lambda m: isinstance(m, (list, tuple)) and len(m) > 2 and all(isinstance(l, str) for l in m)
        self.maps = [("tilemap", m) for m in [one] if ok(m)] + [("platformer", m) for m in (many if isinstance(many, (list, tuple)) else []) if ok(m)][:8]
        self.n, self.coins = 0, 0; self.P = self.kid.ns("particles")
        if not self.maps: self.say("No maps found in your code!"); self.lose(); return
        self.load()

    def load(self):
        id, m = self.maps[self.n]; self.walls, self.gold, self.slimes, self.door, home = [], [], [], None, None
        for r, line in enumerate(m[:15]):
            for c, ch in enumerate(line[:20]):
                x, y = c * 32 + 16, r * 32 + 16
                if ch == "#": self.walls.append(Rect(x - 16, y - 16, 32, 32))
                elif ch == "o": self.gold.append(Actor("coin", (x, y)))
                elif ch == "D": self.door = (x, y)
                elif ch == "P": home = (x, y)
                elif ch == "S": self.slimes.append([Actor("slime", (x, y)), 1.2])
        solid = lambda c, r: r >= len(m) or not 0 <= c < len(m[r]) or m[r][c] == "#"
        floor = [(c, r) for r in range(len(m[:15]) - 1) for c in range(len(m[r][:20])) if not solid(c, r) and solid(c, r + 1)]
        low = [f for f in floor if f[1] == max(r for _, r in floor)] if floor else [(1, 1)]
        at = lambda f: (f[0] * 32 + 16, f[1] * 32 + 16)
        home = home or at(low[0]); self.door = self.door or at(low[-1]); self.home = home
        if not self.slimes:  # no S in the map: the game adds a few
            far = [f for f in floor if abs(at(f)[0] - home[0]) > 150 and abs(at(f)[0] - self.door[0]) > 60]
            for i in range(min(2 + self.n, 4)):
                if far: f = far[(i * 7 + 3) % len(far)]; self.slimes.append([Actor("slime", at(f)), 1.2])
        self.need = (len(self.gold) + 1) // 2; self.hero = Actor("hero", home); self.vy = 0; self.ground = False; self.safe = 1.2
        self.kid.note(id, f"building level {self.n + 1}", f"{len(self.walls)} blocks, {len(self.gold)} coins"); self.say(f"Level {self.n + 1}: get {self.need} coins")

    def boom(self, x, y):
        f = self.P.get("explode")
        if callable(f): self.kid.do("particles", f"explode({int(x)}, {int(y)})", f, x, y)

    def hits(self, a): 
        b = Rect(a.x - 12, a.y - 16, 24, 32); return next((w for w in self.walls if b.colliderect(w)), None)

    def play(self):
        h = self.hero; dx = 4 * (bool(keyboard.right) - bool(keyboard.left)); h.x += dx
        if dx and self.hits(h): h.x -= dx
        if keyboard.up and self.ground: self.vy = -13.2; sounds.jump.play()
        self.vy = min(self.vy + .5, 12); h.y += self.vy; self.ground = False; w = self.hits(h)
        if w:
            if self.vy > 0: h.bottom = w.top; self.ground = True
            else: h.top = w.bottom
            self.vy = 0
        h.image = "hero_jump" if not self.ground else "hero_walk" if dx and int(self.t * 9) % 2 else "hero"
        if h.y > H + 60: h.pos = self.home; self.safe = 0; self.hurt()
        for c in self.gold[:]:
            if h.colliderect(c): self.gold.remove(c); self.coins += 1; self.need -= 1; self.score += 10; sounds.coin.play(); self.spark(c.x, c.y, n=8)
        for s in self.slimes[:]:
            a, v = s; a.x += v
            foot = Rect(a.x + (12 if v > 0 else -16), a.y + 18, 4, 6)
            if self.hits(a) or not any(foot.colliderect(w) for w in self.walls): a.x -= v; s[1] = -v
            if a.distance_to(h) < 27:
                if self.vy > 1 and h.y < a.y - 6 or (self.ground and h.y < a.y - 16): self.slimes.remove(s); self.vy = -8; self.score += 25; self.boom(a.x, a.y)
                elif self.safe <= 0: self.boom(h.x, h.y); self.hurt(); h.pos = self.home; self.vy = 0
        if self.need <= 0 and h.distance_to(self.door) < 24:
            self.n += 1
            if self.n >= len(self.maps): self.score += self.lives * 50; self.boom(h.x, h.y); self.win()
            else: sounds.powerup.play(); self.load()

    def update(self):
        super().update()
        if self.state != "title" and callable(self.P.get("update") if hasattr(self, "P") else None): self.kid.do("particles", "update()", self.P["update"], quiet=True)

    def end_lines(self): return [f"{self.coins} coins, score {self.score}"] + ([f"You beat all {len(self.maps)} of your own levels!"] if self.state == "win" else [])

    def show(self):
        screen.fill("skyblue")
        if not getattr(self, "maps", None): return
        for w in self.walls: screen.blit("block", w.topleft)
        pic("door", *self.door)
        if self.need > 0: rect(self.door[0] - 9, self.door[1] - 6, 18, 14, "gold"); screen.draw.circle((self.door[0], self.door[1] - 6), 7, "gold", 3)
        for c in self.gold: c.draw()
        for s in self.slimes: s[0].draw()
        self.hero_draw(self.hero)
        for p in list(self.P.get("particles") or [])[:200]:
            if hasattr(p, "draw"): self.kid.do("particles", "particle.draw()", p.draw, quiet=True)
        rect(0, 0, W, 34, (13, 20, 48)); self.draw_hearts(8, 5); text(f"Level {min(self.n + 1, len(self.maps))} of {len(self.maps)}", W / 2, 17, 22); text("Door open!" if self.need <= 0 else f"{self.need} coin{'' if self.need == 1 else 's'} to go", 550, 17, 20, "lime" if self.need <= 0 else "gold")


# ================================================================ WORLD 9
class CrystalMaze(Mini):
    name = "Crystal Maze 3D"
    how = ["Up and down to walk, left and right to turn.", "Find all 6 crystals. A bat is hunting you!"]
    F = 300

    def start(self):
        self.C = self.kid.ns("ray-cast"); m = None
        if "final-boss" in self.kid.parts:
            m = self.kid.ns("final-boss").get("MAP")
        src = "final-boss" if isinstance(m, list) and len(m) > 4 else "ray-cast"
        if src == "ray-cast": m = self.C.get("MAP")
        if not isinstance(m, list) or len(m) < 4: m = ["########", "#......#", "#.##.#.#", "#......#", "########"]
        m = [str(l) for l in m]; w = max(map(len, m)); m = [l.ljust(w, "#") for l in m]
        edge = lambda r, c: r in (0, len(m) - 1) or c in (0, w - 1)
        self.map = ["".join("#" if ch in "#E" or edge(r, c) else "." for c, ch in enumerate(l)) for r, l in enumerate(m)]; self.C["MAP"] = self.map
        # every open spot you can really walk to, with how many steps away it is
        first = next(((c, r) for r, l in enumerate(self.map) for c, ch in enumerate(l) if ch == "."), (1, 1)); far = {first: 0}; todo = [first]
        for c, r in todo:
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (c + a, r + b)
                if q not in far and self.map[q[1]][q[0]] == ".": far[q] = far[(c, r)] + 1; todo.append(q)
        self.kid.note(src, "building the maze", f"{len(todo)} open squares")
        self.home = first; self.x, self.y, self.a = first[0] + .5, first[1] + .5, 0.0
        for a in (0, math.pi / 2):
            if self.map[int(self.y + math.sin(a))][int(self.x + math.cos(a))] == ".": self.a = a; break
        n = min(6, max(1, len(todo) - 1)); self.gems = [(c + .5, r + .5) for c, r in [todo[(i + 1) * (len(todo) - 1) // n] for i in range(n)]]; self.all = n
        self.bat = [todo[-1][0] + .5, todo[-1][1] + .5]; self.bat_wait = 4; self.open = set(todo); self.time = 0
        self.kid.note("ray-cast", "cast(angle)", "drawing every wall, 64 rays a frame"); self.kid.note("project", "project(x, y, z)", "placing crystals on the screen")

    def step_to(self, goal):
        """The next square on the shortest way from the bat to the player."""
        me = (int(self.bat[0]), int(self.bat[1])); goal = (int(goal[0]), int(goal[1])); came = {goal: goal}; todo = [goal]
        for c, r in todo:
            if (c, r) == me: return came[me]
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (c + a, r + b)
                if q in self.open and q not in came: came[q] = (c, r); todo.append(q)
        return goal

    def play(self):
        self.time += DT
        if keyboard.left: self.a -= .05
        if keyboard.right: self.a += .05
        d = .055 * (bool(keyboard.up) - bool(keyboard.down))
        for ax, v in (("x", math.cos(self.a) * d), ("y", math.sin(self.a) * d)):
            new = getattr(self, ax) + v; pad = .2 * (1 if v > 0 else -1); x, y = (new + pad, self.y) if ax == "x" else (self.x, new + pad)
            if self.map[int(y)][int(x)] != "#": setattr(self, ax, new)
        for g in self.gems[:]:
            if math.hypot(g[0] - self.x, g[1] - self.y) < .45: self.gems.remove(g); sounds.powerup.play(); self.say(f"Crystal! {len(self.gems)} to go")
        self.bat_wait -= DT
        if self.bat_wait < 0:
            c, r = self.step_to((self.x, self.y)); near = (c, r) == (int(self.x), int(self.y)); tx, ty = (self.x, self.y) if near else (c + .5, r + .5); L = math.hypot(tx - self.bat[0], ty - self.bat[1]) or 1
            self.bat[0] += (tx - self.bat[0]) / L * min(L, .02); self.bat[1] += (ty - self.bat[1]) / L * min(L, .02)
            if math.hypot(self.bat[0] - self.x, self.bat[1] - self.y) < .4:
                self.hurt(); far = max(self.open, key=lambda q: abs(q[0] - self.x) + abs(q[1] - self.y)); self.bat = [far[0] + .5, far[1] + .5]; self.bat_wait = 4; self.say("The bat got you!")
        if not self.gems and self.state == "play": self.score = max(100, int(1000 - self.time * 5)) + self.lives * 100; self.win()

    def end_lines(self): return [f"Time: {int(self.time)} seconds, score {self.score}"] if self.state == "win" else [f"{self.all - len(self.gems)} of {self.all} crystals found"]

    def show(self):
        screen.fill((25, 20, 60)); rect(0, 240, W, 240, (38, 50, 56)); C = self.C; C["px"], C["py"] = self.x, self.y; cast = C.get("cast"); depth = []
        for i in range(64):
            off = math.atan2(i * 10 + 5 - 320, self.F); v = self.kid.do("ray-cast", "cast(angle)", cast, self.a + off, quiet=True); d = max(.05, num(v, 9) * math.cos(off)); depth.append(d)
            h = min(H, self.F / d); s = clamp(int(255 - d * 28), 35, 255); rect(i * 10, 240 - h / 2, 10, h, (s // 3, s // 2, s))
        things = [("gem", x, y, .35) for x, y in self.gems] + [("bat", self.bat[0], self.bat[1], .5)]; seen = []
        for name, x, y, size in things:
            dx, dy = x - self.x, y - self.y; z = dx * math.cos(self.a) + dy * math.sin(self.a); side = -dx * math.sin(self.a) + dy * math.cos(self.a)
            if z > .15: seen.append((z, side, name, size))
        for z, side, name, size in sorted(seen, reverse=True):
            p = self.kid.call("project", "project", side, .12 if name == "gem" else -.05, z, quiet=True)
            if not (isinstance(p, tuple) and len(p) == 2 and all(is_num(v) for v in p)): p = (320 + side * self.F / z, 240)
            k = clamp(int(p[0] / 10), 0, 63); s = min(400, size * self.F / z)
            if -s < p[0] < W + s and depth[k] > z - .1: stage.P["cmds"].append(["img", name, p[0] - s / 2, p[1] - s / 2 + math.sin(self.t * 4) * s * .06, s, s, 0.0])
        T = 9; ox, oy = W - len(self.map[0]) * T - 10, 10
        for r, l in enumerate(self.map):
            for c, ch in enumerate(l): rect(ox + c * T, oy + r * T, T - 1, T - 1, "steelblue" if ch == "#" else (15, 18, 40))
        for x, y in self.gems: screen.draw.filled_circle((ox + x * T, oy + y * T), 2.5, "cyan")
        screen.draw.filled_circle((ox + self.bat[0] * T, oy + self.bat[1] * T), 3, "violet"); px, py = ox + self.x * T, oy + self.y * T
        screen.draw.line((px, py), (px + math.cos(self.a) * 9, py + math.sin(self.a) * 9), "gold", 2); screen.draw.filled_circle((px, py), 3.5, "gold")
        self.draw_hearts(); pic("gem", 130, 24); text(f"{self.all - len(self.gems)}/{self.all}", 172, 24, 26, "cyan")
        if self.safe > 0 and self.lives < self.hearts: screen.draw.rect(Rect(0, 0, W, H), "red", 8)


GAMES = {1: CoinDash, 2: DungeonDoors, 3: RocketRun, 4: SlimeBattle, 5: TreasureTrader, 6: SkyHopper, 7: MonsterArena, 8: BigAdventure, 9: CrystalMaze}


def start(n, parts, player, day):
    """Build a mini-game that the normal frame loop can run."""
    kid = Kid(parts); cls = GAMES[n]
    r = stage.Result(); r.pgz = stage._new_pgz(); stage.P = r.pgz
    if n == 2:
        cls.day = day
    g = cls(kid, player)
    r.ns = {"WIDTH": W, "HEIGHT": H, "update": g.update, "draw": g.draw, "on_key_down": g.on_key_down}
    r.mini, r.kid = g, kid
    return r
