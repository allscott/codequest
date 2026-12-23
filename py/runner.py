import json, stage, tokenize, io, re

def _strip(code):
    # source without comments and strings, so uses() only sees real code
    try:
        toks = tokenize.generate_tokens(io.StringIO(code).readline)
        return " ".join(t.string for t in toks if t.type not in (tokenize.COMMENT, tokenize.STRING))
    except Exception:
        return code

def _missing_globals(code):
    """Functions that assign to a top-level variable without a global line (a silent bug)."""
    import ast
    try:
        tree = ast.parse(code)
    except Exception:
        return []
    top = set()
    for n in tree.body:
        if isinstance(n, ast.Assign):
            for t in n.targets:
                if isinstance(t, ast.Name): top.add(t.id)
        elif isinstance(n, (ast.AugAssign, ast.AnnAssign)) and isinstance(n.target, ast.Name):
            top.add(n.target.id)
    found = []
    for f in tree.body:
        if not isinstance(f, ast.FunctionDef):
            continue
        declared = set()
        params = {a.arg for a in f.args.args}
        assigned = []
        for n in ast.walk(f):
            if isinstance(n, ast.Global): declared.update(n.names)
            if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store) and n.id in top and n.id not in params:
                assigned.append(n.id)
        for name in assigned:
            if name not in declared and (f.name, name) not in found:
                found.append((f.name, name))
    return found

def _global_tip(code):
    miss = _missing_globals(code)
    if not miss:
        return ""
    fn, name = miss[0]
    return (f" TIP: {fn}() changes {name}, but it has no  global {name}  line, so Python makes a separate "
            f"copy that disappears. Add  global {name}  as the first line inside {fn}().")

_OPS = {"Gt": ">", "Lt": "<", "GtE": ">=", "LtE": "<=", "Eq": "==", "NotEq": "!="}
_SAY = {">": "more than", "<": "less than", ">=": "at least", "<=": "at most"}

def _cmp_tip(code, name, op, num):
    """Explain the usual comparison mix-ups when the task means  name op num."""
    import ast
    try:
        tree = ast.parse(code)
    except Exception:
        return None
    seen = []
    for n in ast.walk(tree):
        if isinstance(n, ast.Compare) and len(n.ops) == 1:
            a, b, o = n.left, n.comparators[0], _OPS.get(type(n.ops[0]).__name__)
            if isinstance(b, ast.Name) and b.id == name and isinstance(a, ast.Constant):
                a, b = b, a
                o = {">": "<", "<": ">", ">=": "<=", "<=": ">="}.get(o, o)
            if isinstance(a, ast.Name) and a.id == name and isinstance(b, ast.Constant) and isinstance(b.value, (int, float)):
                seen.append((o, b.value))
    want = f"{name} {op} {num}"
    if not seen:
        return None
    o, k = seen[0]
    if o in ("==", "!="):
        return (f"{o} means EXACTLY equal, so your check only matches the one number {k}. "
                f"The task says {_SAY[op]} {num}, which means lots of numbers. Use {op} instead: {want}")
    if k != num:
        return f"Compare with {num}, the number in the task, not {k}. Like this: {want}"
    if o != op and o[0] != op[0]:
        return f"That's backwards: {o} means {_SAY.get(o, o)}. The task says {_SAY[op]} {num}, so use {want}"
    if o != op:
        extra = f" {op} does NOT count {num} itself." if op in (">", "<") else f" {op} also counts {num} itself."
        return f"Almost! {_SAY[op].capitalize()} {num} is written {want}, not {name} {o} {num}.{extra}"
    return None

def _range_tip(code):
    """Spot  score >= 50-99  (a range written as subtraction)."""
    import ast
    try:
        tree = ast.parse(code)
    except Exception:
        return ""
    for n in ast.walk(tree):
        if isinstance(n, ast.Compare):
            for side in [n.left] + n.comparators:
                if (isinstance(side, ast.BinOp) and isinstance(side.op, ast.Sub)
                        and isinstance(side.left, ast.Constant) and isinstance(side.right, ast.Constant)
                        and isinstance(side.left.value, int) and side.left.value < side.right.value):
                    a, b = side.left.value, side.right.value
                    return (f" TIP: {a}-{b} isn't a range in Python. It's subtraction: {a} minus {b} = {a - b}! "
                            f"To check between two numbers, use and:  x >= {a} and x <= {b}. "
                            f"With elif you often don't need it: elif only runs when the questions above were all No.")
    return ""

# The page calls these with one JSON text and gets one JSON text back.
def _run_level(js):
    global _live
    o = json.loads(js)
    code, setup, check, mode, inject = o["code"], o.get("setup") or "", o.get("check") or "", o.get("mode") or "console", o.get("inject")
    r = stage.run(code, setup, inject)
    _live = r
    res = {"out": r.out, "error": r.error, "ok": None, "msg": "",
           "frames": r.state.get("frames", []) if mode == "grid" else [],
           "hasUpdate": callable(r.ns.get("update")) or callable(r.ns.get("draw")),
           "size": stage.size(r)}
    if check and not r.error:
        bare = _strip(code)
        env = {
            "r": r, "code": code, "out": r.out, "lines": r.lines, "state": r.state, "ns": r.ns,
            "rerun": lambda setup=setup, inject=inject: stage.run(code, setup, inject),
            "call": stage.call, "frame": stage.frame, "sim": stage.sim, "Rect": stage.Rect, "Actor": stage.Actor, "math": __import__("math"),
            "uses": lambda *w: stage.uses(bare, *w),
            "cmp_tip": lambda name, op, num: _cmp_tip(code, name, op, num),
            "COLORS": stage.COLORS, "random": __import__("random"),
            "imgs": _imgs, "texts": _texts, "capture": stage.capture, "count": lambda cmds, k: sum(1 for c in cmds if c[0] == k),
        }
        try:
            exec(check, env)
            ok, msg = env["check"]()
            res["ok"], res["msg"] = bool(ok), str(msg)
        except KeyError as e:
            res["ok"], res["msg"] = False, f"I can't find a variable called {e.args[0]!s}. Did you rename or delete it? Keep the names from the starter code, because the checker looks for them."
        except Exception as e:
            res["ok"], res["msg"] = False, stage.friendly(e)
        if res["ok"] is False:
            res["msg"] += _global_tip(code) + _range_tip(code)
    if mode == "game" and res["hasUpdate"]:
        _live = stage.run(code, setup, inject)  # fresh copy to play
    return json.dumps(res)

