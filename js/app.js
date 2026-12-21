import { PROBLEMAS, MODULOS, DECIMALES, variablesCompletas, pruebasDe } from "./problemas.js?v=20261221j";
import { comparar, explicarDiferencia } from "./verificar.js?v=20261221j";

// ---------------------------------------------------------------------------
// Configuración

const PYODIDE_BASE = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
const CLAVE = "yeahmaths.progreso.v1";
const LIMITE_MS = 10000;

// Los niveles son los conjuntos de números, de los naturales a los cuaterniones.
const XP_TOTAL = PROBLEMAS.reduce((t, p) => t + p.xp, 0);
const NIVELES = [
  { xp: 0, simbolo: "ℕ", nombre: "Natural" },
  { xp: 40, simbolo: "ℤ", nombre: "Entero" },
  { xp: 100, simbolo: "ℚ", nombre: "Racional" },
  { xp: 180, simbolo: "ℝ", nombre: "Real" },
  { xp: 270, simbolo: "ℂ", nombre: "Complejo" },
  { xp: XP_TOTAL, simbolo: "ℍ", nombre: "Cuaternión" },
];

const app = document.getElementById("app");
const chip = document.getElementById("chip-nivel");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const recortarTexto = (s, n) => {
  const t = String(s).replace(/\n$/, "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

// ---------------------------------------------------------------------------
// Íconos

const ICONOS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  derecha: '<path d="M9 6l6 6-6 6"/>',
  izquierda: '<path d="M15 6l-6 6 6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
};

const icono = (n, clase = "") =>
  `<svg class="icono ${clase}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[n]}</svg>`;

// ---------------------------------------------------------------------------
// Progreso guardado en localStorage

const estadoNuevo = () => ({
  version: 1,
  resueltos: {}, // id -> fecha ISO
  intentos: {}, // id -> envíos
  codigo: {}, // id -> borrador
  pistas: {}, // id -> pistas vistas
  modoLibre: false,
  recien: null, // último resuelto, para animar su decimal en el inicio
});

let almacenamientoOk = true;

function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE));
    if (s && s.version === 1) return { ...estadoNuevo(), ...s };
  } catch {
    almacenamientoOk = false;
  }
  return estadoNuevo();
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
    almacenamientoOk = true;
  } catch {
    almacenamientoOk = false;
  }
}

let estado = cargar();

window.addEventListener("storage", (e) => {
  if (e.key === CLAVE) {
    estado = cargar();
    pintarChip();
  }
});

const indice = (id) => PROBLEMAS.findIndex((p) => p.id === id);
const resuelto = (id) => Boolean(estado.resueltos[id]);
const intentado = (id) => !resuelto(id) && (estado.intentos[id] || 0) > 0;
const desbloqueado = (i) =>
  estado.modoLibre || i === 0 || resuelto(PROBLEMAS[i].id) || resuelto(PROBLEMAS[i - 1].id);
const xpActual = () => PROBLEMAS.reduce((t, p) => t + (resuelto(p.id) ? p.xp : 0), 0);
const cantidadResueltos = () => PROBLEMAS.filter((p) => resuelto(p.id)).length;
const siguientePendiente = () => PROBLEMAS.find((p, i) => !resuelto(p.id) && desbloqueado(i)) || null;
const moduloDe = (p) => MODULOS.find((m) => m.id === p.modulo);
const numeroUnidad = (p) => MODULOS.indexOf(moduloDe(p)) + 1;
const delModulo = (m) => PROBLEMAS.filter((p) => p.modulo === m.id);
const numeroProblema = (p) => `${numeroUnidad(p)}.${delModulo(moduloDe(p)).indexOf(p) + 1}`;

function estadoDe(p, i) {
  if (resuelto(p.id)) return "resuelto";
  if (!desbloqueado(i)) return "bloqueado";
  if (intentado(p.id)) return "intentado";
  return "disponible";
}

function nivelDe(xp) {
  let k = 0;
  for (let i = 0; i < NIVELES.length; i++) if (xp >= NIVELES[i].xp) k = i;
  const actual = NIVELES[k];
  const siguiente = NIVELES[k + 1] || null;
  const progreso = siguiente ? (xp - actual.xp) / (siguiente.xp - actual.xp) : 1;
  return { actual, siguiente, progreso };
}

