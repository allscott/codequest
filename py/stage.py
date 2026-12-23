# Code Quest engine: the "stage" the kids' Python code talks to.
# Grid mode: a 16x12 tile world with a hero, coins, walls, a goal flag and paint.
# Game mode: real Pygame Zero code. update() and draw() run 60 times a second.
import sys, io, math, random, traceback, builtins
from functools import lru_cache

COLS, ROWS, TILE = 16, 12, 20
WIDTH, HEIGHT = 320, 240
MAX_FRAMES = 1500
MAX_LINES = 1500

COLORS = {
    "red": "#ff4d4d", "orange": "#ff9f1c", "yellow": "#ffe14d", "green": "#3ddc84",
    "blue": "#3d8bff", "purple": "#a66cff", "pink": "#ff7ac6", "white": "#ffffff",
    "black": "#111111", "gray": "#8a8fa3", "grey": "#8a8fa3", "brown": "#a0673a",
    "navy": "#14204a", "sky": "#7fd3ff", "gold": "#ffc83d", "teal": "#1ec8b8",
    "lime": "#a6f04a", "darkgreen": "#1f7a45", "darkblue": "#1d3d8f", "maroon": "#8c1f3a",
}


class StopRun(Exception):
    pass


def _color(c):
    if isinstance(c, str):
        key = c.strip().lower()
        if key in COLORS:
            return COLORS[key]
        if key.startswith("#") and len(key) in (4, 7):
            return key
    names = ", ".join(k for k in COLORS if k != "grey")
    raise StopRun(f"I don't know the color {c!r}. Try one of these: {names}")


# ---------------------------------------------------------------- grid state
S = {}


def _reset():
    S.clear()
    S.update(hero=[1, 6], color=COLORS["orange"], said="", bg="#1b2440",
             paint={}, coins=set(), walls=set(), goal=None, collected=0,
             frames=[], bumps=0, steps=0, said_all=[], ghost=[])
    _snap()


def _snap(bump=False):
    if len(S["frames"]) >= MAX_FRAMES:
        raise StopRun("Whoa, Pixel took way too many steps! Is a loop running forever, or is a function call indented inside its own def (so it calls itself)?")
    S["frames"].append({
        "h": list(S["hero"]), "c": S["color"], "s": S["said"], "bg": S["bg"],
        "p": [[k[0], k[1], v] for k, v in S["paint"].items()],
        "k": [list(k) for k in sorted(S["coins"])],
        "w": [list(k) for k in sorted(S["walls"])],
        "g": list(S["goal"]) if S["goal"] else None,
        "b": bump, "n": S["collected"], "gh": S["ghost"],
    })


def _level(hero=(1, 6), goal=None, coins=(), walls=(), color="orange", ghost=()):
    """Used by level setup code (not by kids). ghost = faint target tiles [(x, y, color)]."""
    S["ghost"] = [[g[0], g[1], _color(g[2])] for g in ghost]
    S["hero"] = list(hero)
    S["goal"] = tuple(goal) if goal else None
    S["coins"] = set(tuple(c) for c in coins)
    S["walls"] = set(tuple(w) for w in walls)
    S["color"] = _color(color)
    S["frames"].clear()
    _snap()


def _check_steps(steps, name):
    if not isinstance(steps, int) or isinstance(steps, bool):
        raise StopRun(f"{name}() needs a whole number, like {name}(3). You gave it {steps!r}.")
    if steps < 0:
        raise StopRun(f"{name}() can't take a negative number.")


def _blocked(x, y):
    return not (0 <= x < COLS and 0 <= y < ROWS) or (x, y) in S["walls"]


def _move(dx, dy, steps, name):
    _check_steps(steps, name)
    for _ in range(steps):
        nx, ny = S["hero"][0] + dx, S["hero"][1] + dy
        if _blocked(nx, ny):
            S["bumps"] += 1
            _snap(bump=True)
            return
        S["hero"] = [nx, ny]
        S["steps"] += 1
        if (nx, ny) in S["coins"]:
            S["coins"].discard((nx, ny))
            S["collected"] += 1
        _snap()


def move_right(steps=1):
    """Move the hero right."""
    _move(1, 0, steps, "move_right")


def move_left(steps=1):
    """Move the hero left."""
    _move(-1, 0, steps, "move_left")


def move_up(steps=1):
    """Move the hero up."""
    _move(0, -1, steps, "move_up")


def move_down(steps=1):
    """Move the hero down."""
    _move(0, 1, steps, "move_down")


def say(text):
    """Show a speech bubble over the hero."""
    S["said"] = str(text)
    S["said_all"].append(str(text))
    _snap()


def paint(color):
    """Paint the tile the hero is standing on."""
    S["paint"][tuple(S["hero"])] = _color(color)
    _snap()


