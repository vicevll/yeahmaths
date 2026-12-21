import { PROBLEMAS, MODULOS, DECIMALES, variablesCompletas } from "./problemas.js";
import { comparar, explicarDiferencia } from "./verificar.js";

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
const desbloqueado = (i) =>
  estado.modoLibre || i === 0 || resuelto(PROBLEMAS[i].id) || resuelto(PROBLEMAS[i - 1].id);
const xpActual = () => PROBLEMAS.reduce((t, p) => t + (resuelto(p.id) ? p.xp : 0), 0);
const cantidadResueltos = () => PROBLEMAS.filter((p) => resuelto(p.id)).length;
const siguientePendiente = () => PROBLEMAS.find((p, i) => !resuelto(p.id) && desbloqueado(i)) || null;
const moduloDe = (p) => MODULOS.find((m) => m.id === p.modulo);
const numeroCapitulo = (p) => MODULOS.indexOf(moduloDe(p)) + 1;
const numeroProblema = (p) => {
  const delCap = PROBLEMAS.filter((q) => q.modulo === p.modulo);
  return `${numeroCapitulo(p)}.${delCap.indexOf(p) + 1}`;
};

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
  chip.innerHTML = `
    <span class="chip-simbolo" aria-hidden="true">${n.actual.simbolo}</span>
    <span class="chip-texto"><span class="chip-nombre">${esc(n.actual.nombre)}</span><span class="chip-xp">${xp} XP</span></span>
    <span class="chip-barra" aria-hidden="true"><span style="width:${Math.round(n.progreso * 100)}%"></span></span>`;
  chip.setAttribute("aria-label", `Nivel ${n.actual.nombre}, ${xp} XP. Ver mi progreso`);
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
    this.worker = new Worker(new URL("./python-worker.js", import.meta.url), { type: "module" });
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
  ocupado: "Ejecutando tu código…",
  fallo: "Python no se pudo cargar",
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
  Tiempo:
    "Tu código tardó más de 10 segundos y se detuvo. Puede que haya un ciclo while que nunca termina, o una cuenta demasiado grande, como elevar a un exponente gigante sin tomar el resto en cada paso.",
};

function htmlError(err) {
  let explicacion = EXPLICACIONES[err.tipo] || "Python encontró un error al ejecutar tu código.";
  if (err.tipo === "NameError") {
    const m = /name '(.+?)' is not defined/.exec(err.mensaje || "");
    if (m) explicacion = `Python no conoce el nombre «${m[1]}». ¿Está bien escrito? Las mayúsculas y minúsculas importan, y los textos van entre comillas.`;
  }
  if (err.tipo === "RuntimeError" && /input\(\)/.test(err.mensaje || "")) explicacion = err.mensaje;
  const donde = err.linea ? ` en la línea ${err.linea}` : "";
  const crudo = err.tipo === "Tiempo" ? "" : `<pre class="error-crudo">${esc(err.tipo)}: ${esc(err.mensaje || "")}</pre>`;
  return `<div class="resultado error" role="alert"><h3>Error${donde}</h3><p>${esc(explicacion)}</p>${crudo}</div>`;
}

// ---------------------------------------------------------------------------
// Mostrar valores como código Python