def _frame(js):
    ev = json.loads(js)
    cmds, printed, err, snd = stage.frame(_live, ev["held"], ev["pressed"], [tuple(c) for c in ev["clicks"]])
    res = {"cmds": cmds, "out": printed, "error": err, "sounds": snd, "size": stage.size(_live)}
    if getattr(_live, "mini", None):
        res["mini"] = {"state": _live.mini.state, "score": _live.mini.score, "used": _live.kid.events[-20:]}
        _live.kid.events.clear()
    return json.dumps(res)

def _start_mini(js):
    """Start a mini-game that runs on the player's own level code."""
    global _live
    import minigames
    o = json.loads(js)
    _live = minigames.start(o["n"], o["parts"], o["player"], o["day"])
    return json.dumps({"ok": True})

def _set_images(js):
    stage.IMAGES.clear()
    stage.IMAGES.update({k: tuple(v) for k, v in json.loads(js).items()})

_live = None

def _imgs(cmds, name=None):
    """Centers of the pictures drawn in one frame."""
    return [(c[2] + c[4] / 2, c[3] + c[5] / 2) for c in cmds if c[0] == "img" and (name is None or c[1] == name)]

def _texts(cmds):
    return [c[1].lower() for c in cmds if c[0] == "text"]

# ---------------------------------------------------------------- scenes
# Text levels play out on a game screen. This runs the kid's code again and records what it
# really did (variables changing, lines printed, answers returned) so the scene can act it out.
_TRACE_LINES = 20000   # stop watching very long loops, so watching never makes code time out
_TRACE_EVENTS = 300

def _plain(v, depth=0):
    """Anything -> something JSON can hold."""
    if v is None or isinstance(v, (bool, str)):
        return v[:200] if isinstance(v, str) else v
    if isinstance(v, int):
        return v if abs(v) < 10**15 else str(v)[:20]
    if isinstance(v, float):
        return v if v == v and abs(v) < 1e15 else str(v)
    if depth > 3:
        return str(type(v).__name__)
    if isinstance(v, (list, tuple)):
        return [_plain(x, depth + 1) for x in v[:60]]
    if isinstance(v, dict):
        return {str(k): _plain(x, depth + 1) for k, x in list(v.items())[:60]}
    if hasattr(v, "__dict__") and not callable(v):
        return {"_cls": type(v).__name__, **{str(k): _plain(x, depth + 1) for k, x in list(vars(v).items())[:20]}}
    return type(v).__name__

def _scene(code, setup, inject, spec):
    import sys, copy
    watch = spec.get("watch") or []
    events, last, seen = [], [None], [0]

    def snap(ns, n):
        v = {k: _plain(ns[k]) for k in watch if k in ns}
        cur = (json.dumps(v), n)
        if cur != last[0] and len(events) < _TRACE_EVENTS:
            last[0] = cur
            events.append({"v": v, "n": n})

    def tracer(fr, what, arg):
        if fr.f_code.co_filename != "<your code>":
            return None
        seen[0] += 1
        if seen[0] > _TRACE_LINES or len(events) >= _TRACE_EVENTS:
            sys.settrace(None)
            return None
        snap(fr.f_globals, getattr(sys.stdout, "lines", 0))
        return tracer

    old = sys.gettrace()
    sys.settrace(tracer)
    try:
        r = stage.run(code, setup, copy.deepcopy(inject))
    finally:
        sys.settrace(old)
    snap(r.ns or {}, len(r.lines))
    d = {"ev": events, "vars": {k: _plain((r.ns or {}).get(k)) for k in watch}, "lines": r.lines[:60], "error": r.error,
         "tests": [], "calls": [], "evals": []}
    if r.error:
        return d
    for fname, args in spec.get("calls") or []:
        v, o, e = stage.call(r, fname, *copy.deepcopy(args))
        d["calls"].append({"fn": fname, "args": args, "val": _plain(v), "out": o.strip()[:200], "error": e})
    for src in spec.get("evals") or []:
        v, o, e = stage.capture(lambda: eval(src, r.ns))
        d["evals"].append({"val": _plain(v), "error": e})
    for t in spec.get("tests") or []:
        x = stage.run(code, setup, copy.deepcopy(t))
        d["tests"].append({"in": t, "lines": x.lines[:20], "vars": {k: _plain((x.ns or {}).get(k)) for k in watch}, "error": x.error})
    return d

def _scene_json(js):
    o = json.loads(js)
    try:
        return json.dumps(_scene(o["code"], o.get("setup") or "", o.get("inject"), o.get("spec") or {}))
    except BaseException as e:  # a scene is a bonus: it must never break the level
        if isinstance(e, KeyboardInterrupt):
            raise
        return json.dumps(None)
