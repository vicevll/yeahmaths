// Worker que corre Python (Pyodide) fuera de la página, para que un ciclo
// infinito no congele la interfaz: si tarda demasiado, la página lo termina.

import { PY_SETUP } from "./python-setup.js?v=20261221h";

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
      // Una recursión muy profunda (por ejemplo con @lru_cache) puede desbordar
      // la pila del navegador antes de que Python la detenga. En ese caso
      // Pyodide queda inutilizable y hay que reiniciarlo.
      const texto = String((e && e.message) || e);
      const fatal = Boolean(e && e.pyodide_fatal_error) || /fatally failed|call stack/i.test(texto);
      r = fatal
        ? { salida: "", error: { tipo: "PilaDesbordada", mensaje: texto }, reiniciar: true }
        : { salida: "", error: { tipo: "Interno", mensaje: texto } };
    }
    self.postMessage({ tipo: "resultado", id: m.id, ...r });
  }
};