function pyRepr(v, { corto = true } = {}) {
  if (typeof v === "string") {
    if (v.includes("\n")) return `"""${v}"""`;
    return JSON.stringify(v);
  }
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) {
    const items = corto && v.length > 16 ? [...v.slice(0, 16).map((x) => pyRepr(x)), "..."] : v.map((x) => pyRepr(x));
    return `[${items.join(", ")}]`;
  }
  if (v && typeof v === "object") {
    const partes = Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${pyRepr(x)}`);
    return `{${partes.join(", ")}}`;
  }
  return String(v);
}

const variablesComoCodigo = (vars) =>
  Object.entries(vars)
    .map(([k, v]) => `${k} = ${pyRepr(v)}`)
    .join("\n");

// ---------------------------------------------------------------------------
// π: cada problema resuelto revela un decimal

function hitoPi(n) {
  if (n === DECIMALES.length)
    return `<b>Calculaste los ${n} decimales.</b> La NASA usa 15 para navegar sondas por el sistema solar, y con menos de 40 ya se podría medir el contorno del universo observable con un error del tamaño de un átomo.`;
  if (n >= 15) return "Con 15 decimales tienes lo mismo que usa la NASA para navegar sondas por el sistema solar.";
  if (n >= 7)
    return "Con 7 decimales igualas a Zu Chongzhi, que en el siglo V calculó π con una precisión que nadie superó durante casi mil años.";
  if (n >= 2) return "Ya tienes 3.14: la precisión que logró Arquímedes hacia el año 250 a. C. con polígonos de 96 lados.";
  if (n === 1) return "Primer decimal calculado. Cada problema que resuelves agrega el siguiente.";
  return "Cada problema que resuelves calcula un decimal más de π. Resuelve el primero para empezar.";
}

function displayPi({ animar = null, compacto = false } = {}) {
  const sig = siguientePendiente();
  const n = cantidadResueltos();
  const cifras = PROBLEMAS.map((p, i) => {
    const ok = resuelto(p.id);
    const clase = ["pi-cifra", ok ? "revelada" : "", sig && sig.id === p.id ? "siguiente" : "", animar === p.id ? "aparece" : ""]
      .filter(Boolean)
      .join(" ");
    const etiqueta = `Decimal ${i + 1}: ${ok ? DECIMALES[i] : "sin calcular"}. Problema ${numeroProblema(p)}, ${p.titulo}`;
    return `<a class="${clase}" href="#/p/${p.id}" aria-label="${esc(etiqueta)}" title="${esc(`${numeroProblema(p)} ${p.titulo}`)}">${ok ? DECIMALES[i] : ""}</a>`;
  });
  // En grupos de cinco, como en las tablas impresas de π.
  const grupos = [];
  for (let k = 0; k < cifras.length; k += 5) grupos.push(`<span class="pi-grupo">${cifras.slice(k, k + 5).join("")}</span>`);
  return `
  <div class="pi${compacto ? " compacto" : ""}">
    <span class="pi-cabeza" aria-hidden="true"><span class="pi-simbolo">π</span><span class="pi-igual">=</span><span class="pi-entero">3.</span></span>
    <span class="pi-cifras">${grupos.join("")}</span>
  </div>
  <p class="sr">π con ${n} de ${DECIMALES.length} decimales calculados.</p>`;
}

function cifraGrande(i) {
  return `<span class="cifra-grande" aria-hidden="true">${DECIMALES[i]}</span>`;
}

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
  return { valor: () => ta.value, poner: (v) => (ta.value = v), marcar() {}, foco: () => ta.focus() };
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
    : `<p class="aviso-almacen contenedor">Tu navegador no deja guardar datos de esta página, así que tu progreso se perderá al cerrarla. Si estás en modo incógnito, prueba en una ventana normal.</p>`;
}

function vistaInicio() {
  document.title = "yeahmaths: matemáticas que se programan";
  marcarNav("inicio");
  const n = cantidadResueltos();
  const sig = siguientePendiente();
  const total = PROBLEMAS.length;
  const animar = estado.recien;

  let accion;
  if (n === 0) accion = `<a class="boton primario grande" href="#/p/${PROBLEMAS[0].id}">Empezar con «${esc(PROBLEMAS[0].titulo)}»</a>`;
  else if (sig) accion = `<a class="boton primario grande" href="#/p/${sig.id}">Seguir con ${numeroProblema(sig)} «${esc(sig.titulo)}»</a>`;
  else accion = `<a class="boton primario grande" href="#/progreso">Ver mi progreso</a>`;

  const capitulos = MODULOS.map((m, k) => {
    const items = PROBLEMAS.map((p, i) => ({ p, i }))
      .filter(({ p }) => p.modulo === m.id)
      .map(({ p, i }) => {
        const ok = resuelto(p.id);
        const libre = desbloqueado(i);
        const esSig = sig && sig.id === p.id;
        const clase = ok ? "resuelto" : !libre ? "bloqueado" : esSig ? "siguiente" : "";
        const est = ok ? "resuelto" : !libre ? "bloqueado" : esSig ? "es el siguiente" : "disponible";
        return `
        <li class="item ${clase}">
          <a href="#/p/${p.id}">
            <span class="item-num">${numeroProblema(p)}</span>
            <span class="item-titulo">${esc(p.titulo)}</span>
            <span class="item-puntos" aria-hidden="true"></span>
            <span class="item-xp">${p.xp} XP</span>
            <span class="item-cifra" aria-hidden="true">${ok ? DECIMALES[i] : ""}</span>
            <span class="sr">, ${est}</span>
          </a>
        </li>`;
      })
      .join("");
    const del = PROBLEMAS.filter((p) => p.modulo === m.id);
    const hechos = del.filter((p) => resuelto(p.id)).length;
    return `
    <section class="capitulo">
      <header class="capitulo-cabeza">
        <p class="capitulo-num">Capítulo ${k + 1}</p>
        <h2>${esc(m.titulo)}</h2>
        <p class="capitulo-desc">${esc(m.descripcion)}</p>
        <p class="capitulo-avance">${hechos} de ${del.length} resueltos</p>
      </header>
      <ol class="indice">${items}</ol>
    </section>`;
  }).join("");

  app.innerHTML = `
  ${avisoAlmacenamiento()}
  <section class="contenedor portada">
    <h1>Matemáticas que se programan</h1>
    <p class="entradilla">Un curso de Python desde cero para resolver problemas de matemáticas y entender los algoritmos clásicos. ${total} problemas: escribes el código aquí mismo, lo pruebas con un ejemplo y lo envías.</p>
    <figure class="pizarra">
      ${displayPi({ animar })}
      <figcaption>
        <span class="pizarra-cuenta">${n} de ${DECIMALES.length} decimales</span>
        <span class="pizarra-hito">${hitoPi(n)}</span>
      </figcaption>
    </figure>
    <div class="portada-accion">${accion}</div>
  </section>
  <div class="contenedor capitulos">
    <h2 class="sr">Índice</h2>
    ${capitulos}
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
  <section class="contenedor vacio">
    <h1>Esa página no existe</h1>
    <p>Puede que el enlace esté mal escrito.</p>
    <a class="boton primario" href="#/">Ir al índice</a>
  </section>`;
}

function vistaProblema(id) {
  const i = indice(id);
  if (i < 0) return vistaNoEncontrada();
  const p = PROBLEMAS[i];
  const m = moduloDe(p);
  const num = numeroProblema(p);
  const anterior = PROBLEMAS[i - 1];
  const siguiente = PROBLEMAS[i + 1];
  document.title = `${num} ${p.titulo} · yeahmaths`;
  marcarNav("inicio");

  const nav = `
  <nav class="problema-nav" aria-label="Problemas vecinos">
    ${anterior ? `<a href="#/p/${anterior.id}" class="nav-ant"><span>Anterior</span>${numeroProblema(anterior)} ${esc(anterior.titulo)}</a>` : "<span></span>"}
    ${siguiente ? `<a href="#/p/${siguiente.id}" class="nav-sig"><span>Siguiente</span>${numeroProblema(siguiente)} ${esc(siguiente.titulo)}</a>` : "<span></span>"}
  </nav>`;

  const cabeza = `
  <a class="volver" href="#/">Índice</a>
  <header class="problema-cabeza">
    <h1><span class="problema-num">${num}</span> ${esc(p.titulo)}</h1>
    <p class="problema-meta"><span>Capítulo ${numeroCapitulo(p)}: ${esc(m.titulo)}</span><span>${p.xp} XP</span><span>Decimal ${i + 1} de π</span></p>
    <p class="insignia-resuelto" id="insignia" ${resuelto(p.id) ? "" : "hidden"}>Resuelto${estado.resueltos[p.id] ? ` el ${fechaLegible(estado.resueltos[p.id])}` : ""}</p>
  </header>`;

  if (!desbloqueado(i)) {
    app.innerHTML = `
    <div class="contenedor problema">
      ${cabeza}
      <section class="bloqueado-msg">
        <h2>Este problema todavía está bloqueado</h2>
        <p>Se desbloquea cuando resuelvas <a href="#/p/${anterior.id}">${numeroProblema(anterior)} «${esc(anterior.titulo)}»</a>. Si prefieres saltar de un tema a otro, activa el modo libre en <a href="#/progreso">Mi progreso</a>.</p>
      </section>
      ${nav}
    </div>`;
    return;
  }

  const varsEjemplo = variablesCompletas(p, p.ejemplo);
  const salidaEjemplo = p.resolver(varsEjemplo);
  const vistas = Math.min(estado.pistas[p.id] || 0, p.pistas.length);
  const codigoInicial = estado.codigo[p.id] ?? p.plantilla;

  app.innerHTML = `
  ${avisoAlmacenamiento()}
  <div class="contenedor problema">
    ${cabeza}
    <div class="problema-grid">
      <div class="col-texto">
        <details class="bloque teoria" ${resuelto(p.id) ? "" : "open"}>
          <summary><h2>Teoría</h2></summary>
          <div class="prosa">${p.leccion}</div>
        </details>
        <section class="bloque enunciado">
          <h2>Problema</h2>
          <div class="prosa">${p.enunciado}</div>
        </section>
        <section class="bloque ejemplo">
          <h2>Ejemplo</h2>
          <h3>Datos</h3>
          <pre class="code">${esc(variablesComoCodigo(varsEjemplo))}</pre>
          <h3>Salida esperada</h3>
          <pre class="out">${esc(salidaEjemplo)}</pre>
        </section>
        <section class="bloque pistas">
          <h2>Pistas</h2>
          <ol class="lista-pistas" id="lista-pistas">${p.pistas.slice(0, vistas).map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
          <button class="boton secundario" id="btn-pista" ${vistas >= p.pistas.length ? "hidden" : ""}>Ver una pista (${vistas + 1} de ${p.pistas.length})</button>
          <p class="nota" id="sin-pistas" ${vistas >= p.pistas.length ? "" : "hidden"}>No quedan más pistas. Si sigues sin verlo, vuelve a leer la teoría o ejecuta el ejemplo y compara tu salida con la esperada.</p>
        </section>
        <section class="bloque despues" id="despues" ${resuelto(p.id) ? "" : "hidden"}>
          <h2>Solución de referencia</h2>
          <p>Hay muchas formas correctas de resolverlo. Esta es una:</p>
          <pre class="code">${esc(p.referencia)}</pre>
          <h3>Dato curioso</h3>
          <p>${esc(p.dato)}</p>
        </section>
      </div>
      <div class="col-editor">
        <div class="editor-caja">
          <div class="editor-barra">
            <span class="archivo">solucion.py</span>
            <span class="py-estado" id="py-estado" data-estado="apagado">${ESTADOS_PY.apagado}</span>
          </div>
          <div id="editor" class="editor"></div>
          <div class="editor-acciones">
            <button class="boton secundario" id="btn-ejecutar">Ejecutar con el ejemplo</button>
            <button class="boton primario" id="btn-enviar">Enviar solución</button>
          </div>
          <div class="editor-pie">
            <span>Ctrl + Enter también ejecuta el ejemplo.</span>
            <button class="boton texto" id="btn-restaurar">Restaurar código inicial</button>
          </div>
        </div>
        <section class="consola">
          <h2 id="titulo-salida">Salida</h2>
          <pre id="salida" class="out vacia" aria-labelledby="titulo-salida">Aquí aparecerá lo que imprima tu código.</pre>
        </section>
        <div id="resultado" aria-live="polite"></div>
        <details class="bloque pc">
          <summary><h2>¿Prefieres usar Python en tu computador?</h2></summary>
          <div class="prosa">
            <p>Genera un conjunto de datos, resuélvelo con tu propio programa y pega aquí la respuesta. Los datos vienen como texto plano, así que tendrás que leerlos con <code>open()</code> y separarlos con <code>split()</code>.</p>
          </div>
          <button class="boton secundario" id="pc-generar">Generar datos</button>
          <div id="pc-zona" hidden>
            <label class="etiqueta" for="pc-datos">Datos</label>
            <textarea id="pc-datos" class="area mono" rows="5" readonly></textarea>
            <button class="boton texto" id="pc-descargar">Descargar datos (.txt)</button>
            <label class="etiqueta" for="pc-respuesta">Tu respuesta</label>
            <textarea id="pc-respuesta" class="area mono" rows="4" spellcheck="false"></textarea>
            <button class="boton primario" id="pc-comprobar">Comprobar respuesta</button>
            <div id="pc-resultado" aria-live="polite"></div>
          </div>
        </details>
      </div>
    </div>
    ${nav}
  </div>`;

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

  async function correr(vars, botonActivo, textoBoton) {
    if (ocupado) return null;
    ocupado = true;
    const original = botonActivo.textContent;
    btnEjecutar.disabled = btnEnviar.disabled = true;
    botonActivo.textContent = python.estado === "listo" ? textoBoton : "Esperando a Python…";
    try {
      const r = await python.ejecutar(editor.valor(), vars);
      mostrarSalida(r.salida || "", r.truncada);
      if (r.error) editor.marcar(r.error.linea);
      return r;
    } catch {
      resultado.innerHTML = `
      <div class="resultado error" role="alert">
        <h3>No se pudo cargar Python</h3>
        <p>Revisa tu conexión a internet y vuelve a intentarlo. Mientras tanto, puedes resolver este problema en tu computador (más abajo).</p>
        <button class="boton secundario" id="btn-reintentar">Reintentar</button>
      </div>`;
      document.getElementById("btn-reintentar").onclick = () => {
        resultado.innerHTML = "";
        python.iniciar();
      };
      return null;
    } finally {
      ocupado = false;
      btnEjecutar.disabled = btnEnviar.disabled = false;
      botonActivo.textContent = original;
    }
  }

  async function ejecutarEjemplo() {
    const r = await correr(varsEjemplo, btnEjecutar, "Ejecutando…");
    if (!r) return;
    if (r.error) {
      resultado.innerHTML = htmlError(r.error);
      return;
    }
    const cmp = comparar(r.salida, salidaEjemplo, p.tolerancia);
    if (cmp.ok) {
      resultado.innerHTML = `
      <div class="resultado bien">
        <h3>Coincide con la salida esperada del ejemplo</h3>
        <p>Ahora envía tu solución para probarla con datos nuevos.</p>
      </div>`;
    } else {
      resultado.innerHTML = `
      <div class="resultado aviso">
        <h3>Todavía no coincide con el ejemplo</h3>
        <p>${esc(explicarDiferencia(r.salida, salidaEjemplo, cmp))}</p>
      </div>`;
    }
  }

  async function enviar() {
    const { vars } = p.generar();
    const completas = variablesCompletas(p, vars);
    const esperada = p.resolver(completas);
    const r = await correr(completas, btnEnviar, "Probando con datos nuevos…");
    if (!r) return;
    estado.intentos[p.id] = (estado.intentos[p.id] || 0) + 1;
    guardar();
    if (r.error) {
      resultado.innerHTML = htmlError(r.error) + datosUsados(completas);
      return;
    }
    const cmp = comparar(r.salida, esperada, p.tolerancia);
    if (cmp.ok) exito();
    else {
      resultado.innerHTML = `
      <div class="resultado error" role="alert">
        <h3>Con datos nuevos, la respuesta no es correcta</h3>
        <p>${esc(explicarDiferencia(r.salida, esperada, cmp))}</p>
        <div class="comparar">
          <div><h4>Tu salida</h4><pre class="out">${esc(recortar(r.salida) || "(nada)")}</pre></div>
          <div><h4>Salida correcta</h4><pre class="out">${esc(recortar(esperada))}</pre></div>
        </div>
        <p class="nota">Cada envío usa datos distintos, así que copiar esta salida no sirve: hay que arreglar el código.</p>
      </div>${datosUsados(completas)}`;
    }
  }

  function exito() {
    const yaEstaba = resuelto(p.id);
    const nivelAntes = nivelDe(xpActual()).actual;
    if (!yaEstaba) {
      estado.resueltos[p.id] = new Date().toISOString();
      estado.recien = p.id;
      guardar();
    }
    const nivelDespues = nivelDe(xpActual()).actual;
    pintarChip();
    const prox = PROBLEMAS[i + 1];
    const boton = prox
      ? `<a class="boton primario" href="#/p/${prox.id}">Siguiente: ${numeroProblema(prox)} ${esc(prox.titulo)}</a>`
      : `<a class="boton primario" href="#/">Ver π completo</a>`;
    resultado.innerHTML = `
    <div class="resultado bien celebrar" role="status">
      ${cifraGrande(i)}
      <div>
        <h3>${yaEstaba ? "¡Correcto otra vez!" : `¡Correcto! +${p.xp} XP`}</h3>
        <p>${yaEstaba ? `Este problema ya lo tenías resuelto. Su decimal de π es el ${DECIMALES[i]}.` : `Calculaste el decimal ${i + 1} de π: es un ${DECIMALES[i]}.`}</p>
        ${nivelAntes !== nivelDespues ? `<p class="sube-nivel">Subiste al nivel <b>${nivelDespues.simbolo} ${esc(nivelDespues.nombre)}</b>.</p>` : ""}
        <p>Abajo de la teoría tienes una solución de referencia y un dato curioso.</p>
        ${boton}
      </div>
    </div>`;
    document.getElementById("despues").hidden = false;
    const ins = document.getElementById("insignia");
    ins.hidden = false;
    ins.textContent = `Resuelto el ${fechaLegible(estado.resueltos[p.id])}`;
  }

  const recortar = (s, n = 600) => {
    const t = String(s).replace(/\n$/, "");
    return t.length > n ? t.slice(0, n) + "…" : t;
  };

  function datosUsados(vars) {
    return `<details class="datos-usados"><summary>Ver los datos de esta prueba</summary><pre class="code">${esc(recortar(variablesComoCodigo(vars), 3000))}</pre></details>`;
  }

  btnEjecutar.addEventListener("click", ejecutarEjemplo);
  btnEnviar.addEventListener("click", enviar);

  // --- Restaurar (pide confirmar con un segundo clic)
  const btnRest = document.getElementById("btn-restaurar");
  let confirmar = null;
  btnRest.addEventListener("click", () => {
    if (!confirmar) {
      btnRest.textContent = "¿Seguro? Haz clic otra vez";
      confirmar = setTimeout(() => {
        btnRest.textContent = "Restaurar código inicial";
        confirmar = null;
      }, 4000);
      return;
    }
    clearTimeout(confirmar);
    confirmar = null;
    btnRest.textContent = "Restaurar código inicial";
    editor.poner(p.plantilla);
    delete estado.codigo[p.id];
    guardar();
    editor.foco();
  });

  // --- Pistas
  const btnPista = document.getElementById("btn-pista");
  btnPista.addEventListener("click", () => {
    const n = Math.min((estado.pistas[p.id] || 0) + 1, p.pistas.length);
    estado.pistas[p.id] = n;
    guardar();
    const li = document.createElement("li");
    li.textContent = p.pistas[n - 1];
    document.getElementById("lista-pistas").appendChild(li);
    if (n >= p.pistas.length) {
      btnPista.hidden = true;
      document.getElementById("sin-pistas").hidden = false;
    } else btnPista.textContent = `Ver otra pista (${n + 1} de ${p.pistas.length})`;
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
  document.getElementById("pc-comprobar").addEventListener("click", () => {
    if (!datosPC) return;
    const respuesta = document.getElementById("pc-respuesta").value;
    const esperada = p.resolver(variablesCompletas(p, datosPC.vars));
    estado.intentos[p.id] = (estado.intentos[p.id] || 0) + 1;
    guardar();
    const cmp = comparar(respuesta, esperada, p.tolerancia);
    const caja = document.getElementById("pc-resultado");
    if (cmp.ok) {
      caja.innerHTML = `<div class="resultado bien"><h3>Respuesta correcta</h3><p>Más arriba tienes el detalle.</p></div>`;
      exito();
      resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      caja.innerHTML = `<div class="resultado error" role="alert"><h3>Esa respuesta no es correcta</h3><p>${esc(explicarDiferencia(respuesta, esperada, cmp))}</p><p>Genera otros datos para volver a intentarlo.</p></div>`;
    }
  });
}

function vistaProgreso() {
  document.title = "Mi progreso · yeahmaths";
  marcarNav("progreso");
  const xp = xpActual();
  const n = nivelDe(xp);
  const hechos = cantidadResueltos();
  const envios = Object.values(estado.intentos).reduce((a, b) => a + b, 0);

  const falta = n.siguiente
    ? `Te faltan ${n.siguiente.xp - xp} XP para llegar a <b>${n.siguiente.simbolo} ${esc(n.siguiente.nombre)}</b>.`
    : "Llegaste al nivel más alto.";

  const escalera = NIVELES.map(
    (nv) => `<li class="${nv === n.actual ? "actual" : xp >= nv.xp ? "logrado" : ""}"><span class="esc-simbolo">${nv.simbolo}</span><span class="esc-nombre">${esc(nv.nombre)}</span><span class="esc-xp">${nv.xp} XP</span></li>`,
  ).join("");

  const filas = PROBLEMAS.map((p, i) => {
    const ok = resuelto(p.id);
    return `
    <tr>
      <td class="td-num">${numeroProblema(p)}</td>
      <td><a href="#/p/${p.id}">${esc(p.titulo)}</a></td>
      <td><span class="item-cifra">${ok ? DECIMALES[i] : ""}</span></td>
      <td>${p.xp}</td>
      <td>${estado.intentos[p.id] || 0}</td>
      <td>${ok ? fechaLegible(estado.resueltos[p.id]) : desbloqueado(i) ? "Pendiente" : "Bloqueado"}</td>
    </tr>`;
  }).join("");

  app.innerHTML = `
  ${avisoAlmacenamiento()}
  <div class="contenedor progreso">
    <h1>Mi progreso</h1>
    <p class="resumen">Estás en el nivel <b>${n.actual.simbolo} ${esc(n.actual.nombre)}</b>, con ${xp} de ${XP_TOTAL} XP. Llevas ${hechos} de ${PROBLEMAS.length} problemas resueltos y ${envios} ${envios === 1 ? "envío" : "envíos"} en total. ${falta}</p>

    <figure class="pizarra">${displayPi({ compacto: true })}</figure>

    <section class="seccion">
      <h2>Niveles</h2>
      <p class="nota">Cada nivel es un conjunto de números más grande que el anterior: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ ⊂ ℍ.</p>
      <ol class="escalera">${escalera}</ol>
    </section>

    <section class="seccion">
      <h2>Problemas</h2>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th scope="col">N.º</th><th scope="col">Problema</th><th scope="col">Decimal</th><th scope="col">XP</th><th scope="col">Envíos</th><th scope="col">Estado</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </section>

    <section class="seccion datos">
      <h2>Tus datos</h2>
      <p>El progreso se guarda en este navegador. Si cambias de computador o de navegador, exporta un archivo aquí y luego impórtalo allá.</p>
      <div class="fila-botones">
        <button class="boton secundario" id="exportar">Exportar progreso</button>
        <label class="boton secundario" for="importar">Importar progreso</label>
        <input type="file" id="importar" accept="application/json,.json" class="sr">
      </div>
      <p id="msg-datos" class="nota" aria-live="polite"></p>

      <label class="interruptor">
        <input type="checkbox" id="modo-libre" ${estado.modoLibre ? "checked" : ""}>
        <span><b>Modo libre:</b> desbloquear todos los problemas para saltar de un tema a otro.</span>
      </label>

      <div class="zona-peligro">
        <button class="boton peligro" id="borrar">Borrar todo mi progreso</button>
      </div>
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
      borrar.textContent = "¿Seguro? Esto no se puede deshacer. Haz clic otra vez";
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
