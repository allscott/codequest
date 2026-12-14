import json, stage, tokenize, io, re

def _strip(code):
    # source without comments and strings, so uses() only sees real code
    try:
        toks = tokenize.generate_tokens(io.StringIO(code).readline)
        return " ".join(t.string for t in toks if t.type not in (tokenize.COMMENT, tokenize.STRING))
    except Exception:
        return code

def _run_level(code, setup, check, mode, inject_json="null"):
    global _live
    inject = json.loads(inject_json)
    r = stage.run(code, setup, inject)
    _live = r
    res = {"out": r.out, "error": r.error, "ok": None, "msg": "",
           "frames": r.state.get("frames", []) if mode == "grid" else [],
           "hasUpdate": callable(r.ns.get("update"))}
    if check and not r.error:
        bare = _strip(code)
        env = {
            "r": r, "code": code, "out": r.out, "lines": r.lines, "state": r.state, "ns": r.ns,
            "rerun": lambda setup=setup, inject=inject: stage.run(code, setup, inject),
            "call": stage.call, "frame": stage.frame, "sim": stage.sim,
            "uses": lambda *w: stage.uses(bare, *w),
            "COLORS": stage.COLORS, "random": __import__("random"),
        }
        try:
            exec(check, env)
            ok, msg = env["check"]()
            res["ok"], res["msg"] = bool(ok), str(msg)
        except Exception as e:
            res["ok"], res["msg"] = False, "The checker got confused: " + stage.friendly(e)
    if mode == "game" and res["hasUpdate"]:
        _live = stage.run(code, setup, inject)  # fresh copy to play
    return json.dumps(res)

def _frame(keys):
    cmds, printed, err = stage.frame(_live, keys)
    return json.dumps({"cmds": cmds, "out": printed, "error": err})

_live = None
