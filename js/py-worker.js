// Runs Python (Pyodide) off the main thread so a runaway loop can't freeze the page.
// Every message is JSON text in and JSON text out, so each frame is only packed and unpacked once.
const ENTRY = { run: "_run_level", scene: "_scene_json", mini: "_start_mini", frame: "_frame" };
const fns = {};

async function init(m) {
  const { loadPyodide } = await import(m.indexURL + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: m.indexURL });
  py.FS.writeFile("/home/pyodide/stage.py", m.stageSrc);
  py.FS.writeFile("/home/pyodide/minigames.py", m.miniSrc);
  py.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
  py.runPython(m.runnerSrc);
  py.globals.get("_set_images")(JSON.stringify(m.images));
  for (const type in ENTRY) fns[type] = py.globals.get(ENTRY[type]);
  self.postMessage({ type: "ready" });
}

self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === "init") await init(m);
    else self.postMessage({ id: m.id, json: fns[m.type](m.json) });
  } catch (e) {
    self.postMessage({ type: "fatal", id: m.id, error: String(e && e.message || e) });
  }
};