function fechaLegible(iso) {
  try {
    return new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

function pintarChip() {
  const xp = xpActual();
  const n = nivelDe(xp);
  chip.innerHTML = `<span>${xp} XP</span><span class="chip-simbolo" aria-hidden="true">${n.actual.simbolo}</span>`;
  chip.setAttribute("aria-label", `${xp} XP, nivel ${n.actual.nombre}. Ver mi progreso`);
}

// ---------------------------------------------------------------------------
// Python en un Worker

class Python {
  constructor() {
    this.estado = "apagado";
    this.oyentes = new Set();
    this.worker = null;
    this.cuenta = 0;
    this.pendientes = new Map();
  }
  escuchar(fn) {
    this.oyentes.add(fn);
    fn(this.estado);
    return () => this.oyentes.delete(fn);
  }
  cambiar(e) {
    this.estado = e;
    this.oyentes.forEach((f) => f(e));
  }
  iniciar() {
    if (this.worker) return this.listo;
    this.cambiar("cargando");
    this.worker = new Worker(new URL("./python-worker.js?v=20261221j", import.meta.url), { type: "module" });
    this.listo = new Promise((res, rej) => {
      this.worker.onmessage = (ev) => {
        const m = ev.data;
        if (m.tipo === "listo") {
          this.cambiar("listo");
          res();
        } else if (m.tipo === "fallo") {
          this.apagar("fallo");
          rej(new Error(m.mensaje));
        } else if (m.tipo === "resultado") {
          const p = this.pendientes.get(m.id);
          if (p) {
            this.pendientes.delete(m.id);
            clearTimeout(p.reloj);
            this.cambiar("listo");
            p.res(m);
          }
          if (m.reiniciar) {
            this.apagar();
            this.iniciar();
          }
        }
      };
      this.worker.onerror = (e) => {
        e.preventDefault?.();
        this.apagar("fallo");
        rej(new Error(e.message || "No se pudo iniciar Python"));
      };
    });
    this.listo.catch(() => {});
    this.worker.postMessage({ tipo: "iniciar", base: PYODIDE_BASE });
    return this.listo;
  }
  apagar(nuevoEstado = "apagado") {
    if (this.worker) this.worker.terminate();
    this.worker = null;
    this.cambiar(nuevoEstado);
  }
  async ejecutar(codigo, variables) {
    await this.iniciar();
    this.cambiar("ocupado");
    const id = ++this.cuenta;
    return new Promise((res) => {
      const reloj = setTimeout(() => {
        this.pendientes.delete(id);
        this.apagar();
        res({ salida: "", error: { tipo: "Tiempo", mensaje: `Se detuvo después de ${LIMITE_MS / 1000} segundos.` } });
        this.iniciar(); // se vuelve a cargar para el próximo intento
      }, LIMITE_MS);
      this.pendientes.set(id, { res, reloj });
      this.worker.postMessage({ tipo: "ejecutar", id, codigo, variables });
    });
  }
}

const python = new Python();

const ESTADOS_PY = {
  apagado: "Python en pausa",
  cargando: "Cargando Python…",
  listo: "Python listo",
  ocupado: "Ejecutando…",
  fallo: "Python no cargó",
};

// ---------------------------------------------------------------------------
// Errores de Python explicados en español

const EXPLICACIONES = {
  SyntaxError:
    "Python no entiende cómo está escrita esta línea. Revisa los paréntesis, las comillas y los dos puntos (:) al final de las líneas con if, for, while o def.",
  IndentationError:
    "Hay un problema de sangría. Las líneas dentro de un for, while, if o def deben ir corridas 4 espacios a la derecha, y las demás deben quedar alineadas con el resto.",
  TabError: "Mezclaste tabulaciones y espacios para la sangría. Usa solo espacios (la tecla Tab del editor pone 4).",
  NameError:
    "Usaste un nombre que Python no conoce. ¿Está bien escrito? Las mayúsculas y minúsculas importan, y los textos van entre comillas.",
  UnboundLocalError: "Usaste una variable antes de darle un valor.",
  TypeError:
    "Estás combinando tipos de datos que no se pueden mezclar así, por ejemplo un texto con un número. Para pegar un número a un texto, conviértelo con str().",
  IndexError: "Intentaste usar una posición que no existe. Las posiciones parten en 0 y la última es len(...) − 1.",
  KeyError: "Buscaste en un diccionario una clave que no está.",
  ZeroDivisionError: "Dividiste por cero.",
  ValueError: "El valor no sirve para esa operación, por ejemplo int(\"hola\") o la raíz de un número negativo.",
  AttributeError: "Ese tipo de dato no tiene el método o atributo que usaste. Revisa cómo lo escribiste.",
  ModuleNotFoundError: "Ese módulo no está disponible aquí. Para este curso basta con Python normal, sin instalar nada.",
  ImportError: "Ese módulo no está disponible aquí. Para este curso basta con Python normal, sin instalar nada.",
  RecursionError:
    "Una función se llamó a sí misma demasiadas veces. ¿Tiene un caso base que detenga la recursión, y cada llamada se acerca a él?",
  OverflowError: "Un número decimal se hizo demasiado grande para Python.",
  MemoryError: "Tu código usó demasiada memoria. Si estás calculando una potencia gigante, usa un algoritmo que tome el resto en cada paso.",
  PilaDesbordada:
    "Tu función se llamó a sí misma demasiadas veces seguidas y Python tuvo que reiniciarse. Si usas recursión, revisa el caso base o prueba con un ciclo o una lista, como en la programación dinámica.",
  Tiempo:
    "Tu código tardó más de 10 segundos y se detuvo. Puede que haya un ciclo while que nunca termina, o una cuenta demasiado grande, como elevar a un exponente gigante sin tomar el resto en cada paso.",
};

function htmlError(err, previo = "") {
  let explicacion = EXPLICACIONES[err.tipo] || "Python encontró un error al ejecutar tu código.";
  if (err.tipo === "NameError") {
    const m = /name '(.+?)' is not defined/.exec(err.mensaje || "");
    if (m) explicacion = `Python no conoce el nombre «${m[1]}». ¿Está bien escrito? Las mayúsculas y minúsculas importan, y los textos van entre comillas.`;
  }
  if (err.tipo === "RuntimeError" && /input\(\)/.test(err.mensaje || "")) explicacion = err.mensaje;
  const donde = err.linea ? ` en la línea ${err.linea}` : "";
  const crudo = err.tipo === "Tiempo" || err.tipo === "PilaDesbordada" ? "" : `<pre class="error-crudo">${esc(err.tipo)}: ${esc(err.mensaje || "")}</pre>`;
  const antes = previo ? `${esc(previo)} ` : "";
  return `<div class="resultado error" role="alert"><h3>Error${donde}</h3><p>${antes}${esc(explicacion)}</p>${crudo}</div>`;
}

// ---------------------------------------------------------------------------
// Mostrar valores como código Python

function pyRepr(v) {
  if (typeof v === "string") {
    if (v.includes("\n")) return `"""${v}"""`;
    return JSON.stringify(v);
  }
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) {
    const items = v.length > 16 ? [...v.slice(0, 16).map(pyRepr), "..."] : v.map(pyRepr);
    return `[${items.join(", ")}]`;
  }
  if (v && typeof v === "object") return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${pyRepr(x)}`).join(", ")}}`;
  return String(v);
}

const variablesComoCodigo = (vars) =>
  Object.entries(vars)
    .map(([k, v]) => `${k} = ${pyRepr(v)}`)
    .join("\n");

// ---------------------------------------------------------------------------
// π: cada desafío resuelto revela un decimal

function hitoPi(n) {
  if (n === DECIMALES.length)
    return "Calculaste los 20 decimales. La NASA usa 15 para navegar sondas por el sistema solar, y con menos de 40 ya se podría medir el contorno del universo observable con un error del tamaño de un átomo.";
  if (n >= 15) return "Con 15 decimales tienes lo mismo que usa la NASA para navegar sondas por el sistema solar.";
  if (n >= 7)
    return "Con 7 decimales igualas a Zu Chongzhi, que en el siglo V calculó π con una precisión que nadie superó durante casi mil años.";
  if (n >= 2) return "Ya tienes 3.14: la precisión que logró Arquímedes hacia el año 250 a. C. con polígonos de 96 lados.";
  if (n === 1) return "Primer decimal calculado. Cada desafío que resuelves agrega el siguiente.";
  return "Cada desafío que resuelves calcula un decimal más de π. Resuelve el primero para empezar.";
}

function displayPi({ animar = null } = {}) {
  const sig = siguientePendiente();
  const cifras = PROBLEMAS.map((p, i) => {
    const ok = resuelto(p.id);
    const clase = ["pi-cifra", ok ? "revelada" : "", sig && sig.id === p.id ? "siguiente" : "", animar === p.id ? "aparece" : ""]
      .filter(Boolean)
      .join(" ");
    const etiqueta = `Decimal ${i + 1}: ${ok ? DECIMALES[i] : "sin calcular"}. Desafío ${numeroProblema(p)}, ${p.titulo}`;
    return `<a class="${clase}" href="#/p/${p.id}" aria-label="${esc(etiqueta)}" title="${esc(`${numeroProblema(p)} ${p.titulo}`)}">${ok ? DECIMALES[i] : "·"}</a>`;
  });
  return `<div class="pi"><span class="pi-cabeza" aria-hidden="true">3.</span>${cifras.join("")}</div>`;
}

const TEXTO_ESTADO = {
  resuelto: "resuelto",
  bloqueado: "bloqueado",
  intentado: "intentado, sin resolver",
  disponible: "sin empezar",
};

// ---------------------------------------------------------------------------
// Editor (CodeMirror si cargó; si no, un textarea)

function crearEditor(contenedor, valor, { alCambiar, alEjecutar }) {
  if (window.CodeMirror) {
    const cm = window.CodeMirror(contenedor, {
      value: valor,
      mode: "python",
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      matchBrackets: true,
      autoCloseBrackets: true,
      lineWrapping: true,
      scrollbarStyle: "null", // el editor se desplaza igual, pero sin barra visible
      screenReaderLabel: "Editor de código Python",
      extraKeys: {
        Tab: (c) => (c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end")),
        "Shift-Tab": (c) => c.indentSelection("subtract"),
        "Ctrl-Enter": () => alEjecutar(),
        "Cmd-Enter": () => alEjecutar(),
      },
    });
    let marcada = null;
    cm.on("change", () => {
      if (marcada !== null) {
        const linea = marcada;
        marcada = null;
        try {
          cm.removeLineClass(linea, "background", "linea-error");
        } catch {
          // la línea ya no existe
        }
      }
      alCambiar(cm.getValue());
    });
    return {
      valor: () => cm.getValue(),
      poner(v) {
        marcada = null;
        cm.setValue(v);
      },
      marcar(linea) {
        if (!linea || linea > cm.lineCount()) return;
        marcada = cm.addLineClass(linea - 1, "background", "linea-error");
      },
      foco: () => cm.focus(),
      refrescar: () => cm.refresh(),
    };
  }
  const ta = document.createElement("textarea");
  ta.className = "editor-texto";
  ta.value = valor;
  ta.spellcheck = false;
  ta.setAttribute("aria-label", "Editor de código Python");
  ta.addEventListener("input", () => alCambiar(ta.value));
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end");
      alCambiar(ta.value);
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      alEjecutar();
    }
  });
  contenedor.appendChild(ta);
  return { valor: () => ta.value, poner: (v) => (ta.value = v), marcar() {}, foco: () => ta.focus(), refrescar() {} };
}

