// Runs Python (Pyodide) off the main thread so a runaway loop can't freeze the page.
let py = null;


self.onmessage = async (ev) => {
  const m = ev.data;
  try {
    if (m.type === "init") {
      const { loadPyodide } = await import(m.indexURL + "pyodide.mjs");
      py = await loadPyodide({ indexURL: m.indexURL });
      py.FS.writeFile("/home/pyodide/stage.py", m.stageSrc);
      py.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
      py.runPython(m.runnerSrc);
      self.postMessage({ type: "ready" });
    } else if (m.type === "run") {
      const fn = py.globals.get("_run_level");
      const json = fn(m.code, m.setup || "", m.check || "", m.mode || "console", JSON.stringify(m.inject || null));
      fn.destroy();
      self.postMessage({ type: "result", id: m.id, res: JSON.parse(json) });
    } else if (m.type === "frame") {
      const fn = py.globals.get("_frame");
      const keys = py.toPy(m.keys || []);
      const json = fn(keys);
      keys.destroy(); fn.destroy();
      self.postMessage({ type: "frame", id: m.id, res: JSON.parse(json) });
    }
  } catch (e) {
    self.postMessage({ type: "fatal", id: m.id, error: String(e && e.message || e) });
  }
};
