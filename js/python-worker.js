// Worker que corre Python (Pyodide) fuera de la página, para que un ciclo
// infinito no congele la interfaz: si tarda demasiado, la página lo termina.

import { PY_SETUP } from "./python-setup.js?v=20261221a";

let ejecutar = null;

self.onmessage = async (ev) => {
  const m = ev.data;
  if (m.tipo === "iniciar") {
    try {
      const { loadPyodide } = await import(m.base + "pyodide.mjs");
      const pyodide = await loadPyodide({ indexURL: m.base });
      pyodide.runPython(PY_SETUP);
      ejecutar = pyodide.globals.get("_codon_ejecutar");
      self.postMessage({ tipo: "listo" });
    } catch (e) {
      self.postMessage({ tipo: "fallo", mensaje: String((e && e.message) || e) });
    }
  } else if (m.tipo === "ejecutar") {
    let r;
    try {
      r = JSON.parse(ejecutar(m.codigo, JSON.stringify(m.variables)));
    } catch (e) {
      r = { salida: "", error: { tipo: "Interno", mensaje: String((e && e.message) || e) } };
    }
    self.postMessage({ tipo: "resultado", id: m.id, ...r });
  }
};
