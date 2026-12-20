// Compara la salida del estudiante con la esperada, palabra por palabra.
// Los números se comparan con tolerancia; los enteros, de forma exacta.

const ENTERO = /^-?\d+$/;

export function separar(texto) {
  return String(texto).trim().split(/\s+/).filter(Boolean);
}

function igualesToken(obtenido, esperado, tolerancia) {
  if (obtenido === esperado) return true;
  if (ENTERO.test(obtenido) && ENTERO.test(esperado)) return BigInt(obtenido) === BigInt(esperado);
  const a = Number(obtenido), b = Number(esperado);
  if (obtenido !== "" && Number.isFinite(a) && Number.isFinite(b)) {
    // Si se esperaba un entero, solo aceptamos ese entero escrito como decimal (192.0).
    if (ENTERO.test(esperado)) return a === b;
    return Math.abs(a - b) <= tolerancia;
  }
  return false;
}

export function comparar(salida, esperada, tolerancia = 1e-3) {
  const a = separar(salida);
  const b = separar(esperada);
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] === undefined || b[i] === undefined || !igualesToken(a[i], b[i], tolerancia)) {
      return { ok: false, indice: i, obtenido: a[i], esperado: b[i], total: b.length, totalObtenido: a.length };
    }
  }
  return { ok: true };
}

// Mensaje amable que explica por qué no coincide.
export function explicarDiferencia(salida, esperada, r) {
  const s = String(salida).trim();
  const e = String(esperada).trim();
  if (s === "") return "Tu código no imprimió nada. Usa print(...) para mostrar la respuesta.";
  if (/[\[\]]/.test(s) && !/[\[\]]/.test(e))
    return "Tu salida tiene corchetes, como si imprimieras una lista. Prueba con print(*lista) para imprimir solo los elementos.";
  if (/['"]/.test(s) && !/['"]/.test(e))
    return "Tu salida tiene comillas. Seguramente estás imprimiendo una lista o un texto con repr. Imprime los valores directamente.";
  if (/,/.test(s) && !/,/.test(e)) return "Tu salida tiene comas, pero la respuesta esperada usa solo espacios o saltos de línea.";
  if (s.toUpperCase() === e.toUpperCase()) return "Casi: la diferencia está en las mayúsculas y minúsculas.";
  if (r.obtenido === undefined)
    return `A tu salida le faltan cosas: se esperaban ${r.total} valores y solo imprimiste ${r.totalObtenido}.`;
  if (r.esperado === undefined)
    return `Tu salida tiene de más: se esperaban ${r.total} valores y imprimiste ${r.totalObtenido}.`;
  const pos = r.total > 1 ? `El valor número ${r.indice + 1} no coincide.` : "El valor no coincide.";
  return pos;
}
