# Code Quest engine: the "stage" the kids' Python code talks to.
# Grid mode: a 16x12 tile world with a hero, coins, walls, a goal flag and paint.
# Game mode: the kid writes update(), called 30 times a second, and draws with pixels.
import sys, io, math, random, traceback, builtins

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
        raise StopRun("Whoa, your hero took way too many steps! Is a loop running forever?")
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


# ---------------------------------------------------------------- game mode
G = {"cmds": [], "keys": set()}


def clear(color="navy"):
    """Fill the whole screen with one color."""
    G["cmds"].append(["clear", _color(color)])


def draw_rect(x, y, w, h, color="white"):
    """Draw a rectangle. x, y is its top-left corner."""
    G["cmds"].append(["rect", float(x), float(y), float(w), float(h), _color(color)])


def draw_circle(x, y, r, color="white"):
    """Draw a circle. x, y is its center."""
    G["cmds"].append(["circle", float(x), float(y), float(r), _color(color)])


def draw_text(text, x, y, color="white", size=12):
    """Write text on the screen."""
    G["cmds"].append(["text", str(text), float(x), float(y), _color(color), float(size)])


def draw_hero(x, y, color="orange"):
    """Draw the hero (16 by 16 pixels). x, y is its top-left corner."""
    G["cmds"].append(["hero", float(x), float(y), _color(color)])


def draw_coin(x, y):
    """Draw a coin (12 by 12 pixels). x, y is its top-left corner."""
    G["cmds"].append(["coin", float(x), float(y)])


def key_down(name):
    """True while a key is held: "left", "right", "up", "down" or "space"."""
    name = str(name).lower()
    if name not in ("left", "right", "up", "down", "space"):
        raise StopRun('key_down() needs "left", "right", "up", "down" or "space".')
    return name in G["keys"]


def touching(x1, y1, x2, y2, distance=16):
    """True if two points are closer than distance pixels."""
    return math.hypot(x1 - x2, y1 - y2) < distance


# ---------------------------------------------------------------- running code
GRID_API = ["move_right", "move_left", "move_up", "move_down", "say", "paint",
            "hero_color", "background", "path_clear", "hero_x", "hero_y",
            "coins_collected", "at_goal"]
GAME_API = ["clear", "draw_rect", "draw_circle", "draw_text", "draw_hero",
            "draw_coin", "key_down", "touching", "WIDTH", "HEIGHT"]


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
    return ns


def _guess_syntax(text, msg):
    """Look at a broken line and guess what a beginner meant."""
    import re
    t = text.strip()
    if any(q in t for q in "“”‘’"):
        return "Those are curly “fancy” quotes. Python needs plain straight quotes: \" or '."
    if re.match(r"^else\s+if\b", t):
        return "In Python, \"else if\" is spelled elif. Like this:  elif score >= 50:"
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
        return "To compare two things use == (two equal signs). One = means 'store in a variable'."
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
    m = difflib.get_close_matches(bad, pool, n=1, cutoff=0.7) or difflib.get_close_matches(bad.lower(), pool, n=1, cutoff=0.7)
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
        guess = _close(bad, ns)
        if guess and guess != bad:
            return f"{where}Python doesn't know the word '{bad}'. Did you mean {guess}? (Python cares about spelling and capitals.)"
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
        if "dict" in msg:
            return where + "To get something out of a dictionary use square brackets and quotes, like player[\"level\"], not player.level."
        return where + "That thing doesn't have that ability: " + msg
    if isinstance(e, TypeError):
        if "can only concatenate str" in msg or "unsupported operand" in msg and "str" in msg:
            return where + "You're gluing words and a number together with +. Turn the number into words with str(), like \"Score: \" + str(score). Or use commas in print()."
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
    G["cmds"] = []
    G["keys"] = set()
    r = Result()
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


def frame(r, keys=()):
    """Run one game frame: call the kid's update(). Returns (cmds, printed, error)."""
    G["cmds"] = []
    G["keys"] = set(keys)
    val, printed, err = call(r, "update")
    return G["cmds"], printed, err


def sim(r, frames, keys=lambda i: ()):
    """Run many frames for checking. Returns (all_cmd_lists, error)."""
    allc = []
    for i in range(frames):
        cmds, _, err = frame(r, keys(i))
        if err:
            return allc, err
        allc.append(cmds)
    return allc, None


def uses(code, *words):
    import re
    return all(re.search(r"\b" + re.escape(w) + r"\b", code) for w in words)


_reset()