def hero_color(color):
    """Change the hero's color."""
    S["color"] = _color(color)
    _snap()


def background(color):
    """Change the background color."""
    S["bg"] = _color(color)
    _snap()


_DIRS = {"right": (1, 0), "left": (-1, 0), "up": (0, -1), "down": (0, 1)}


def path_clear(direction):
    """True if the hero can step that way ("right", "left", "up" or "down")."""
    d = _DIRS.get(str(direction).lower())
    if not d:
        raise StopRun('path_clear() needs "right", "left", "up" or "down".')
    return not _blocked(S["hero"][0] + d[0], S["hero"][1] + d[1])


def hero_x():
    """The hero's column (0 is the far left)."""
    return S["hero"][0]


def hero_y():
    """The hero's row (0 is the top)."""
    return S["hero"][1]


def coins_collected():
    """How many coins the hero has picked up."""
    return S["collected"]


def at_goal():
    """True if the hero is standing on the flag."""
    return S["goal"] is not None and tuple(S["hero"]) == S["goal"]


# ---------------------------------------------------------------- Pygame Zero layer
# A browser copy of the parts of Pygame Zero that Code Quest teaches, so the
# same code runs on a real computer with:  pgzrun game.py
IMAGES = {}   # name -> (width, height), filled in by the app
SOUND_NAMES = ["coin", "jump", "hit", "laser", "explode", "win", "lose", "powerup"]
PG_COLORS = {
    "red": (255, 0, 0), "green": (0, 255, 0), "blue": (0, 0, 255), "white": (255, 255, 255), "black": (0, 0, 0),
    "yellow": (255, 255, 0), "orange": (255, 165, 0), "purple": (160, 32, 240), "pink": (255, 192, 203),
    "gray": (190, 190, 190), "grey": (190, 190, 190), "darkgray": (169, 169, 169), "darkgrey": (169, 169, 169),
    "lightgray": (211, 211, 211), "lightgrey": (211, 211, 211), "brown": (165, 42, 42), "navy": (0, 0, 128),
    "skyblue": (135, 206, 235), "lightblue": (173, 216, 230), "darkblue": (0, 0, 139), "gold": (255, 215, 0),
    "cyan": (0, 255, 255), "magenta": (255, 0, 255), "forestgreen": (34, 139, 34), "darkgreen": (0, 100, 0),
    "maroon": (176, 48, 96), "orchid": (218, 112, 214), "salmon": (250, 128, 114), "tomato": (255, 99, 71),
    "violet": (238, 130, 238), "turquoise": (64, 224, 208), "khaki": (240, 230, 140), "tan": (210, 180, 140),
    "beige": (245, 245, 220), "coral": (255, 127, 80), "chocolate": (210, 105, 30), "dodgerblue": (30, 144, 255),
    "deepskyblue": (0, 191, 255), "hotpink": (255, 105, 180), "limegreen": (50, 205, 50), "seagreen": (46, 139, 87),
    "steelblue": (70, 130, 180), "midnightblue": (25, 25, 112), "darkorange": (255, 140, 0), "firebrick": (178, 34, 34),
    "lawngreen": (124, 252, 0), "springgreen": (0, 255, 127), "aquamarine": (127, 255, 212), "plum": (221, 160, 221),
    "sienna": (160, 82, 45), "wheat": (245, 222, 179), "ivory": (255, 255, 240), "lavender": (230, 230, 250),
    "darkred": (139, 0, 0), "darkviolet": (148, 0, 211), "slateblue": (106, 90, 205), "indianred": (205, 92, 92),
    "yellowgreen": (154, 205, 50), "darkslategray": (47, 79, 79), "saddlebrown": (139, 69, 19), "goldenrod": (218, 165, 32),
    "lime": (0, 255, 0), "lightgreen": (144, 238, 144), "crimson": (220, 20, 60), "royalblue": (65, 105, 225),
    "cornflowerblue": (100, 149, 237), "peru": (205, 133, 63), "peachpuff": (255, 218, 185), "slategray": (112, 128, 144),
    "mediumpurple": (147, 112, 219), "indigo": (75, 0, 130), "teal": (0, 128, 128), "silver": (192, 192, 192), "olive": (128, 128, 0),
}


def _pc(c):
    try:
        return _css_color(c)
    except TypeError:  # a list can't be cached
        return _css_color.__wrapped__(c)


@lru_cache(maxsize=1024)
def _css_color(c):
    """Pygame Zero color (name, (r, g, b) or '#rrggbb') -> CSS color."""
    if isinstance(c, (tuple, list)) and len(c) in (3, 4) and all(isinstance(v, (int, float)) for v in c):
        return "rgb(%d,%d,%d)" % tuple(int(max(0, min(255, v))) for v in c[:3])
    if isinstance(c, str):
        k = c.lower().replace(" ", "").replace("_", "")
        if k in PG_COLORS:
            return "rgb(%d,%d,%d)" % PG_COLORS[k]
        if k.startswith("#") and len(k) == 7:
            return k
    raise StopRun(f"Pygame Zero doesn't know the color {c!r}. Use a name like \"skyblue\", \"forestgreen\", \"gold\", or numbers like (255, 120, 0).")


