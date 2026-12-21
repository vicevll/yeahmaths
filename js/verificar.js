// Compara la salida del estudiante con la esperada.
//
// Primero se compara palabra por palabra. Si la respuesta esperada es solo de
// números y eso falla, se comparan los números que aparecen en la salida, en
// orden: así se aceptan "La hipotenusa mide 5.0", "1:2:5", "[19, 22]" o
// "1 -> 3". Los decimales se comparan con tolerancia; los enteros, exactos.

const ENTERO = /^-?\d+$/;
const NUMERO_COMPLETO = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
// Un número suelto dentro de un texto. El signo menos solo cuenta si no viene
// pegado a otro número (en "1-3" son el 1 y el 3, no el 1 y el -3).
const NUMERO_EN_TEXTO = /(?<![\d.])-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

export function separar(texto) {
  return String(texto).trim().split(/\s+/).filter(Boolean);
}

export function numerosDe(texto) {
  return String(texto).match(NUMERO_EN_TEXTO) || [];
}

function igualesToken(obtenido, esperado, tolerancia) {
  if (obtenido === esperado) return true;
  if (ENTERO.test(obtenido) && ENTERO.test(esperado)) return BigInt(obtenido) === BigInt(esperado);
  const a = Number(obtenido), b = Number(esperado);
  if (obtenido !== "" && Number.isFinite(a) && Number.isFinite(b)) {
    // Si se esperaba un entero, solo aceptamos ese mismo entero escrito como decimal (192.0).
    if (ENTERO.test(esperado)) return a === b;
    return Math.abs(a - b) <= tolerancia;
  }
  return false;
}

function compararListas(a, b, tolerancia) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] === undefined || b[i] === undefined || !igualesToken(a[i], b[i], tolerancia)) {
      return { ok: false, indice: i, obtenido: a[i], esperado: b[i], total: b.length, totalObtenido: a.length };
    }
  }
  return { ok: true };
}

const soloNumeros = (tokens) => tokens.length > 0 && tokens.every((t) => NUMERO_COMPLETO.test(t));

export function comparar(salida, esperada, tolerancia = 1e-3) {
  const b = separar(esperada);
  const estricta = compararListas(separar(salida), b, tolerancia);
  if (estricta.ok || !soloNumeros(b)) return { ...estricta, tolerancia };
  const flexible = compararListas(numerosDe(salida), b, tolerancia);
  return { ...flexible, flexible: true, tolerancia };
}

// Mensaje amable que explica por qué no coincide.
export function explicarDiferencia(salida, esperada, r) {
  const s = String(salida).trim();
  if (s === "") return "Tu código no imprimió nada. Usa print(...) para mostrar la respuesta.";
  if (r.flexible && r.totalObtenido === 0)
    return "Tu salida no tiene ningún número. Revisa que estés imprimiendo el resultado y no solo un texto.";
  const cuantos = (n) => (n === 1 ? "1 número" : `${n} números`);
  if (r.obtenido === undefined)
    return `Faltan valores: se esperaban ${cuantos(r.total)} y tu programa imprimió ${cuantos(r.totalObtenido)}.`;
  if (r.esperado === undefined)
    return `Sobran valores: se esperaban ${cuantos(r.total)} y tu programa imprimió ${cuantos(r.totalObtenido)}. Revisa que no estés imprimiendo números de más.`;
  const a = Number(r.obtenido), e = Number(r.esperado);
  const donde = r.total > 1 ? `El número ${r.indice + 1} de la respuesta` : "La respuesta";
  if (Number.isFinite(a) && Number.isFinite(e) && !ENTERO.test(r.esperado) && Math.abs(a - e) <= Math.max(1e-9, r.tolerancia * 100))
    return `${donde} está muy cerca pero no basta la precisión: imprimiste ${r.obtenido} y lo correcto es ${r.esperado}. Imprime más decimales o redondea menos.`;
  return `${donde} no coincide: imprimiste ${r.obtenido} y lo correcto es ${r.esperado}.`;
}
