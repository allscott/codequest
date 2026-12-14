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

def _run_level(code, setup, check, mode, inject_json="null"):
    global _live
    inject = json.loads(inject_json)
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
            res["msg"] += _global_tip(code)
    if mode == "game" and res["hasUpdate"]:
        _live = stage.run(code, setup, inject)  # fresh copy to play
    return json.dumps(res)

def _frame(js):
    ev = json.loads(js)
    cmds, printed, err, snd = stage.frame(_live, ev["held"], ev["pressed"], [tuple(c) for c in ev["clicks"]])
    return json.dumps({"cmds": cmds, "out": printed, "error": err, "sounds": snd, "size": stage.size(_live)})

def _set_images(js):
    stage.IMAGES.clear()
    stage.IMAGES.update({k: tuple(v) for k, v in json.loads(js).items()})

_live = None

def _imgs(cmds, name=None):
    """Centers of the pictures drawn in one frame."""
    return [(c[2] + c[4] / 2, c[3] + c[5] / 2) for c in cmds if c[0] == "img" and (name is None or c[1] == name)]

def _texts(cmds):
    return [c[1].lower() for c in cmds if c[0] == "text"]