P = {"cmds": [], "held": set(), "sounds": [], "time": 0.0, "sched": []}


def _new_pgz():
    return {"cmds": [], "held": set(), "sounds": [], "time": 0.0, "sched": []}


def _xy(p, name="pos"):
    try:
        x, y = p
        return float(x), float(y)
    except Exception:
        if p is None:
            raise StopRun(f"{name} got None (nothing) instead of a position. Did a function forget to return (x, y)?")
        raise StopRun(f"{name} needs two numbers, like (100, 200). You gave {p!r}.")


class Rect:
    """Same as Pygame's Rect: a rectangle with x, y, width, height."""
    def __init__(self, *a):
        if len(a) == 1:
            a = tuple(a[0]._rect() if isinstance(a[0], Actor) else a[0])
        if len(a) == 2:
            (x, y), (w, h) = a
        elif len(a) == 4:
            x, y, w, h = a
        else:
            raise StopRun("Rect needs x, y, width, height. Like Rect(0, 440, 640, 40)")
        self.x, self.y, self.w, self.h = int(x), int(y), int(w), int(h)

    def __iter__(self):
        return iter((self.x, self.y, self.w, self.h))

    def __repr__(self):
        return f"<rect({self.x}, {self.y}, {self.w}, {self.h})>"

    def __eq__(self, o):
        try:
            return tuple(self) == tuple(_as_rect(o))
        except Exception:
            return False

    width = property(lambda s: s.w, lambda s, v: setattr(s, "w", int(v)))
    height = property(lambda s: s.h, lambda s, v: setattr(s, "h", int(v)))
    left = property(lambda s: s.x, lambda s, v: setattr(s, "x", int(v)))
    top = property(lambda s: s.y, lambda s, v: setattr(s, "y", int(v)))
    right = property(lambda s: s.x + s.w, lambda s, v: setattr(s, "x", int(v) - s.w))
    bottom = property(lambda s: s.y + s.h, lambda s, v: setattr(s, "y", int(v) - s.h))
    centerx = property(lambda s: s.x + s.w // 2, lambda s, v: setattr(s, "x", int(v) - s.w // 2))
    centery = property(lambda s: s.y + s.h // 2, lambda s, v: setattr(s, "y", int(v) - s.h // 2))
    center = property(lambda s: (s.centerx, s.centery), lambda s, v: (setattr(s, "centerx", v[0]), setattr(s, "centery", v[1])))
    topleft = property(lambda s: (s.x, s.y), lambda s, v: (setattr(s, "x", int(v[0])), setattr(s, "y", int(v[1]))))
    midbottom = property(lambda s: (s.centerx, s.bottom), lambda s, v: (setattr(s, "centerx", v[0]), setattr(s, "bottom", v[1])))
    midtop = property(lambda s: (s.centerx, s.y), lambda s, v: (setattr(s, "centerx", v[0]), setattr(s, "top", v[1])))
    size = property(lambda s: (s.w, s.h))

    def colliderect(self, o):
        o = _as_rect(o)
        return self.x < o.x + o.w and o.x < self.x + self.w and self.y < o.y + o.h and o.y < self.y + self.h

    def collidepoint(self, *p):
        x, y = _xy(p[0] if len(p) == 1 else p)
        return self.x <= x < self.x + self.w and self.y <= y < self.y + self.h

    def move(self, dx, dy):
        return Rect(self.x + dx, self.y + dy, self.w, self.h)

    def move_ip(self, dx, dy):
        self.x += int(dx); self.y += int(dy)

    def inflate(self, dx, dy):
        return Rect(self.x - dx // 2, self.y - dy // 2, self.w + dx, self.h + dy)

    def copy(self):
        return Rect(self.x, self.y, self.w, self.h)


def _as_rect(o):
    if isinstance(o, Rect):
        return o
    if isinstance(o, Actor):
        return o._rect()
    return Rect(o)


class Actor:
    """Same as Pygame Zero's Actor: a sprite with a picture and a position (its center)."""
    def __init__(self, image, pos=None, **kw):
        object.__setattr__(self, "_x", 0.0)
        object.__setattr__(self, "_y", 0.0)
        object.__setattr__(self, "angle", 0)
        self.image = image
        if pos is not None:
            self.pos = pos
        else:
            self.topleft = (0, 0)
        for k, v in kw.items():
            setattr(self, k, v)

    @property
    def image(self):
        return self._image

    @image.setter
    def image(self, name):
        if name not in IMAGES:
            names = ", ".join(sorted(IMAGES))
            raise StopRun(f"There's no picture called {name!r}. The pictures are: {names}")
        object.__setattr__(self, "_image", name)
        object.__setattr__(self, "_w", IMAGES[name][0])
        object.__setattr__(self, "_h", IMAGES[name][1])

    x = property(lambda s: s._x, lambda s, v: object.__setattr__(s, "_x", float(v)))
    y = property(lambda s: s._y, lambda s, v: object.__setattr__(s, "_y", float(v)))
    width = property(lambda s: s._w)
    height = property(lambda s: s._h)
    pos = property(lambda s: (s._x, s._y), lambda s, v: (setattr(s, "x", _xy(v)[0]), setattr(s, "y", _xy(v)[1])))
    center = pos
    left = property(lambda s: s._x - s._w / 2, lambda s, v: setattr(s, "x", v + s._w / 2))
    right = property(lambda s: s._x + s._w / 2, lambda s, v: setattr(s, "x", v - s._w / 2))
    top = property(lambda s: s._y - s._h / 2, lambda s, v: setattr(s, "y", v + s._h / 2))
    bottom = property(lambda s: s._y + s._h / 2, lambda s, v: setattr(s, "y", v - s._h / 2))
    topleft = property(lambda s: (s.left, s.top), lambda s, v: (setattr(s, "left", v[0]), setattr(s, "top", v[1])))
    midbottom = property(lambda s: (s._x, s.bottom), lambda s, v: (setattr(s, "x", v[0]), setattr(s, "bottom", v[1])))
    midtop = property(lambda s: (s._x, s.top), lambda s, v: (setattr(s, "x", v[0]), setattr(s, "top", v[1])))

    def _rect(self):
        return Rect(self.left, self.top, self._w, self._h)

    def colliderect(self, o):
        return self._rect().colliderect(o)

    def collidepoint(self, *p):
        return self._rect().collidepoint(*p)

    def distance_to(self, target):
        tx, ty = _xy(target.pos if isinstance(target, Actor) else target, "target")
        return math.hypot(tx - self._x, ty - self._y)

    def angle_to(self, target):
        tx, ty = _xy(target.pos if isinstance(target, Actor) else target, "target")
        return math.degrees(math.atan2(self._y - ty, tx - self._x))

    def draw(self):
        P["cmds"].append(["img", self._image, self.left, self.top, self._w, self._h, float(self.angle)])

    def __repr__(self):
        return f"<Actor {self._image!r} pos=({self._x:g}, {self._y:g})>"


def _anchor(kw, pos):
    for k in ("center", "topleft", "topright", "bottomleft", "bottomright", "midtop", "midbottom", "midleft", "midright"):
        if k in kw:
            return k, _xy(kw[k], k)
    if pos is not None:
        return "topleft", _xy(pos)
    return "topleft", (0.0, 0.0)


def _need_str(text):
    # real Pygame Zero crashes on numbers here, so teach str() now instead of later
    if not isinstance(text, str):
        raise StopRun(f"screen.draw.text() needs words, but got the number {text!r}. "
                      f"Turn a number into words with str(), like: screen.draw.text(\"Score: \" + str(score), (10, 10))")


class _Draw:
    def filled_rect(self, rect, color):
        r = _as_rect(rect); P["cmds"].append(["frect", r.x, r.y, r.w, r.h, _pc(color)])

    def rect(self, rect, color, width=1):
        r = _as_rect(rect); P["cmds"].append(["rect", r.x, r.y, r.w, r.h, _pc(color), float(width)])

    def filled_circle(self, pos, radius, color):
        x, y = _xy(pos); P["cmds"].append(["fcircle", x, y, float(radius), _pc(color)])

    def circle(self, pos, radius, color, width=1):
        x, y = _xy(pos); P["cmds"].append(["circle", x, y, float(radius), _pc(color), float(width)])

    def line(self, start, end, color, width=1):
        a, b = _xy(start, "start"), _xy(end, "end"); P["cmds"].append(["line", a[0], a[1], b[0], b[1], _pc(color), float(width)])

    def text(self, text, pos=None, **kw):
        _need_str(text)
        anchor, (x, y) = _anchor(kw, pos)
        P["cmds"].append(["text", str(text), x, y, anchor, float(kw.get("fontsize", 24)), _pc(kw.get("color", "white"))])

    def textbox(self, text, rect, **kw):
        _need_str(text)
        r = _as_rect(rect)
        P["cmds"].append(["text", str(text), r.centerx, r.centery, "center", float(kw.get("fontsize", 24)), _pc(kw.get("color", "white"))])


class _Screen:
    draw = _Draw()

    def clear(self):
        P["cmds"].append(["fill", "rgb(0,0,0)"])

    def fill(self, color, gcolor=None):
        P["cmds"].append(["fill", _pc(color)])

    def blit(self, image, pos):
        if image not in IMAGES:
            raise StopRun(f"There's no picture called {image!r}.")
        x, y = _xy(pos); w, h = IMAGES[image]
        P["cmds"].append(["img", image, x, y, w, h, 0.0])


class _Keyboard:
    def __getattr__(self, name):
        if name.startswith("_"):
            raise AttributeError(name)
        return name.lower() in P["held"]

    def __getitem__(self, k):
        return str(k).lower() in P["held"]


class _Keys:
    def __getattr__(self, name):
        if name.startswith("_"):
            raise AttributeError(name)
        return name.lower()


class _Clock:
    def schedule(self, cb, delay):
        P["sched"].append([P["time"] + float(delay), cb, None])

    def schedule_unique(self, cb, delay):
        self.unschedule(cb); self.schedule(cb, delay)

    def schedule_interval(self, cb, interval):
        P["sched"].append([P["time"] + float(interval), cb, float(interval)])

    def unschedule(self, cb):
        P["sched"] = [e for e in P["sched"] if e[1] != cb]

    def _tick(self, dt):
        P["time"] += dt
        for e in list(P["sched"]):
            if e in P["sched"] and e[0] <= P["time"]:
                if e[2]:
                    e[0] += e[2]
                else:
                    P["sched"].remove(e)
                e[1]()


class _Sound:
    def __init__(self, name):
        self.name = name

    def play(self, *a):
        P["sounds"].append(self.name)

    def stop(self):
        pass

    def set_volume(self, v):
        pass


class _Sounds:
    def __getattr__(self, name):
        if name.startswith("_"):
            raise AttributeError(name)
        if name not in SOUND_NAMES:
            raise StopRun(f"There's no sound called {name!r}. The sounds are: " + ", ".join(SOUND_NAMES))
        return _Sound(name)


class _Music:
    def play(self, *a): pass
    def stop(self): pass
    def set_volume(self, v): pass


screen, keyboard, keys, clock, sounds, music = _Screen(), _Keyboard(), _Keys(), _Clock(), _Sounds(), _Music()


# ---------------------------------------------------------------- running code
GRID_API = ["move_right", "move_left", "move_up", "move_down", "say", "paint",
            "hero_color", "background", "path_clear", "hero_x", "hero_y",
            "coins_collected", "at_goal"]
GAME_API = ["screen", "keyboard", "keys", "Rect", "Actor", "clock", "sounds", "music"]


class _Out(io.StringIO):
    def __init__(self):
        super().__init__()
        self.lines = 0

    def write(self, s):
        self.lines += s.count("\n")
        if self.lines > MAX_LINES:
            raise StopRun("Way too much printing! Is a loop running forever?")
        return super().write(s)


def _no_input(*a, **k):
    raise StopRun("input() doesn't work in Code Quest. Make a variable instead, like name = \"Sam\".")


def _new_ns():
    g = globals()
    ns = {"__name__": "__main__", "__builtins__": builtins}
    for name in GRID_API + GAME_API:
        ns[name] = g[name]
    ns["input"] = _no_input
    import types
    if "pgzrun" not in sys.modules:
        m = types.ModuleType("pgzrun"); m.go = lambda: None; sys.modules["pgzrun"] = m
    return ns


def _guess_syntax(text, msg):
    """Look at a broken line and guess what a beginner meant."""
    import re
    t = text.strip()
    if any(q in t for q in "“”‘’"):
        return "Those are curly “fancy” quotes. Python needs plain straight quotes: \" or '."
    m = re.match(r"^\[\s*((if|elif|else|while|for|def|print|move_\w+|say|paint)\b.*?)\]?\s*$", t)
    if m:
        inner = m.group(1).rstrip("] ")
        return (f"Square brackets [ ] are only for lists, like [1, 2, 3]. Lines of code don't go inside them. "
                f"Take the [ and ] away:  {inner}")
    if re.match(r"^else\s+if\b", t):
        fixed = re.sub(r"^else\s+if\b", "elif", t)
        return f"In Python, \"else if\" is spelled elif. Like this:  {fixed}"
    if "&&" in t or "||" in t:
        return "Python uses the words and / or instead of && and ||."
    if "=<" in t or "=>" in t:
        return "Write less-than-or-equal as <= and greater-than-or-equal as >= (the = goes second)."
    if re.match(r"^repeat\b", t):
        return "Python doesn't have repeat. Use a for loop:  for i in range(5):"
    if re.search(r"\brange\s+\d", t):
        return "range needs parentheses around the number, like range(5)"
    m = re.match(r"^def\s+(\w+)\s*:?$", t)
    if m:
        return f"Functions need ( ) after their name, then a colon:  def {m.group(1)}():"
    if re.match(r"^def\s+\w+\(.*\)$", t):
        return "The def line needs a colon (:) at the end."
    if re.search(r"[A-Za-z_]\w*\s*=\s*$", t):
        return "This line isn't finished. Put a value after the =, like lives = 3 or name = \"Kai\"."
    m = re.match(r"^([a-z_]+)\s+([a-z_]+)\s*\(", t)
    if m and m.group(1) + "_" + m.group(2) in GRID_API + GAME_API:
        return f"Names can't have spaces. Use an underscore: {m.group(1)}_{m.group(2)}(...)"
    m = re.match(r"^([A-Za-z_]\w*)\s+([\"'\d\w].*)$", t)
    if m and (m.group(1) in ("print",) or m.group(1) in GRID_API + GAME_API) and not t.endswith(":"):
        return f"Functions need parentheses around what you give them: {m.group(1)}({m.group(2)})"
    if re.search(r"\w\s+x\s+\w", t) and "=" in t:
        return "To multiply in Python, use * (star), not x."
    m = re.match(r"^print\((.*)\)$", t)
    if m and not re.search(r"[\"']", m.group(1)) and re.search(r"[A-Za-z]+[,!?]? [A-Za-z]", m.group(1)):
        return "Words you want to show need quotes around them, like print(\"Hello, World!\")"
    if "was never closed" in msg or "unterminated string" in msg or "EOL" in msg or "unterminated" in msg:
        return "Something was opened but never closed. Check that every \" has a partner and every ( has a )."
    if "expected ':'" in msg:
        return "This line needs a colon (:) at the end."
    if "Maybe you meant '=='" in msg or "cannot assign" in msg or ("=" in t and re.match(r"^(if|elif|while)\b", t)):
        fix = ""
        m = re.match(r"^(if|elif|while)\s+([^=:]+?)(?<![=!<>])=(?!=)([^:]+)", t)
        if m:
            fix = f" Try: {m.group(1)} {m.group(2).strip()} == {m.group(3).strip()}:"
        return ("One = STORES a value (coins = 5). To ASK \"is it equal?\" use two: ==. "
                "An if always asks a question, so it needs ==." + fix)
    if "Perhaps you forgot a comma" in msg:
        return "Looks like a comma is missing between things."
    if "unmatched" in msg:
        return "There's an extra closing bracket ) or ] on this line."
    return "Python can't understand this line. Check spelling, quotes, brackets and colons."


def _close(bad, ns):
    import difflib
    pool = list(GRID_API + GAME_API) + ["print", "range", "len", "str", "int", "True", "False", "None", "random", "global", "return"]
    if ns:
        pool += [k for k in ns if not k.startswith("_")]
    m = difflib.get_close_matches(bad, pool, n=1, cutoff=0.8) or difflib.get_close_matches(bad.lower(), pool, n=1, cutoff=0.8)
    return m[0] if m else None


def friendly(e, src="", ns=None):
    """Turn a Python error into kid-friendly words."""
    line = None
    if isinstance(e, SyntaxError):
        line = e.lineno
    else:
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == "<your code>":
                line = fr.lineno
    where = f"Line {line}: " if line else ""
    name = type(e).__name__
    msg = str(e)
    if isinstance(e, StopRun):
        return where + msg
    if isinstance(e, SystemExit):
        return where + "exit() stops Python completely. You don't need it here: your code ends by itself at the last line."
    if isinstance(e, SyntaxError) and not isinstance(e, IndentationError):
        text = (e.text or "")
        if not text and src and line:
            lines_ = src.splitlines()
            text = lines_[line - 1] if 0 < line <= len(lines_) else ""
        if text.strip().startswith(("else", "elif")) and text[:1] == " " and "invalid syntax" in msg:
            return where + "else and elif must line up exactly with their if (same number of spaces in front)." + f"\n    {text.strip()}"
        return f"{where}{_guess_syntax(text, msg)}" + (f"\n    {text.strip()}" if text.strip() else "")
    if isinstance(e, IndentationError):
        if "expected an indented block" in msg:
            return where + "Python expected some indented lines here. After a line ending in a colon (:), indent the next lines by 4 spaces (press Tab)."
        if "unexpected indent" in msg:
            return where + "This line is indented but it shouldn't be. Line it up with the lines around it."
        return where + "The indenting (spaces at the start of lines) doesn't line up. Make sure lines in the same block start at the same spot."
    if isinstance(e, UnboundLocalError):
        bad = msg.split("'")[1] if "'" in msg else "x"
        return f"{where}Your function changes {bad}, but {bad} was made outside the function. Add  global {bad}  as the first line inside the function."
    if isinstance(e, NameError):
        bad = msg.split("'")[1] if "'" in msg else "?"
        if bad.lower() in ("true", "false", "none"):
            return f"{where}In Python it's spelled {bad.capitalize()} with a capital letter."
        if bad.lower() in COLORS:
            return f"{where}Colors need quotes around them, like \"{bad.lower()}\"."
        if bad in ("right", "left", "up", "down", "space"):
            return f"{where}Directions need quotes around them, like \"{bad}\"."
        import re as _re
        if bad in ("random", "math", "time"):
            return f"{where}To use {bad}, Python needs  import {bad}  on the very first line of your code."
        if src and _re.search(r"^\s+(class|def)\s+" + _re.escape(bad) + r"\b", src, _re.M):
            return (f"{where}You made {bad}, but it's indented inside something else, so Python can't see it here. "
                    f"Move the  class {bad}  or  def {bad}  line all the way to the left (no spaces in front).")
        if src and _re.search(r"^\s*" + _re.escape(bad) + r"\s*(=[^=]|\+=|-=)", src, _re.M):
            return (f"{where}You're using '{bad}' before it has a value. Python reads top to bottom, "
                    f"so first give it a starting value on a line above, like  {bad} = 0")
        guess = _close(bad, ns)
        if guess and guess != bad:
            return f"{where}Python doesn't know the word '{bad}'. Did you mean {guess}? (Python cares about spelling and capitals.)"
        if bad.isupper() and len(bad) > 1:
            return f"{where}Python doesn't know '{bad}' yet. Set it near the top first, like  {bad} = 640"
        if src and _re.search(r"^(class|def)\s+" + _re.escape(bad) + r"\b", src, _re.M):
            src_lines = src.splitlines()
            if line and 0 < line <= len(src_lines) and src_lines[line - 1][:1] in (" ", "\t"):
                return (f"{where}This line is indented, so Python thinks it's inside {bad} (or another block). "
                        f"If it should run on its own, take the spaces off the front of line {line}.")
            return f"{where}'{bad}' is used before the line that makes it. Python reads top to bottom, so move this line below where {bad} is made."
        if bad[:1].isupper():
            return f"{where}Python doesn't know the word '{bad}'. If you meant it as words (like a name), put it in quotes: \"{bad}\""
        return f"{where}Python doesn't know the word '{bad}'. Check the spelling, put it in quotes if it's words, or make the variable before you use it."
    if isinstance(e, ZeroDivisionError):
        return where + "You can't divide by zero!"
    if isinstance(e, IndexError):
        return where + "That list doesn't have an item at that spot. The first item is number 0, and the last is len(list) - 1."
    if isinstance(e, KeyError):
        return where + f"That dictionary doesn't have the key {msg}. Check the spelling, and keys need quotes."
    if isinstance(e, AttributeError):
        if "NoneType" in msg:
            return where + "Something here is None (nothing). Did a function forget to return its answer?"
        if "object has no attribute" in msg and "dict" not in msg:
            bad = msg.split("'")[-2] if msg.count("'") >= 4 else "that"
            return where + f"This object doesn't have '{bad}'. Check the spelling, and make sure __init__ sets self.{bad} = ... (with self.)"
        if "dict" in msg:
            return where + "To get something out of a dictionary use square brackets and quotes, like player[\"level\"], not player.level."
        return where + "That thing doesn't have that ability: " + msg
    if isinstance(e, TypeError):
        if "not supported between instances of" in msg and "'str'" in msg:
            return where + "You're comparing words and a number. Is a number in quotes somewhere, like \"100\"? Numbers don't need quotes: fuel = 100"
        if "NoneType" in msg and ("unsupported operand" in msg or "concatenate" in msg or "not supported between" in msg):
            return where + "Something here is None (nothing). Did a function forget to return its answer?"
        if "can only concatenate str" in msg or "unsupported operand" in msg and "str" in msg:
            return where + "You're mixing words and a number with +. If a number is in quotes (like \"0\"), take the quotes off. To show a number in a sentence, use str(): \"Score: \" + str(score)"
        if "NoneType" in msg and ("unpack" in msg or "iterable" in msg or "subscriptable" in msg):
            return where + "A function gave back None (nothing) instead of an answer. Did you forget return?"
        if "missing 1 required positional argument: 'self'" in msg:
            return where + "You called a method on the class itself. Make an object first: thing = ClassName(), then thing.method()"
        if "not callable" in msg:
            return where + "Something here isn't a function, but it has ( ) after it. " + msg
        if "positional argument" in msg:
            return where + "A function got the wrong number of inputs. " + msg
        if "'str' object cannot be interpreted as an integer" in msg:
            return where + "That needs a number, not words in quotes."
        return where + "Type mix-up: " + msg
    if isinstance(e, RecursionError):
        return where + "A function kept calling itself forever. Is a function call indented inside its own def? Move it out (no spaces in front)."
    if isinstance(e, ValueError):
        return where + "That value doesn't work here: " + msg
    return f"{where}{name}: {msg}"


class Result:
    def __init__(self):
        self.out = ""
        self.ns = {}
        self.error = None
        self.state = {}

    @property
    def lines(self):
        return [l.strip() for l in self.out.strip().splitlines() if l.strip()]


def run(code, setup="", inject=None):
    """Run kid code (plus optional level setup) and return a Result."""
    _reset()
    global P
    P = _new_pgz()
    r = Result()
    r.pgz = P
    ns = _new_ns()
    ns_setup = {"_level": _level, "COLORS": COLORS}
    try:
        if setup:
            exec(setup, ns_setup)
    except Exception as e:
        r.error = "Level setup broke (not your fault): " + repr(e)
        return r
    if inject:
        ns.update(inject)
    out = _Out()
    old = sys.stdout
    sys.stdout = out
    try:
        exec(compile(code, "<your code>", "exec"), ns)
    except BaseException as e:  # noqa
        if isinstance(e, KeyboardInterrupt):
            raise
        r.error = friendly(e, code, ns)
    finally:
        sys.stdout = old
    r.out = out.getvalue()
    r.ns = ns
    r.state = {k: (set(v) if isinstance(v, set) else v) for k, v in S.items() if k != "frames"}
    r.state["frames"] = S["frames"]
    return r


def call(r, fname, *args):
    """Call a kid's function; returns (value, printed_text, error)."""
    fn = r.ns.get(fname)
    if not callable(fn):
        return None, "", f"I can't find a function called {fname}()."
    out = _Out()
    old = sys.stdout
    sys.stdout = out
    try:
        val = fn(*args)
        return val, out.getvalue(), None
    except BaseException as e:  # noqa
        return None, out.getvalue(), friendly(e, "", r.ns)
    finally:
        sys.stdout = old


def _call_flex(fn, *args):
    """Call fn with as many of args as it accepts (Pygame Zero style)."""
    import inspect
    try:
        n = len([p for p in inspect.signature(fn).parameters.values() if p.default is p.empty and p.kind in (p.POSITIONAL_ONLY, p.POSITIONAL_OR_KEYWORD)])
    except (TypeError, ValueError):
        n = len(args)
    return fn(*args[:n])


def capture(fn, *args):
    """Call any function or method, catching prints and errors: (value, printed, error)."""
    out = _Out()
    old = sys.stdout
    sys.stdout = out
    try:
        return fn(*args), out.getvalue(), None
    except BaseException as e:  # noqa
        if isinstance(e, KeyboardInterrupt):
            raise
        return None, out.getvalue(), friendly(e)
    finally:
        sys.stdout = old


def frame(r, held=(), pressed=(), clicks=(), dt=1 / 60):
    """One Pygame Zero frame: events, update(), clock, then draw().
    Returns (cmds, printed, error, sounds)."""
    global P
    P = r.pgz
    P["held"] = set(held)
    P["cmds"] = []
    P["sounds"] = []
    out = _Out()
    old = sys.stdout
    sys.stdout = out
    try:
        ns = r.ns
        for k in pressed:
            if callable(ns.get("on_key_down")):
                _call_flex(ns["on_key_down"], k)
        for pos in clicks:
            if callable(ns.get("on_mouse_down")):
                _call_flex(ns["on_mouse_down"], tuple(pos), 1)
        if callable(ns.get("update")):
            _call_flex(ns["update"], dt)
        clock._tick(dt)
        P["cmds"] = []
        if callable(ns.get("draw")):
            ns["draw"]()
        return P["cmds"], out.getvalue(), None, P["sounds"]
    except BaseException as e:  # noqa
        if isinstance(e, KeyboardInterrupt):
            raise
        return P["cmds"], out.getvalue(), friendly(e, "", r.ns), P["sounds"]
    finally:
        sys.stdout = old


def sim(r, frames, keys=lambda i: (), presses=lambda i: ()):
    """Run many frames for checking. Returns (list of cmd lists, error)."""
    allc = []
    for i in range(frames):
        cmds, _, err, _ = frame(r, keys(i), presses(i))
        if err:
            return allc, err
        allc.append(cmds)
    return allc, None


def size(r):
    w, h = r.ns.get("WIDTH", 800), r.ns.get("HEIGHT", 600)
    if not isinstance(w, (int, float)) or not isinstance(h, (int, float)):
        return 800, 600
    try:
        return max(50, min(1600, int(w))), max(50, min(1200, int(h)))
    except Exception:
        return 800, 600


def uses(code, *words):
    import re
    return all(re.search(r"\b" + re.escape(w) + r"\b", code) for w in words)


_reset()
