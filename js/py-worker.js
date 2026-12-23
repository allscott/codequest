// Runs Python (Pyodide) off the main thread so a runaway loop can't freeze the page.
let py = null;


self.onmessage = async (ev) => {
  const m = ev.data;
  try {
    if (m.type === "init") {
      const { loadPyodide } = await import(m.indexURL + "pyodide.mjs");
      py = await loadPyodide({ indexURL: m.indexURL });
      py.FS.writeFile("/home/pyodide/stage.py", m.stageSrc);
      py.FS.writeFile("/home/pyodide/minigames.py", m.miniSrc);
      py.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
      py.runPython(m.runnerSrc);
      py.globals.get("_set_images")(JSON.stringify(m.images || {}));
      self.postMessage({ type: "ready" });
    } else if (m.type === "run") {
      const fn = py.globals.get("_run_level");
      const json = fn(m.code, m.setup || "", m.check || "", m.mode || "console", JSON.stringify(m.inject || null));
      fn.destroy();
      self.postMessage({ type: "result", id: m.id, res: JSON.parse(json) });
    } else if (m.type === "mini") {
      const fn = py.globals.get("_start_mini");
      const json = fn(JSON.stringify({ n: m.n, parts: m.parts, player: m.player, day: m.day }));
      fn.destroy();
      self.postMessage({ type: "mini", id: m.id, res: JSON.parse(json) });
    } else if (m.type === "scene") {
      const fn = py.globals.get("_scene_json");
      const json = fn(m.code, m.setup || "", JSON.stringify(m.inject || null), JSON.stringify(m.spec || {}));
      fn.destroy();
      self.postMessage({ type: "scene", id: m.id, res: JSON.parse(json) });
    } else if (m.type === "frame") {
      const fn = py.globals.get("_frame");
      const json = fn(JSON.stringify({ held: m.held || [], pressed: m.pressed || [], clicks: m.clicks || [] }));
      fn.destroy();
      self.postMessage({ type: "frame", id: m.id, res: JSON.parse(json) });
    }
  } catch (e) {
    self.postMessage({ type: "fatal", id: m.id, error: String(e && e.message || e) });
  }
};