// ---------------------------------------------------------------------------
// Vistas

function marcarNav(ruta) {
  document.querySelectorAll(".nav a").forEach((a) => {
    if (a.dataset.ruta === ruta) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function avisoAlmacenamiento() {
  return almacenamientoOk
    ? ""
    : `<p class="aviso-almacen">Tu navegador no deja guardar datos de esta página, así que tu progreso se perderá al cerrarla. Si estás en modo incógnito, prueba en una ventana normal.</p>`;
}

function vistaInicio() {
  document.title = "yeahmaths: matemáticas que se programan";
  marcarNav("inicio");
  document.body.classList.add("en-inicio");
  const n = cantidadResueltos();
  const sig = siguientePendiente();
  const total = PROBLEMAS.length;
  const animar = estado.recien;

  const accion = sig
    ? `<a class="boton primario" href="#/p/${sig.id}">${n === 0 ? "Empezar" : "Continuar"} con ${esc(sig.titulo)}</a>`
    : `<a class="boton primario" href="#/progreso">Ver mi progreso</a>`;

  // El curso se lee como un archivo de código. En el margen, donde irían los
  // números de línea, van los decimales de π que se van revelando.
  const unidades = MODULOS.map((m, k) => {
    const del = delModulo(m);
    const hechos = del.filter((p) => resuelto(p.id)).length;
    const filas = del
      .map((p) => {
        const i = indice(p.id);
        const est = estadoDe(p, i);
        const esSig = sig && sig.id === p.id;
        // Un solo dato a la derecha: el estado si dice algo; si no, los XP.
        const marca = est === "resuelto" ? icono("check") : esSig ? "siguiente" : est === "intentado" ? "intentado" : `${p.xp} XP`;
        return `
        <li>
          <a class="linea ${est}${esSig ? " es-siguiente" : ""}" href="#/p/${p.id}">
            <span class="margen${animar === p.id ? " aparece" : ""}" title="Decimal ${i + 1} de π" aria-hidden="true">${resuelto(p.id) ? DECIMALES[i] : "·"}</span>
            <span class="linea-num">${numeroProblema(p)}</span>
            <span class="linea-titulo">${esc(p.titulo)}</span>
            <span class="linea-marca" aria-hidden="true">${marca}</span>
            <span class="sr">${p.xp} XP, ${TEXTO_ESTADO[est]}</span>
          </a>
        </li>`;
      })
      .join("");
    return `
    <section aria-labelledby="unidad-${k + 1}">
      <div class="linea linea-unidad">
        <span class="margen" aria-hidden="true">${k === 0 ? "3." : ""}</span>
        <h2 id="unidad-${k + 1}" title="${esc(m.descripcion)}"><span aria-hidden="true"># </span>${esc(m.titulo)}</h2>
        <span class="linea-marca">${hechos}/${del.length}</span>
      </div>
      <ol>${filas}</ol>
    </section>`;
  }).join("");

  app.innerHTML = `
  ${avisoAlmacenamiento()}
  <div class="curso">
    <header class="portada">
      <div class="portada-texto">
        <h1>Matemáticas que se programan</h1>
        <p>Aprende Python desde cero resolviendo ${total} problemas, de Pitágoras a Arquímedes.</p>
      </div>
      <div class="portada-accion">
        ${accion}
        <div class="barra-progreso" aria-hidden="true"><span style="width:${(100 * n) / total}%"></span></div>
        <p>${n} de ${total} resueltos</p>
      </div>
    </header>
    <div class="archivo-curso">${unidades}</div>
    <p class="hito"><span>Los números del margen son los decimales de π. ${hitoPi(n)}</span><span>Tu progreso se guarda solo en este navegador.</span></p>
  </div>`;

  if (animar) {
    estado.recien = null;
    guardar();
  }
}

function vistaNoEncontrada() {
  document.title = "Página no encontrada · yeahmaths";
  marcarNav(null);
  app.innerHTML = `
  <div class="contenedor">
    <section class="vacio">
      <h1>Esa página no existe</h1>
      <p>Puede que el enlace esté mal escrito.</p>
      <a class="boton primario" href="#/">Ir al curso</a>
    </section>
  </div>`;
}

function vistaProblema(id) {
  const i = indice(id);
  if (i < 0) return vistaNoEncontrada();
  const p = PROBLEMAS[i];
  const m = moduloDe(p);
  const k = numeroUnidad(p);
  const num = numeroProblema(p);
  const anterior = PROBLEMAS[i - 1];
  const siguiente = PROBLEMAS[i + 1];
  document.title = `${num} ${p.titulo} · yeahmaths`;
  marcarNav("inicio");
  document.body.classList.add("sin-barra");

  const puntos = delModulo(m)
    .map((q) => {
      const est = estadoDe(q, indice(q.id));
      return `<li><a class="punto-unidad ${est}${q.id === p.id ? " actual" : ""}" href="#/p/${q.id}" aria-label="${esc(`${numeroProblema(q)} ${q.titulo}, ${TEXTO_ESTADO[est]}`)}" ${q.id === p.id ? 'aria-current="page"' : ""} title="${esc(`${numeroProblema(q)} ${q.titulo}`)}">${numeroProblema(q)}</a></li>`;
    })
    .join("");

  const subbarra = `
  <div class="subbarra">
    <div class="contenedor subbarra-interior">
      <nav class="migas" aria-label="Ubicación">
        <a href="#/"><span class="marca-pi" aria-hidden="true">π</span>yeahmaths</a><span class="migas-unidad"><i aria-hidden="true">/</i>${esc(m.titulo)}</span>
      </nav>
      <ol class="puntos" aria-label="Desafíos de la unidad ${k}">${puntos}</ol>
      <div class="vecinos">
        ${anterior ? `<a class="boton-icono" href="#/p/${anterior.id}" aria-label="Desafío anterior: ${esc(anterior.titulo)}" title="Anterior: ${esc(anterior.titulo)}">${icono("izquierda")}</a>` : ""}
        ${siguiente ? `<a class="boton-icono" href="#/p/${siguiente.id}" aria-label="Desafío siguiente: ${esc(siguiente.titulo)}" title="Siguiente: ${esc(siguiente.titulo)}">${icono("derecha")}</a>` : ""}
      </div>
    </div>
  </div>`;

  const cabeza = `
  <header class="desafio-cabeza">
    <h1><span>${num}</span> ${esc(p.titulo)}</h1>
    <p class="desafio-meta">${p.xp} XP<span class="insignia-resuelto" id="insignia" ${resuelto(p.id) ? "" : "hidden"}>${icono("check")}<span>Resuelto${estado.resueltos[p.id] ? ` el ${fechaLegible(estado.resueltos[p.id])}` : ""}</span></span></p>
  </header>`;

  if (!desbloqueado(i)) {
    app.innerHTML = `
    ${subbarra}
    <div class="contenedor pagina-desafio">
      ${cabeza}
      <section class="bloqueado-msg">
        <h2>Este desafío todavía está bloqueado</h2>
        <p>Se desbloquea cuando resuelvas <a href="#/p/${anterior.id}">${numeroProblema(anterior)} ${esc(anterior.titulo)}</a>. Si prefieres saltar de un tema a otro, activa el modo libre en <a href="#/progreso">Progreso</a>.</p>
      </section>
    </div>`;
    return;
  }

  document.body.classList.add("en-desafio");
  const varsEjemplo = variablesCompletas(p, p.ejemplo);
  const salidaEjemplo = p.resolver(varsEjemplo);
  // Nombres de las variables del desafío, como "<code>a</code> y <code>b</code>".
  const nombres = Object.keys(p.ejemplo).map((k) => `<code>${esc(k)}</code>`);
  const listaNombres = nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}` : nombres[0];
  const vistas = Math.min(estado.pistas[p.id] || 0, p.pistas.length);
  const codigoInicial = estado.codigo[p.id] ?? p.plantilla;
  const pestanaInicial = resuelto(p.id) || estado.codigo[p.id] !== undefined ? "desafio" : "teoria";
  // Las pruebas de Comprobar: fijas, así la respuesta correcta nunca cambia.
  const pruebas = pruebasDe(p);

  app.innerHTML = `
  ${avisoAlmacenamiento()}
  ${subbarra}
  <div class="selector-vista" aria-label="Qué mostrar">
    <button type="button" id="vista-leccion" aria-controls="col-izq">Lección</button>
    <button type="button" id="vista-codigo" aria-controls="col-der">Código</button>
  </div>
  <div class="contenedor pagina-desafio">
    <div class="desafio-grid" id="desafio-grid">
      <div class="col-izq" id="col-izq">
        ${cabeza}
        <div class="pestanas" role="tablist" aria-label="Contenido del desafío">
          <button type="button" role="tab" id="tab-teoria" aria-controls="panel-teoria">Teoría</button>
          <button type="button" role="tab" id="tab-desafio" aria-controls="panel-desafio">Desafío</button>
        </div>
        <section class="panel prosa" role="tabpanel" id="panel-teoria" aria-labelledby="tab-teoria">
          ${p.leccion}
          <button type="button" class="boton secundario ir-desafio" id="ir-desafio">Ir al desafío ${icono("derecha")}</button>
        </section>
        <section class="panel" role="tabpanel" id="panel-desafio" aria-labelledby="tab-desafio">
          <h2 class="panel-titulo">Tu desafío</h2>
          <div class="prosa">${p.enunciado}</div>
          <h3 class="seccion-titulo">Datos que recibes</h3>
          <p class="nota-datos">Estas variables ya existen cuando tu código empieza: no las crees tú. En cada prueba traen otros valores, así que calcula con sus nombres, no con números escritos a mano.</p>
          <dl class="lista-datos">
            ${p.datos
              .map(
                ([nombre, valores, descripcion]) => `
            <div class="var-dato">
              <dt><code>${esc(nombre)}</code></dt>
              <dd>
                <span class="var-desc">${esc(mayuscula(descripcion))}.</span>
                <span class="var-rango">${esc(mayuscula(valores))}.</span>
              </dd>
            </div>`
              )
              .join("")}
          </dl>
          <h3 class="seccion-titulo">Qué debes imprimir</h3>
          <p class="que-imprimir">${p.salida}</p>
          <h3 class="seccion-titulo">Ejemplo paso a paso</h3>
          <div class="ejemplo">
            <div>
              <h4>Datos del ejemplo</h4>
              <pre class="code">${esc(variablesComoCodigo(varsEjemplo))}</pre>
            </div>
            <div>
              <h4>Salida esperada</h4>
              <pre class="code salida-esperada">${esc(salidaEjemplo)}</pre>
            </div>
          </div>
          <div class="prosa explicacion">${p.explicacion}</div>
          <h3 class="seccion-titulo">Las 2 pruebas de Comprobar</h3>
          <p class="nota-datos">Al presionar <b>Comprobar</b>, tu programa corre con estos dos datos, que son distintos a los del ejemplo. Son siempre los mismos, así que la respuesta correcta nunca cambia. <b>Basta con que una de las dos dé bien</b> para resolver el desafío.</p>
          <ol class="lista-pruebas" id="lista-pruebas">
            ${pruebas
              .map(
                (t, j) => `
            <li class="prueba-item" data-prueba="${j}">
              <p class="prueba-nombre"><span class="prueba-marca" aria-hidden="true"></span>Prueba ${j + 1}<span class="prueba-estado"></span></p>
              <pre class="code">${esc(recortarTexto(variablesComoCodigo(t.vars), 700))}</pre>
            </li>`
              )
              .join("")}
          </ol>
          <h3 class="seccion-titulo">Cuidado con</h3>
          <ul class="lista-cuidado">
            ${p.cuidado.map((t) => `<li>${t}</li>`).join("")}
          </ul>
          <div class="pistas" id="pistas" ${vistas ? "" : "hidden"}>
            <h3>Pistas</h3>
            <ol id="lista-pistas">${p.pistas.slice(0, vistas).map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
          </div>
          <div class="despues" id="despues" ${resuelto(p.id) ? "" : "hidden"}>
            <h3>Solución de referencia</h3>
            <p>Hay muchas formas correctas de resolverlo. Esta es una:</p>
            <pre class="code">${esc(p.referencia)}</pre>
            <div class="dato">
              <h3>¿Sabías que…?</h3>
              <p>${esc(p.dato)}</p>
            </div>
          </div>
        </section>
        <details class="pc">
          <summary><h2>¿Prefieres usar Python en tu computador?</h2></summary>
          <div class="pc-cuerpo">
            <p>Genera un conjunto de datos, resuélvelo con tu propio programa y pega aquí la respuesta. Los datos vienen como texto plano, así que tendrás que leerlos con <code>open()</code> y separarlos con <code>split()</code>.</p>
            <button type="button" class="boton secundario" id="pc-generar">Generar datos</button>
            <div id="pc-zona" hidden>
              <label class="etiqueta" for="pc-datos">Datos</label>
              <textarea id="pc-datos" class="area mono" rows="5" readonly></textarea>
              <button type="button" class="boton texto" id="pc-descargar">Descargar datos (.txt)</button>
              <label class="etiqueta" for="pc-respuesta">Tu respuesta</label>
              <textarea id="pc-respuesta" class="area mono" rows="4" spellcheck="false"></textarea>
              <button type="button" class="boton primario" id="pc-comprobar">Comprobar respuesta</button>
              <div id="pc-resultado" aria-live="polite"></div>
            </div>
          </div>
        </details>
      </div>

      <div class="col-der" id="col-der">
        <div class="editor-caja">
          <div class="editor-barra">
            <span class="archivo">solucion.py</span>
            <span class="py-estado" id="py-estado" data-estado="apagado">${ESTADOS_PY.apagado}</span>
            <button type="button" class="boton texto chico" id="btn-restaurar">Restaurar</button>
          </div>
          <div id="editor" class="editor"></div>
        </div>
        <div class="panel-salida" id="panel-salida">
          <section class="consola" aria-labelledby="titulo-salida">
            <div class="consola-barra"><h2 id="titulo-salida">Salida</h2></div>
            <pre id="salida" class="vacia">Aquí aparecerá lo que imprima tu código.</pre>
          </section>
          <div id="resultado" aria-live="polite"></div>
        </div>
      </div>
    </div>
  </div>

  <div class="barra-accion">
      <div class="barra-accion-interior">
        <button type="button" class="boton secundario" id="btn-pista"><span id="texto-pista"></span></button>
        <span class="atajo">Ctrl + Enter</span>
        <div class="acciones">
          <button type="button" class="boton secundario" id="btn-ejecutar" aria-label="Ejecutar ejemplo">${icono("play")}<span>Ejecutar ejemplo</span></button>
          <button type="button" class="boton primario" id="btn-enviar"><span>Comprobar</span></button>
        </div>
      </div>
  </div>`;

  // --- Pestañas
  const tabs = { teoria: document.getElementById("tab-teoria"), desafio: document.getElementById("tab-desafio") };
  const paneles = { teoria: document.getElementById("panel-teoria"), desafio: document.getElementById("panel-desafio") };
  function mostrarPestana(cual, foco = false) {
    for (const k of Object.keys(tabs)) {
      const activa = k === cual;
      tabs[k].setAttribute("aria-selected", activa ? "true" : "false");
      tabs[k].tabIndex = activa ? 0 : -1;
      paneles[k].hidden = !activa;
    }
    if (foco) tabs[cual].focus();
  }
  tabs.teoria.addEventListener("click", () => mostrarPestana("teoria"));
  tabs.desafio.addEventListener("click", () => mostrarPestana("desafio"));
  for (const t of Object.values(tabs)) {
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        mostrarPestana(tabs.teoria.getAttribute("aria-selected") === "true" ? "desafio" : "teoria", true);
      }
    });
  }
  document.getElementById("ir-desafio").addEventListener("click", () => {
    mostrarPestana("desafio", true);
    tabs.desafio.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  mostrarPestana(pestanaInicial);

  // --- Vista Lección / Código en pantallas angostas
  const grid = document.getElementById("desafio-grid");
  const angosta = window.matchMedia("(max-width: 759px), (max-height: 480px)");
  const botonesVista = { leccion: document.getElementById("vista-leccion"), codigo: document.getElementById("vista-codigo") };
  let refrescarEditor = () => {};
  function setVista(v) {
    grid.dataset.vista = v;
    for (const [k, b] of Object.entries(botonesVista)) b.setAttribute("aria-pressed", k === v ? "true" : "false");
    if (v === "codigo") requestAnimationFrame(() => refrescarEditor());
  }
  botonesVista.leccion.addEventListener("click", () => setVista("leccion"));
  botonesVista.codigo.addEventListener("click", () => setVista("codigo"));
  setVista(pestanaInicial === "desafio" ? "codigo" : "leccion");

  // --- Estado de Python
  const pill = document.getElementById("py-estado");
  const dejar = python.escuchar((e) => {
    if (!document.body.contains(pill)) return dejar();
    pill.dataset.estado = e;
    pill.textContent = ESTADOS_PY[e];
  });
  python.iniciar();

  // --- Editor
  let reloj = null;
  const editor = crearEditor(document.getElementById("editor"), codigoInicial, {
    alCambiar(v) {
      clearTimeout(reloj);
      reloj = setTimeout(() => {
        estado.codigo[p.id] = v;
        guardar();
      }, 300);
    },
    alEjecutar: () => ejecutarEjemplo(),
  });

  refrescarEditor = () => editor.refrescar();
  if (window.ResizeObserver) new ResizeObserver(() => editor.refrescar()).observe(document.getElementById("editor"));

  const salida = document.getElementById("salida");
  const resultado = document.getElementById("resultado");
  const btnEjecutar = document.getElementById("btn-ejecutar");
  const btnEnviar = document.getElementById("btn-enviar");
  let ocupado = false;

  function mostrarSalida(texto, truncada) {
    const t = texto.replace(/\n$/, "");
    salida.classList.toggle("vacia", t === "");
    salida.textContent = t === "" ? "(tu código no imprimió nada)" : t + (truncada ? "\n… (salida recortada)" : "");
  }

  // Corre el código con una o varias pruebas, una tras otra, y devuelve la
  // lista de resultados [{ r, prueba, ok }] (o null si Python no cargó).
  // Si el programa se queda pegado (más de 10 s), no sigue con las demás.
  async function correr(pruebas, botonActivo, textoBoton, revisar = () => true) {
    if (ocupado) return null;
    ocupado = true;
    if (angosta.matches) setVista("codigo");
    const span = botonActivo.querySelector("span");
    const original = span.textContent;
    btnEjecutar.disabled = btnEnviar.disabled = true;
    span.textContent = python.estado === "listo" ? textoBoton : "Esperando a Python…";
    try {
      const resultados = [];
      for (const [indice, prueba] of pruebas.entries()) {
        if (pruebas.length > 1) span.textContent = `${textoBoton} ${indice + 1}/${pruebas.length}`;
        const r = await python.ejecutar(editor.valor(), prueba.vars);
        const ok = !r.error && revisar(r, prueba);
        resultados.push({ r, prueba, ok });
        if (r.error && (r.error.tipo === "Tiempo" || r.error.tipo === "PilaDesbordada")) break;
      }
      return resultados;
    } catch {
      resultado.innerHTML = `
      <div class="resultado error" role="alert">
        <h3>No se pudo cargar Python</h3>
        <p>Revisa tu conexión a internet y vuelve a intentarlo. Mientras tanto, puedes resolver este desafío en tu computador (en la lección, al final del desafío).</p>
        <button type="button" class="boton secundario" id="btn-reintentar">Reintentar</button>
      </div>`;
      document.getElementById("btn-reintentar").onclick = () => {
        resultado.innerHTML = "";
        python.iniciar();
      };
      return null;
    } finally {
      ocupado = false;
      btnEjecutar.disabled = btnEnviar.disabled = false;
      span.textContent = original;
    }
  }

  async function ejecutarEjemplo() {
    const res = await correr([{ vars: varsEjemplo, esperada: salidaEjemplo }], btnEjecutar, "Ejecutando…");
    if (!res) return;
    const { r } = res[0];
    mostrarSalida(r.salida || "", r.truncada);
    pintarListaPruebas(null);
    if (r.error) {
      editor.marcar(r.error.linea);
      resultado.innerHTML = htmlError(r.error);
      return;
    }
    const cmp = comparar(r.salida, salidaEjemplo, p.tolerancia);
    if (cmp.ok) {
      resultado.innerHTML = `
      <div class="resultado bien">
        <h3>Coincide con la salida esperada del ejemplo</h3>
        <p>Ahora presiona <b>Comprobar</b>. Tu código se va a probar con las 2 pruebas que aparecen en la pestaña Desafío, que traen otros valores de ${listaNombres}. Basta con que una dé bien.</p>
      </div>`;
    } else {
      resultado.innerHTML = `
      <div class="resultado aviso">
        <h3>Todavía no coincide con el ejemplo</h3>
        <p>${esc(explicarDiferencia(r.salida, salidaEjemplo, cmp))}</p>
      </div>`;
    }
  }

  // Comprobar: corre todas las pruebas fijas (pruebasDe) y muestra cuáles
  // pasaron. Como los datos no cambian, el resultado tampoco.
  async function enviar() {
    const comparaciones = [];
    const resultados = await correr(pruebas, btnEnviar, "Comprobando…", (r, prueba) => {
      const cmp = comparar(r.salida, prueba.esperada, p.tolerancia);
      comparaciones[pruebas.indexOf(prueba)] = cmp;
      return cmp.ok;
    });
    if (!resultados) return;
    estado.intentos[p.id] = (estado.intentos[p.id] || 0) + 1;
    guardar();
    actualizarPuntos();
    pintarListaPruebas(resultados);
    const buenas = resultados.filter((x) => x.ok).length;
    if (buenas > 0) {
      // Con una prueba correcta basta.
      const j = resultados.findIndex((x) => x.ok);
      mostrarSalida(resultados[j].r.salida || "", resultados[j].r.truncada);
      const otra = buenas < pruebas.length ? `Dio bien la prueba ${j + 1}; la otra no, pero con una basta.` : "";
      exito(otra);
      return;
    }
    const primera = resultados.findIndex((x) => !x.ok);
    const fichas = pruebas
      .map((_, j) => {
        const x = resultados[j];
        const est = !x ? "sin-correr" : x.ok ? "bien" : "mal";
        const titulo = !x ? "no se alcanzó a probar" : x.ok ? "correcta" : "incorrecta";
        return `<button type="button" class="ficha ${est}" data-ficha="${j}" ${x ? "" : "disabled"} aria-label="Prueba ${j + 1}: ${titulo}" title="Prueba ${j + 1}: ${titulo}">${x?.ok ? icono("check") : ""}${j + 1}</button>`;
      })
      .join("");
    resultado.innerHTML = `
    <div class="resultado error" role="alert">
      <h3>Ninguna de las ${pruebas.length} pruebas dio bien</h3>
      <p>Basta con que una dé bien. Toca un número para ver esa prueba.</p>
      <div class="fichas" role="group" aria-label="Resultado de cada prueba">${fichas}</div>
      <div id="detalle-prueba"></div>
      <p class="nota">Las pruebas son siempre las mismas: también están en la pestaña Desafío.</p>
    </div>`;
    const mostrarDetalle = (j) => {
      const { r, prueba } = resultados[j];
      for (const f of resultado.querySelectorAll(".ficha")) f.classList.toggle("elegida", Number(f.dataset.ficha) === j);
      mostrarSalida(r.salida || "", r.truncada);
      editor.marcar(r.error ? r.error.linea : null);
      const det = document.getElementById("detalle-prueba");
      const titulo = `<h4 class="detalle-titulo">Prueba ${j + 1}: ${resultados[j].ok ? "correcta" : "incorrecta"}</h4>`;
      if (r.error) {
        det.innerHTML = titulo + htmlError(r.error) + bloqueDatos(prueba.vars);
        return;
      }
      const cmp = comparaciones[j];
      // ¿El programa imprimió lo mismo que en el ejemplo aunque los datos son otros?
      const igualAlEjemplo =
        comparar(r.salida, salidaEjemplo, p.tolerancia).ok && !comparar(salidaEjemplo, prueba.esperada, p.tolerancia).ok;
      det.innerHTML = `
        ${titulo}
        ${resultados[j].ok ? "" : `<p>${esc(explicarDiferencia(r.salida, prueba.esperada, cmp))}</p>`}
        ${
          igualAlEjemplo
            ? `<p class="aviso-ejemplo"><b>Ojo:</b> tu programa imprimió lo mismo que en el ejemplo, aunque en esta prueba los datos son otros. ¿Escribiste los números del ejemplo en vez de usar ${nombres.length > 1 ? "las variables" : "la variable"} ${listaNombres}?</p>`
            : ""
        }
        ${bloqueDatos(prueba.vars)}
        <div class="comparar">
          <div><h4>Tu programa imprimió</h4><pre class="code">${esc(recortar(r.salida) || "(nada)")}</pre></div>
          <div><h4>La respuesta correcta es</h4><pre class="code">${esc(recortar(prueba.esperada))}</pre></div>
        </div>`;
    };
    for (const f of resultado.querySelectorAll(".ficha:not([disabled])")) f.addEventListener("click", () => mostrarDetalle(Number(f.dataset.ficha)));
    mostrarDetalle(primera);
    resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Marca en la lista de la pestaña Desafío qué pruebas pasaron (null la limpia).
  function pintarListaPruebas(resultados) {
    for (const li of document.querySelectorAll("#lista-pruebas .prueba-item")) {
      const x = resultados?.[Number(li.dataset.prueba)];
      li.dataset.estado = !resultados ? "" : !x ? "sin-correr" : x.ok ? "bien" : "mal";
      li.querySelector(".prueba-estado").textContent = !resultados ? "" : !x ? " · no se alcanzó a probar" : x.ok ? " · correcta" : " · incorrecta";
    }
  }

  function actualizarPuntos() {
    const a = document.querySelector(".punto-unidad.actual");
    if (!a) return;
    const est = estadoDe(p, i);
    a.className = `punto-unidad ${est} actual`;
  }

  function exito(nota = "") {
    const yaEstaba = resuelto(p.id);
    const nivelAntes = nivelDe(xpActual()).actual;
    if (!yaEstaba) {
      estado.resueltos[p.id] = new Date().toISOString();
      estado.recien = p.id;
      guardar();
    }
    const nivelDespues = nivelDe(xpActual()).actual;
    pintarChip();
    actualizarPuntos();
    const prox = PROBLEMAS[i + 1];
    const boton = prox
      ? `<a class="boton primario" href="#/p/${prox.id}">Siguiente desafío ${icono("derecha")}</a>`
      : `<a class="boton primario" href="#/">Ver π completo ${icono("derecha")}</a>`;
    resultado.innerHTML = `
    <div class="resultado celebrar" role="status">
      <div class="celebrar-pi">
        <span class="cifra-grande" aria-hidden="true">${DECIMALES[i]}</span>
        <div>
          <h3>${yaEstaba ? "Correcto otra vez" : `Correcto, +${p.xp} XP`}</h3>
          <p>${yaEstaba ? `El decimal ${i + 1} de π ya era tuyo.` : `Calculaste el decimal ${i + 1} de π: es un ${DECIMALES[i]}.`}</p>
        </div>
      </div>
      ${nota ? `<p class="nota">${esc(nota)}</p>` : ""}
      ${nivelAntes !== nivelDespues ? `<p class="sube-nivel">Subiste al nivel ${nivelDespues.simbolo} ${esc(nivelDespues.nombre)}</p>` : ""}
      <div class="celebrar-acciones">
        ${boton}
        <button type="button" class="boton secundario" id="ver-solucion">Ver una solución</button>
      </div>
    </div>`;
    document.getElementById("ver-solucion").addEventListener("click", () => {
      setVista("leccion");
      mostrarPestana("desafio");
      document.getElementById("despues").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    document.getElementById("despues").hidden = false;
    const ins = document.getElementById("insignia");
    ins.hidden = false;
    ins.querySelector("span").textContent = `Resuelto el ${fechaLegible(estado.resueltos[p.id])}`;
  }

  const recortar = (s, n = 600) => {
    const t = String(s).replace(/\n$/, "");
    return t.length > n ? t.slice(0, n) + "…" : t;
  };

  function bloqueDatos(vars) {
    return `<div class="datos-prueba"><h4>Con estos datos</h4><pre class="code">${esc(recortar(variablesComoCodigo(vars), 1500))}</pre></div>`;
  }

  btnEjecutar.addEventListener("click", ejecutarEjemplo);
  btnEnviar.addEventListener("click", enviar);

  // --- Restaurar (pide confirmar con un segundo clic)
  const btnRest = document.getElementById("btn-restaurar");
  let confirmar = null;
  btnRest.addEventListener("click", () => {
    if (!confirmar) {
      btnRest.textContent = "¿Seguro? Clic otra vez";
      confirmar = setTimeout(() => {
        btnRest.textContent = "Restaurar";
        confirmar = null;
      }, 4000);
      return;
    }
    clearTimeout(confirmar);
    confirmar = null;
    btnRest.textContent = "Restaurar";
    editor.poner(p.plantilla);
    delete estado.codigo[p.id];
    guardar();
    editor.foco();
  });

  // --- Pistas
  const btnPista = document.getElementById("btn-pista");
  const textoPista = document.getElementById("texto-pista");
  function pintarBotonPista() {
    const n = Math.min(estado.pistas[p.id] || 0, p.pistas.length);
    if (n >= p.pistas.length) {
      textoPista.textContent = "Ver pistas";
      btnPista.dataset.agotadas = "true";
    } else textoPista.innerHTML = `Pista<span class="pista-cuenta"> (${n + 1} de ${p.pistas.length})</span>`;
  }
  pintarBotonPista();
  btnPista.addEventListener("click", () => {
    const vistasAhora = estado.pistas[p.id] || 0;
    if (vistasAhora < p.pistas.length) {
      estado.pistas[p.id] = vistasAhora + 1;
      guardar();
      const li = document.createElement("li");
      li.textContent = p.pistas[vistasAhora];
      li.className = "nueva";
      document.getElementById("lista-pistas").appendChild(li);
    }
    document.getElementById("pistas").hidden = false;
    pintarBotonPista();
    setVista("leccion");
    mostrarPestana("desafio");
    document.getElementById("pistas").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // --- Resolver en el computador
  let datosPC = null;
  const zona = document.getElementById("pc-zona");
  document.getElementById("pc-generar").addEventListener("click", (e) => {
    datosPC = p.generar();
    document.getElementById("pc-datos").value = datosPC.texto;
    document.getElementById("pc-respuesta").value = "";
    document.getElementById("pc-resultado").innerHTML = "";
    zona.hidden = false;
    e.currentTarget.textContent = "Generar otros datos";
  });
  document.getElementById("pc-descargar").addEventListener("click", () => {
    if (!datosPC) return;
    const url = URL.createObjectURL(new Blob([datosPC.texto + "\n"], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `datos_${p.id}.txt` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.getElementById("pc-comprobar").addEventListener("click", (e) => {
    if (!datosPC) return;
    const respuesta = document.getElementById("pc-respuesta").value;
    const esperada = p.resolver(variablesCompletas(p, datosPC.vars));
    estado.intentos[p.id] = (estado.intentos[p.id] || 0) + 1;
    guardar();
    actualizarPuntos();
    const cmp = comparar(respuesta, esperada, p.tolerancia);
    const caja = document.getElementById("pc-resultado");
    if (cmp.ok) {
      caja.innerHTML = `<div class="resultado bien"><h3>Respuesta correcta</h3><p>El resultado aparece junto al editor.</p></div>`;
      exito();
      if (angosta.matches) setVista("codigo");
      resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      caja.innerHTML = `<div class="resultado error" role="alert"><h3>Esa respuesta no es correcta</h3><p>${esc(explicarDiferencia(respuesta, esperada, cmp))}</p><p>Genera otros datos para volver a intentarlo.</p></div>`;
    }
  });
}

function vistaProgreso() {
  document.title = "Progreso · yeahmaths";
  marcarNav("progreso");
  const xp = xpActual();
  const n = nivelDe(xp);
  const hechos = cantidadResueltos();
  const envios = Object.values(estado.intentos).reduce((a, b) => a + b, 0);

  const falta = n.siguiente
    ? `Te faltan <b>${n.siguiente.xp - xp} XP</b> para llegar a ${n.siguiente.simbolo} ${esc(n.siguiente.nombre)}.`
    : "Llegaste al nivel más alto.";

  const insignias = NIVELES.map((nv) => {
    const clase = nv === n.actual ? "actual" : xp >= nv.xp ? "lograda" : "";
    return `<li class="insignia ${clase}"><span class="insignia-simbolo">${nv.simbolo}</span><span class="insignia-nombre">${esc(nv.nombre)}</span><span class="insignia-xp">${nv.xp} XP</span></li>`;
  }).join("");

  const filas = PROBLEMAS.map((p, i) => {
    const est = estadoDe(p, i);
    return `
    <tr class="${est}">
      <td><a href="#/p/${p.id}"><span>${numeroProblema(p)}</span> ${esc(p.titulo)}</a></td>
      <td>${p.xp}</td>
      <td>${estado.intentos[p.id] || 0}</td>
      <td>${est === "resuelto" ? fechaLegible(estado.resueltos[p.id]) : est === "bloqueado" ? "Bloqueado" : est === "intentado" ? "Intentado" : "Sin empezar"}</td>
    </tr>`;
  }).join("");

  app.innerHTML = `
  ${avisoAlmacenamiento()}
  <div class="contenedor progreso">
    <h1>Progreso</h1>

    <section>
      ${displayPi()}
      <p class="resumen"><b>${hechos}</b> de ${PROBLEMAS.length} desafíos, <b>${xp}</b> de ${XP_TOTAL} XP, <b>${envios}</b> ${envios === 1 ? "comprobación" : "comprobaciones"}</p>
    </section>

    <section>
      <h2>Nivel ${n.actual.simbolo} ${esc(n.actual.nombre)}</h2>
      <div class="barra-progreso" aria-hidden="true"><span style="width:${Math.round(n.progreso * 100)}%"></span></div>
      <p>${falta}</p>
      <ol class="insignias">${insignias}</ol>
    </section>

    <section>
      <h2>Desafíos</h2>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th scope="col">Desafío</th><th scope="col">XP</th><th scope="col">Comprobado</th><th scope="col">Estado</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </section>

    <section class="ajustes">
      <h2>Ajustes y datos</h2>
      <label class="interruptor">
        <input type="checkbox" id="modo-libre" ${estado.modoLibre ? "checked" : ""}>
        <span><b>Modo libre</b><br><span class="nota">Desbloquea todos los desafíos para saltar de un tema a otro.</span></span>
      </label>

      <h3>Tus datos</h3>
      <p>El progreso se guarda en este navegador. Si cambias de computador o de navegador, exporta un archivo aquí y luego impórtalo allá.</p>
      <div class="fila-botones">
        <button type="button" class="boton secundario" id="exportar">Exportar progreso</button>
        <label class="boton secundario" for="importar">Importar progreso</label>
        <input type="file" id="importar" accept="application/json,.json" class="sr">
        <button type="button" class="boton peligro" id="borrar">Borrar todo mi progreso</button>
      </div>
      <p id="msg-datos" class="nota" aria-live="polite"></p>
    </section>
  </div>`;

  document.getElementById("exportar").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(estado, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "yeahmaths-progreso.json" });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById("importar").addEventListener("change", async (e) => {
    const archivo = e.target.files[0];
    const msg = document.getElementById("msg-datos");
    if (!archivo) return;
    try {
      const datos = JSON.parse(await archivo.text());
      if (!datos || datos.version !== 1 || typeof datos.resueltos !== "object") throw new Error();
      const validos = new Set(PROBLEMAS.map((p) => p.id));
      const limpio = { ...estadoNuevo(), ...datos, recien: null };
      for (const k of ["resueltos", "intentos", "codigo", "pistas"]) {
        limpio[k] = Object.fromEntries(Object.entries(limpio[k] || {}).filter(([id]) => validos.has(id)));
      }
      estado = limpio;
      guardar();
      pintarChip();
      vistaProgreso();
      document.getElementById("msg-datos").textContent = "Progreso importado.";
    } catch {
      msg.textContent = "Ese archivo no es un progreso de yeahmaths válido.";
    }
  });

  document.getElementById("modo-libre").addEventListener("change", (e) => {
    estado.modoLibre = e.target.checked;
    guardar();
  });

  const borrar = document.getElementById("borrar");
  let confirmar = null;
  borrar.addEventListener("click", () => {
    if (!confirmar) {
      borrar.textContent = "¿Seguro? No se puede deshacer. Clic otra vez";
      confirmar = setTimeout(() => {
        borrar.textContent = "Borrar todo mi progreso";
        confirmar = null;
      }, 5000);
      return;
    }
    clearTimeout(confirmar);
    estado = estadoNuevo();
    guardar();
    pintarChip();
    vistaProgreso();
    document.getElementById("msg-datos").textContent = "Progreso borrado.";
  });
}

// ---------------------------------------------------------------------------
// Rutas

function ruta() {
  const h = location.hash.replace(/^#/, "") || "/";
  const m = /^\/p\/([A-Z]{3})\/?$/.exec(h);
  document.body.classList.remove("en-desafio", "en-inicio", "sin-barra");
  if (m) vistaProblema(m[1]);
  else if (h === "/progreso") vistaProgreso();
  else if (h === "/" || h === "") vistaInicio();
  else vistaNoEncontrada();
}

window.addEventListener("hashchange", () => {
  ruta();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
});

pintarChip();
ruta();
