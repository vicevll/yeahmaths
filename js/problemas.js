// Contenido del curso Codón: módulos y problemas.
// Cada problema define su lección, su misión, un ejemplo fijo, un generador
// de datos nuevos, una solución en JavaScript (para comprobar respuestas) y
// una solución de referencia en Python (que se muestra al resolverlo).

const py = String.raw;

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Bloque de código para las lecciones.
const codigo = (s) => `<pre class="code">${esc(s.replace(/^\n+/, "").trimEnd())}</pre>`;

// ---------------------------------------------------------------------------
// Utilidades para generar datos al azar

const BASES = "ACGT";

export const azar = {
  int(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  },
  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },
  seq(n, alfabeto = BASES) {
    let s = "";
    for (let i = 0; i < n; i++) s += alfabeto[Math.floor(Math.random() * alfabeto.length)];
    return s;
  },
  // Secuencia con una proporción aproximada de G y C.
  seqGC(n, pGC) {
    let s = "";
    for (let i = 0; i < n; i++) {
      s += Math.random() < pGC ? azar.pick(["G", "C"]) : azar.pick(["A", "T"]);
    }
    return s;
  },
};

// ---------------------------------------------------------------------------
// Tablas biológicas

export const CODIGO_GENETICO = (() => {
  const b = "UCAG";
  const aa = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const t = {};
  let i = 0;
  for (const x of b) for (const y of b) for (const z of b) {
    const a = aa[i++];
    t[x + y + z] = a === "*" ? "Stop" : a;
  }
  return t;
})();

const CODONES_SIN_STOP = Object.keys(CODIGO_GENETICO).filter((c) => CODIGO_GENETICO[c] !== "Stop");
const CODONES_STOP = Object.keys(CODIGO_GENETICO).filter((c) => CODIGO_GENETICO[c] === "Stop");

// Masas monoisotópicas de los residuos de aminoácidos, en daltons.
export const MASAS = {
  A: 71.03711, C: 103.00919, D: 115.02694, E: 129.04259, F: 147.06841,
  G: 57.02146, H: 137.05891, I: 113.08406, K: 128.09496, L: 113.08406,
  M: 131.04049, N: 114.04293, P: 97.05276, Q: 128.05858, R: 156.10111,
  S: 87.03203, T: 101.04768, V: 99.06841, W: 186.07931, Y: 163.06333,
};

// Formatea un decimal como lo imprimiría Python (40 -> 40.0).
const pyFloat = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x));

const COMPLEMENTO = { A: "T", T: "A", C: "G", G: "C" };

const gcPorcentaje = (s) => {
  let n = 0;
  for (const c of s) if (c === "G" || c === "C") n++;
  return (100 * n) / s.length;
};

const fastaTexto = (registros) =>
  registros
    .map(([id, s]) => `>${id}\n${s.match(/.{1,60}/g).join("\n")}`)
    .join("\n");

const perfilDe = (secs) => {
  const L = secs[0].length;
  const perfil = { A: Array(L).fill(0), C: Array(L).fill(0), G: Array(L).fill(0), T: Array(L).fill(0) };
  for (const s of secs) for (let i = 0; i < L; i++) perfil[s[i]][i]++;
  return perfil;
};

const hayEmpates = (secs) => {
  const p = perfilDe(secs);
  for (let i = 0; i < secs[0].length; i++) {
    const vals = BASES.split("").map((b) => p[b][i]).sort((x, y) => y - x);
    if (vals[0] === vals[1]) return true;
  }
  return false;
};

const distanciaEdicion = (s, t) => {
  const D = Array.from({ length: s.length + 1 }, () => Array(t.length + 1).fill(0));
  for (let i = 0; i <= s.length; i++) D[i][0] = i;
  for (let j = 0; j <= t.length; j++) D[0][j] = j;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const costo = s[i - 1] === t[j - 1] ? 0 : 1;
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + costo);
    }
  }
  return D[s.length][t.length];
};

// ---------------------------------------------------------------------------
// Módulos

export const MODULOS = [
  {
    id: "python",
    titulo: "Python desde cero",
    descripcion:
      "Variables, números, strings, ciclos, listas y diccionarios. Todo con ejemplos de biología para que lo uses de inmediato.",
  },
  {
    id: "adn",
    titulo: "Primeros pasos con ADN",
    descripcion:
      "Contar, transcribir, traducir y comparar secuencias: lo que hace un bioinformático todos los días.",
  },
  {
    id: "real",
    titulo: "Bioinformática de verdad",
    descripcion:
      "Archivos FASTA, genética de poblaciones, proteínas y, al final, alineamiento de secuencias con programación dinámica.",
  },
];

// ---------------------------------------------------------------------------
// Problemas (en orden: cada uno desbloquea el siguiente)

const GENES = [
  ["TP53", "Homo sapiens"],
  ["BRCA1", "Homo sapiens"],
  ["FOXP2", "Homo sapiens"],
  ["HBB", "Homo sapiens"],
  ["Pax6", "Mus musculus"],
  ["Trp53", "Mus musculus"],
  ["lacZ", "Escherichia coli"],
  ["recA", "Escherichia coli"],
  ["GAL4", "Saccharomyces cerevisiae"],
  ["white", "Drosophila melanogaster"],
  ["eyeless", "Drosophila melanogaster"],
  ["unc-13", "Caenorhabditis elegans"],
];

export const PROBLEMAS = [
  // ======================================================= MÓDULO 1: PYTHON
  {
    id: "HOL",
    modulo: "python",
    titulo: "Hola, ADN",
    xp: 10,
    leccion: `
<p>Cada problema tiene una lección corta, una misión y un editor donde escribes Python. Con <b>Ejecutar con el ejemplo</b>, tu código corre con datos pequeños para que veas si va bien. Con <b>Enviar solución</b>, corre con datos nuevos que no has visto. Si la salida es correcta, el problema queda resuelto y se desbloquea el siguiente.</p>
<h3>Variables</h3>
<p>Una variable es un nombre que guarda un valor. En este problema ya existen dos variables con texto (en Python, el texto se llama <i>string</i> y va entre comillas):</p>
${codigo(py`
gen = "TP53"
organismo = "Homo sapiens"
`)}
<p>No tienes que crearlas: ya están cargadas cuando tu código se ejecuta. Además cambian en cada envío, así que tu código debe usar los nombres, no copiar los valores.</p>
<h3>print()</h3>
<p><code>print()</code> muestra cosas en la salida. Si le pasas varias cosas separadas por comas, las imprime con un espacio entre ellas:</p>
${codigo(py`
print("Hola", "mundo")   # Hola mundo
print("Gen:", gen)        # Gen: TP53
`)}
<p>Fíjate en la diferencia: <code>"gen"</code>, con comillas, es el texto g-e-n. <code>gen</code>, sin comillas, es la variable, y Python la reemplaza por su valor.</p>
<p>Lo que va después de <code>#</code> es un comentario: Python lo ignora.</p>`,
    enunciado: `
<p>Imprime una frase con este formato exacto, usando las variables <code>gen</code> y <code>organismo</code>:</p>
<pre class="out">El gen TP53 pertenece a Homo sapiens</pre>
<p>Con los valores que tengan las variables y sin punto final.</p>`,
    ejemplo: { gen: "TP53", organismo: "Homo sapiens" },
    plantilla: py`# Las variables gen y organismo ya existen.
# Prueba primero con: print(gen)

`,
    pistas: [
      "Puedes pasarle cuatro cosas a print(): dos textos fijos y dos variables.",
      "Los textos fijos van entre comillas y las variables sin comillas: print(\"El gen\", ..., ..., ...)",
    ],
    referencia: py`print("El gen", gen, "pertenece a", organismo)`,
    dato: "TP53 es uno de los genes más estudiados. Produce la proteína p53, apodada «guardiana del genoma» porque detiene a las células cuyo ADN está dañado.",
    generar() {
      const [gen, organismo] = azar.pick(GENES);
      return { vars: { gen, organismo }, texto: `${gen}\n${organismo}` };
    },
    resolver: (v) => `El gen ${v.gen} pertenece a ${v.organismo}`,
  },

  {
    id: "BAC",
    modulo: "python",
    titulo: "Bacterias que se duplican",
    xp: 10,
    leccion: `
<p>En buenas condiciones, la bacteria <i>Escherichia coli</i> se divide en dos cada 20 minutos. O sea, en una hora se duplica tres veces.</p>
<h3>Operaciones con números</h3>
<p>Python funciona como una calculadora:</p>
${codigo(py`
print(7 + 3)    # 10   suma
print(7 - 3)    # 4    resta
print(7 * 3)    # 21   multiplicación
print(7 / 2)    # 3.5  división (siempre da decimal)
print(7 // 2)   # 3    división entera
print(7 % 2)    # 1    resto de la división
print(2 ** 5)   # 32   potencia: 2 elevado a 5
`)}
<p>Se respeta el orden de las operaciones de matemáticas: primero potencias, luego multiplicaciones y divisiones, al final sumas y restas. Usa paréntesis cuando quieras otro orden:</p>
${codigo(py`
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
`)}
<p>También puedes guardar resultados en variables nuevas:</p>
${codigo(py`
duplicaciones = 3 * 2
print(duplicaciones)   # 6
`)}`,
    enunciado: `
<p>Hay <code>n</code> bacterias y pasan <code>horas</code> horas. Si cada bacteria se duplica cada 20 minutos, ¿cuántas bacterias hay al final? Imprime un número entero.</p>`,
    ejemplo: { n: 3, horas: 2 },
    plantilla: py`# Ya existen las variables n y horas.

`,
    pistas: [
      "En una hora hay 3 duplicaciones, así que en total hay 3 * horas duplicaciones.",
      "Duplicar k veces es multiplicar por 2 ** k.",
    ],
    referencia: py`duplicaciones = 3 * horas
print(n * 2 ** duplicaciones)`,
    dato: "Si E. coli pudiera duplicarse cada 20 minutos sin parar, en unos dos días su masa superaría la de la Tierra. En la realidad se le acaba la comida mucho antes.",
    generar() {
      const n = azar.int(1, 50), horas = azar.int(1, 8);
      return { vars: { n, horas }, texto: `${n} ${horas}` };
    },
    resolver: (v) => String(BigInt(v.n) * 2n ** BigInt(3 * v.horas)),
  },

  {
    id: "COR",
    modulo: "python",
    titulo: "Cortar y pegar exones",
    xp: 10,
    leccion: `
<p>En plantas y animales, los genes vienen por pedazos. Las partes que se usan se llaman <b>exones</b> y las que se descartan, <b>intrones</b>. Antes de usar un gen, la célula corta los intrones y pega los exones. Eso se llama <i>splicing</i>.</p>
<h3>Posiciones en un string</h3>
<p>Cada letra de un string tiene una posición, y Python empieza a contar desde <b>0</b>:</p>
${codigo(py`
adn = "GATTACA"
print(adn[0])     # G
print(adn[3])     # T
print(adn[-1])    # A   (con negativos se cuenta desde el final)
print(len(adn))   # 7   cantidad de letras
`)}
<h3>Cortar (slicing)</h3>
<p><code>adn[inicio:fin]</code> te da el pedazo desde <code>inicio</code> hasta <b>antes</b> de <code>fin</code>:</p>
${codigo(py`
adn = "GATTACA"
print(adn[1:4])   # ATT  (posiciones 1, 2 y 3)
print(adn[:3])    # GAT  (desde el principio)
print(adn[4:])    # ACA  (hasta el final)
`)}
<h3>Pegar</h3>
<p>El signo <code>+</code> pega dos strings:</p>
${codigo(py`
print("GAT" + "ACA")   # GATACA
`)}`,
    enunciado: `
<p>En <code>adn</code> hay un gen con dos exones. El primero va desde la posición <code>a</code> hasta antes de <code>b</code>, y el segundo desde <code>c</code> hasta antes de <code>d</code>. Las posiciones se cuentan desde 0, como en Python.</p>
<p>Imprime los dos exones pegados, sin el intrón del medio.</p>`,
    ejemplo: { adn: "GGCATGTCAGCAGGTAAGTCTTTACAGGTGCTAACG", a: 3, b: 13, c: 27, d: 36 },
    plantilla: py`# Ya existen adn, a, b, c y d.

`,
    pistas: [
      "adn[a:b] te da el primer exón.",
      "Con + puedes pegar dos strings: \"AC\" + \"GT\" da \"ACGT\".",
    ],
    referencia: py`exon1 = adn[a:b]
exon2 = adn[c:d]
print(exon1 + exon2)`,
    dato: "Casi todos los intrones empiezan con las letras GT y terminan con AG. En el ejemplo de este problema puedes verlo: el intrón es GTAAGTCTTTACAG.",
    generar() {
      const a = azar.int(0, 6);
      const b = a + azar.int(6, 14);
      const c = b + azar.int(6, 16);
      const d = c + azar.int(6, 14);
      const adn = azar.seq(d + azar.int(0, 10));
      return { vars: { adn, a, b, c, d }, texto: `${adn}\n${a} ${b} ${c} ${d}` };
    },
    resolver: (v) => v.adn.slice(v.a, v.b) + v.adn.slice(v.c, v.d),
  },

  {
    id: "PUR",
    modulo: "python",
    titulo: "Purinas y pirimidinas",
    xp: 10,
    leccion: `
<p>Las cuatro bases del ADN son de dos tipos: las <b>purinas</b> (A y G), que son más grandes, y las <b>pirimidinas</b> (C y T), que son más chicas. En la doble hélice, cada purina se empareja con una pirimidina.</p>
<h3>El ciclo for</h3>
<p>Un <code>for</code> repite un bloque de código para cada elemento de algo. Con un string, recorre letra por letra:</p>
${codigo(py`
for letra in "GAT":
    print(letra)
# G
# A
# T
`)}
<p>Fíjate en los dos puntos <code>:</code> al final de la línea del <code>for</code> y en que lo de adentro va corrido 4 espacios. Esa sangría le dice a Python qué líneas se repiten. En el editor, la tecla Tab agrega los 4 espacios.</p>
<h3>Condiciones con if</h3>
<p><code>if</code> ejecuta un bloque solo si se cumple una condición. Para comparar se usa <code>==</code> (dos signos igual):</p>
${codigo(py`
contador = 0
for letra in "GATTACA":
    if letra == "A":
        contador = contador + 1
print(contador)   # 3
`)}
<p>Puedes juntar condiciones con <code>or</code> (o), <code>and</code> (y) y <code>not</code> (no).</p>
<p>Sí, esto también se podría hacer con <code>count()</code>, pero practica el <code>for</code>: lo vas a usar en todo el curso.</p>`,
    enunciado: `<p>Cuenta cuántas purinas (A o G) hay en <code>adn</code> e imprime ese número.</p>`,
    ejemplo: { adn: "GATTACAGATTACA" },
    plantilla: py`purinas = 0

for letra in adn:
    # completa aquí
    pass

print(purinas)
`,
    pistas: [
      "La condición puede ser: letra == \"A\" or letra == \"G\".",
      "Dentro del if, suma 1: purinas = purinas + 1 (o purinas += 1). Borra la línea pass cuando escribas tu código.",
    ],
    referencia: py`purinas = 0
for letra in adn:
    if letra == "A" or letra == "G":
        purinas += 1
print(purinas)`,
    dato: "Las purinas tienen dos anillos de átomos y las pirimidinas, uno. Como cada par de bases junta una de cada tipo, todos los pares tienen el mismo ancho y la doble hélice queda pareja.",
    generar() {
      const adn = azar.seq(azar.int(60, 200));
      return { vars: { adn }, texto: adn };
    },
    resolver: (v) => String([...v.adn].filter((c) => c === "A" || c === "G").length),
  },

  {
    id: "LIS",
    modulo: "python",
    titulo: "Listas de genes",
    xp: 10,
    leccion: `
<p>El largo de un gen se mide en <b>pares de bases</b> (pb). Hay genes de unos cientos de pb y otros de millones.</p>
<h3>Listas</h3>
<p>Una lista guarda varios valores en orden, entre corchetes y separados por comas:</p>
${codigo(py`
largos = [1200, 850, 3400]
print(largos[0])      # 1200  (también parte en 0)
print(len(largos))    # 3
largos.append(990)    # agrega al final
print(largos)         # [1200, 850, 3400, 990]
`)}
<h3>Funciones útiles</h3>
${codigo(py`
print(sum(largos))    # 6440  suma todo
print(max(largos))    # 3400  el mayor
print(min(largos))    # 850   el menor
`)}
<p>También puedes recorrer una lista con <code>for</code>, igual que un string:</p>
${codigo(py`
for largo in largos:
    print(largo * 2)
`)}`,
    enunciado: `
<p><code>largos</code> es una lista con los largos de varios genes. Imprime en una sola línea, separados por espacios: el más largo, el más corto y el promedio.</p>
<p>Se aceptan diferencias de hasta 0.01 en el promedio.</p>`,
    tolerancia: 0.01,
    ejemplo: { largos: [1200, 850, 3400, 990] },
    plantilla: py`# Ya existe la lista largos.

`,
    pistas: [
      "max() y min() hacen la mitad del trabajo.",
      "El promedio es la suma dividida por la cantidad: sum(largos) / len(largos).",
    ],
    referencia: py`promedio = sum(largos) / len(largos)
print(max(largos), min(largos), promedio)`,
    dato: "Uno de los genes humanos más largos es el de la distrofina (DMD): mide más de 2 millones de pares de bases y a la célula le toma unas 16 horas copiarlo entero.",
    generar() {
      const largos = Array.from({ length: azar.int(5, 14) }, () => azar.int(300, 9000));
      return { vars: { largos }, texto: largos.join(" ") };
    },
    resolver: (v) => {
      const s = v.largos.reduce((a, b) => a + b, 0);
      return `${Math.max(...v.largos)} ${Math.min(...v.largos)} ${pyFloat(s / v.largos.length)}`;
    },
  },

  {
    id: "DIC",
    modulo: "python",
    titulo: "Contar codones",
    xp: 10,
    leccion: `
<p>El ARN se lee en grupos de tres letras llamados <b>codones</b>. Contar cuántas veces aparece cada uno sirve, por ejemplo, para saber qué codones prefiere un organismo.</p>
<h3>split()</h3>
<p><code>split()</code> corta un string en los espacios y te devuelve una lista:</p>
${codigo(py`
print("AUG GCU AUG".split())   # ['AUG', 'GCU', 'AUG']
`)}
<h3>Diccionarios</h3>
<p>Un diccionario guarda pares <b>clave → valor</b>. Es como una lista, pero en vez de buscar por posición buscas por clave:</p>
${codigo(py`
edades = {"Ana": 17, "Luis": 16}
print(edades["Ana"])     # 17
edades["Sofía"] = 18     # agrega una clave nueva
edades["Ana"] += 1       # modifica un valor
print("Luis" in edades)  # True
`)}
<p>Para contar cosas, el patrón típico es este:</p>
${codigo(py`
conteo = {}
for palabra in "sol luna sol".split():
    if palabra in conteo:
        conteo[palabra] += 1
    else:
        conteo[palabra] = 1
print(conteo)   # {'sol': 2, 'luna': 1}
`)}
<p>Los diccionarios recuerdan el orden en que agregaste las claves. Para recorrerlos:</p>
${codigo(py`
for clave, valor in conteo.items():
    print(clave, valor)
`)}`,
    enunciado: `
<p><code>codones</code> es un texto con codones separados por espacios. Cuenta cuántas veces aparece cada uno e imprime una línea por codón con el codón y su cantidad, en el orden en que aparecen por primera vez.</p>`,
    ejemplo: { codones: "AUG GCU GAA GCU AUG GCU" },
    plantilla: py`# Ya existe el string codones.

`,
    pistas: [
      "codones.split() te da la lista de codones.",
      "Para imprimir el resultado: for codon, cantidad in conteo.items(): print(codon, cantidad)",
    ],
    referencia: py`conteo = {}
for codon in codones.split():
    if codon in conteo:
        conteo[codon] += 1
    else:
        conteo[codon] = 1

for codon, cantidad in conteo.items():
    print(codon, cantidad)`,
    dato: "Hay 64 codones posibles (4 × 4 × 4) pero solo 20 aminoácidos, así que varios codones significan lo mismo. Por eso se dice que el código genético es redundante.",
    generar() {
      const pool = Array.from({ length: azar.int(4, 7) }, () => azar.pick(CODONES_SIN_STOP));
      const lista = Array.from({ length: azar.int(12, 30) }, () => azar.pick(pool));
      const codones = lista.join(" ");
      return { vars: { codones }, texto: codones };
    },
    resolver: (v) => {
      const m = new Map();
      for (const c of v.codones.split(" ")) m.set(c, (m.get(c) || 0) + 1);
      return [...m].map(([c, n]) => `${c} ${n}`).join("\n");
    },
  },

  // ======================================================= MÓDULO 2: ADN
  {
    id: "ADN",
    modulo: "adn",
    titulo: "Contar nucleótidos",
    xp: 15,
    leccion: `
<p>El ADN es la molécula que guarda las instrucciones para construir y hacer funcionar un ser vivo. Está hecho de unidades llamadas <b>nucleótidos</b>, que vienen en cuatro tipos: adenina (A), citosina (C), guanina (G) y timina (T).</p>
<p>Para un bioinformático, una molécula de ADN es simplemente un string muy largo escrito con esas cuatro letras. El genoma humano tiene unos 3.100 millones.</p>
<h3>Métodos de los strings</h3>
<p>Los strings traen funciones incorporadas, llamadas <b>métodos</b>, que se usan con un punto:</p>
${codigo(py`
adn = "GATTACA"
print(adn.count("A"))   # 3
print(adn.lower())      # gattaca
print(adn.find("TT"))   # 2  (posición donde aparece)
`)}`,
    enunciado: `<p>Cuenta cuántas veces aparece cada nucleótido en <code>adn</code>. Imprime cuatro números separados por espacios: la cantidad de A, C, G y T, en ese orden.</p>`,
    ejemplo: { adn: "ATGCTTCAGAAAGGTCTTACGCATTGCA" },
    plantilla: py`# Ya existe el string adn.

`,
    pistas: [
      "adn.count(\"A\") cuenta las A.",
      "print() puede recibir los cuatro números separados por comas.",
    ],
    referencia: py`print(adn.count("A"), adn.count("C"), adn.count("G"), adn.count("T"))`,
    dato: "Si imprimieras el genoma humano en libros de 500 páginas con 3.000 letras por página, necesitarías más de 2.000 libros.",
    generar() {
      const adn = azar.seq(azar.int(200, 900));
      return { vars: { adn }, texto: adn };
    },
    resolver: (v) => BASES.split("").map((b) => v.adn.split(b).length - 1).join(" "),
  },

  {
    id: "ARN",
    modulo: "adn",
    titulo: "De ADN a ARN",
    xp: 15,
    leccion: `
<p>Para usar un gen, la célula primero lo copia a una molécula parecida al ADN llamada <b>ARN</b>. Ese proceso se llama <b>transcripción</b> y lo hace una enzima, la ARN polimerasa.</p>
<p>El ARN usa las mismas letras que el ADN, salvo una: en lugar de timina (T) tiene <b>uracilo (U)</b>.</p>
<h3>replace()</h3>
<p><code>replace(viejo, nuevo)</code> cambia todas las apariciones de un texto por otro:</p>
${codigo(py`
frase = "la casa azul"
print(frase.replace("a", "o"))   # lo coso ozul
`)}
<p>Ojo: los strings en Python no se pueden modificar. <code>replace()</code> no cambia el original, sino que te devuelve un string nuevo:</p>
${codigo(py`
adn = "GATTACA"
adn.replace("A", "X")        # no hace nada visible
nuevo = adn.replace("A", "X")
print(adn, nuevo)            # GATTACA GXTTXCX
`)}`,
    enunciado: `<p>Imprime la secuencia de ARN que resulta de transcribir <code>adn</code>, es decir, cambiando cada T por U.</p>`,
    ejemplo: { adn: "AAGACTGGTACTCGTCGACGCACC" },
    plantilla: py`# Ya existe el string adn.

`,
    pistas: ["Hay un método que reemplaza texto: adn.replace(..., ...)"],
    referencia: py`arn = adn.replace("T", "U")
print(arn)`,
    dato: "La ARN polimerasa de las bacterias copia entre 40 y 80 nucleótidos por segundo.",
    generar() {
      const adn = azar.seq(azar.int(200, 900));
      return { vars: { adn }, texto: adn };
    },
    resolver: (v) => v.adn.replaceAll("T", "U"),
  },

  {
    id: "REV",
    modulo: "adn",
    titulo: "Complemento reverso",
    xp: 15,
    leccion: `
<p>El ADN tiene dos hebras enrolladas en una doble hélice. Las bases de una hebra se emparejan con las de la otra siempre igual: <b>A con T</b> y <b>C con G</b>. Por eso, si conoces una hebra, conoces la otra.</p>
<p>Hay un detalle: las dos hebras van en direcciones opuestas. Las secuencias siempre se escriben en la dirección en que se leen (de 5' a 3'), así que para obtener la otra hebra hay que complementar y además <b>dar vuelta</b> la secuencia:</p>
${codigo(py`
hebra:        AAGC
complemento:  TTCG
al revés:     GCTT   <- complemento reverso
`)}
<h3>Dar vuelta un string</h3>
${codigo(py`
print("GATTACA"[::-1])   # ACATTAG
`)}
<h3>Construir un string letra por letra</h3>
${codigo(py`
pareja = {"A": "T", "T": "A", "C": "G", "G": "C"}
resultado = ""
for letra in "AAGC":
    resultado = resultado + pareja[letra]
print(resultado)   # TTCG
`)}`,
    enunciado: `<p>Imprime el complemento reverso de <code>adn</code>: cambia cada base por su pareja (A↔T, C↔G) y da vuelta el resultado.</p>`,
    ejemplo: { adn: "GATTACAGGC" },
    plantilla: py`# Ya existe el string adn.

`,
    pistas: [
      "adn[::-1] te da la secuencia al revés.",
      "Con un diccionario pareja = {\"A\": \"T\", ...} puedes cambiar letra por letra.",
      "Ojo con usar replace() varias veces seguidas: si cambias A por T y después T por A, deshaces el primer cambio.",
    ],
    referencia: py`pareja = {"A": "T", "T": "A", "C": "G", "G": "C"}
resultado = ""
for letra in adn[::-1]:
    resultado += pareja[letra]
print(resultado)`,
    dato: "Muchas enzimas de restricción cortan secuencias que son iguales a su propio complemento reverso, como GAATTC (la que corta EcoRI). Se les dice palíndromos.",
    generar() {
      const adn = azar.seq(azar.int(200, 900));
      return { vars: { adn }, texto: adn };
    },
    resolver: (v) => [...v.adn].reverse().map((c) => COMPLEMENTO[c]).join(""),
  },

  {
    id: "GCC",
    modulo: "adn",
    titulo: "Contenido GC",
    xp: 15,
    leccion: `
<p>El <b>contenido GC</b> es el porcentaje de bases de una secuencia que son G o C. Importa porque el par G–C está unido por tres puentes de hidrógeno y el par A–T solo por dos: un ADN con mucho GC es más estable y aguanta mejor el calor.</p>
<p>Además, cada especie tiene un contenido GC característico, así que sirve como una especie de huella para saber de dónde viene una secuencia.</p>
${codigo(py`
porcentaje = (cantidad de G + cantidad de C) / largo * 100
`)}
<h3>Números con decimales</h3>
<p>La división <code>/</code> siempre da un número decimal (un <i>float</i>). Si quieres mostrar menos decimales, usa <code>round()</code>:</p>
${codigo(py`
x = 2 / 3
print(x)             # 0.6666666666666666
print(round(x, 2))   # 0.67
`)}`,
    enunciado: `
<p>Imprime el contenido GC de <code>adn</code> como porcentaje, un número entre 0 y 100.</p>
<p>Se aceptan diferencias de hasta 0.01, así que puedes redondear a 2 decimales si quieres.</p>`,
    tolerancia: 0.01,
    ejemplo: { adn: "CAGACTACGAGTCGGTTATGAGTTAATCAT" },
    plantilla: py`# Ya existe el string adn.

`,
    pistas: [
      "Cuenta las G y las C con count() y súmalas.",
      "Divide esa suma por len(adn) y multiplica por 100.",
    ],
    referencia: py`gc = adn.count("G") + adn.count("C")
print(gc / len(adn) * 100)`,
    dato: "El contenido GC varía muchísimo: la bacteria Streptomyces coelicolor tiene cerca de 72 % de GC, y el parásito de la malaria, Plasmodium falciparum, apenas alrededor de 19 %.",
    generar() {
      const adn = azar.seqGC(azar.int(200, 900), 0.3 + Math.random() * 0.4);
      return { vars: { adn }, texto: adn };
    },
    resolver: (v) => pyFloat(gcPorcentaje(v.adn)),
  },

  {
    id: "HAM",
    modulo: "adn",
    titulo: "Contar mutaciones puntuales",
    xp: 15,
    leccion: `
<p>Una <b>mutación puntual</b> es el cambio de una sola letra del ADN por otra. Al comparar el mismo gen en dos personas o dos especies, contar las diferencias da una idea de qué tan emparentadas están.</p>
<p>La cantidad de posiciones en que dos secuencias del mismo largo son distintas se llama <b>distancia de Hamming</b>:</p>
${codigo(py`
AAGTGCGACAGCCTGCC
ATGTAGGTCGGCGAGCG
 ^  ^^ ^ ^  ^^  ^     distancia = 8
`)}
<h3>Recorrer dos strings a la vez</h3>
<p>Una forma es usar las posiciones con <code>range()</code>, que genera los números desde 0 hasta antes del número que le das:</p>
${codigo(py`
for i in range(4):
    print(i)        # 0, 1, 2, 3

s = "GAT"
t = "GCT"
for i in range(len(s)):
    print(s[i], t[i])
`)}
<p>Otra forma es <code>zip()</code>, que junta los elementos de a pares:</p>
${codigo(py`
for x, y in zip("GAT", "GCT"):
    print(x, y)     # G G / A C / T T
`)}`,
    enunciado: `<p><code>s</code> y <code>t</code> son dos secuencias del mismo largo. Imprime en cuántas posiciones son distintas.</p>`,
    ejemplo: { s: "AAGTGCGACAGCCTGCC", t: "ATGTAGGTCGGCGAGCG" },
    plantilla: py`# Ya existen los strings s y t.

`,
    pistas: [
      "Recorre las posiciones con for i in range(len(s)) y compara s[i] con t[i].",
      "Para \"distinto\" se usa !=.",
    ],
    referencia: py`diferencias = 0
for x, y in zip(s, t):
    if x != y:
        diferencias += 1
print(diferencias)`,
    dato: "La anemia falciforme la causa un solo cambio de letra en el gen HBB: un codón GAG pasa a ser GTG, y en la hemoglobina el aminoácido glutamato queda reemplazado por valina.",
    generar() {
      const s = azar.seq(azar.int(200, 800));
      const t = [...s].map((c) => (Math.random() < 0.15 ? azar.pick(BASES.replace(c, "").split("")) : c)).join("");
      return { vars: { s, t }, texto: `${s}\n${t}` };
    },
    resolver: (v) => String([...v.s].filter((c, i) => c !== v.t[i]).length),
  },

  {
    id: "PRO",
    modulo: "adn",
    titulo: "Traducir ARN a proteína",
    xp: 15,
    leccion: `
<p>Las proteínas hacen casi todo el trabajo en la célula, y están hechas de una cadena de <b>aminoácidos</b>. Hay 20 tipos y cada uno se escribe con una letra (M es metionina, W es triptófano, etc.).</p>
<p>El ribosoma lee el ARN de a tres letras, un codón a la vez, y por cada codón agrega un aminoácido. Qué aminoácido corresponde a cada codón lo dice el <b>código genético</b>:</p>
<ul>
<li>La traducción empieza en el codón <code>AUG</code> (metionina, M).</li>
<li>Termina al llegar a un <b>codón de término</b>: <code>UAA</code>, <code>UAG</code> o <code>UGA</code>. Ese codón no agrega nada.</li>
</ul>
<h3>Avanzar de a tres</h3>
<p><code>range()</code> acepta un tercer número: el salto.</p>
${codigo(py`
for i in range(0, 12, 3):
    print(i)        # 0, 3, 6, 9

arn = "AUGGCCUAA"
for i in range(0, len(arn), 3):
    print(arn[i:i+3])   # AUG, GCC, UAA
`)}
<h3>Salir de un ciclo con break</h3>
${codigo(py`
for letra in "GATTACA":
    if letra == "T":
        break       # sale del for
    print(letra)    # G, A
`)}`,
    enunciado: `
<p><code>arn</code> empieza con AUG. Tradúcelo a proteína usando el diccionario <code>codigo_genetico</code>, que ya está cargado (por ejemplo, <code>codigo_genetico["AUG"]</code> vale <code>"M"</code>).</p>
<p>Detente en el primer codón de término, cuyo valor en el diccionario es <code>"Stop"</code>, y no lo incluyas. Después de él puede haber más codones: ignóralos. Imprime la proteína como una sola palabra.</p>`,
    ejemplo: { arn: "AUGGCUUGGAAACCGUUAGCCUGAUAGGCA" },
    variablesFijas: { codigo_genetico: CODIGO_GENETICO },
    plantilla: py`# Ya existen arn y el diccionario codigo_genetico.
proteina = ""

`,
    pistas: [
      "for i in range(0, len(arn), 3): y dentro, codon = arn[i:i+3]",
      "Busca el aminoácido con codigo_genetico[codon]. Si es \"Stop\", usa break.",
      "Si no es Stop, súmalo al final: proteina += aminoacido",
    ],
    referencia: py`proteina = ""
for i in range(0, len(arn), 3):
    codon = arn[i:i+3]
    aminoacido = codigo_genetico[codon]
    if aminoacido == "Stop":
        break
    proteina += aminoacido
print(proteina)`,
    dato: "La proteína humana más grande es la titina, del músculo: tiene más de 34.000 aminoácidos.",
    generar() {
      const n = azar.int(15, 60);
      let arn = "AUG";
      for (let i = 0; i < n; i++) arn += azar.pick(CODONES_SIN_STOP);
      arn += azar.pick(CODONES_STOP);
      const extra = azar.int(0, 3);
      for (let i = 0; i < extra; i++) arn += azar.pick(Object.keys(CODIGO_GENETICO));
      return { vars: { arn }, texto: arn };
    },
    resolver: (v) => {
      let p = "";
      for (let i = 0; i + 3 <= v.arn.length; i += 3) {
        const a = CODIGO_GENETICO[v.arn.slice(i, i + 3)];
        if (a === "Stop") break;
        p += a;
      }
      return p;
    },
  },

  {
    id: "MOT",
    modulo: "adn",
    titulo: "Buscar un motivo",
    xp: 15,
    leccion: `
<p>Un <b>motivo</b> es una secuencia corta que se repite en el genoma y suele tener una función. Por ejemplo, la <b>caja TATA</b> (algo como TATAAA) marca cerca de dónde empieza a copiarse muchos genes. Encontrar motivos es una de las tareas más básicas de la bioinformática.</p>
<h3>Ventanas</h3>
<p>Para buscar <code>t</code> dentro de <code>s</code>, puedes mirar cada pedazo de <code>s</code> del mismo largo que <code>t</code>, como una ventana que se desliza:</p>
${codigo(py`
s = "GATATATGC"
t = "ATA"
for i in range(len(s) - len(t) + 1):
    print(i, s[i:i+len(t)])
# 0 GAT
# 1 ATA   <- coincide
# 2 TAT
# 3 ATA   <- coincide
# ...
`)}
<p>Fíjate que las coincidencias se pueden superponer (en las posiciones 1 y 3 comparten una A).</p>
<h3>Posiciones de biólogo</h3>
<p>Python cuenta desde 0, pero en biología las posiciones se cuentan desde <b>1</b>. Para pasar de una a otra, suma 1.</p>
<p>Y un truco: <code>print(*lista)</code> imprime los elementos de una lista separados por espacios, sin corchetes.</p>`,
    enunciado: `<p>Encuentra todas las posiciones donde <code>t</code> aparece dentro de <code>s</code> (pueden superponerse). Imprime las posiciones separadas por espacios, contando desde 1.</p>`,
    ejemplo: { s: "TTATATGCGATATAGCATAT", t: "ATAT" },
    plantilla: py`# Ya existen los strings s y t.
posiciones = []

`,
    pistas: [
      "La ventana es s[i:i+len(t)]. Compárala con t usando ==.",
      "Si coinciden, guarda i + 1 con posiciones.append(i + 1).",
      "Al final: print(*posiciones)",
    ],
    referencia: py`posiciones = []
for i in range(len(s) - len(t) + 1):
    if s[i:i+len(t)] == t:
        posiciones.append(i + 1)
print(*posiciones)`,
    dato: "La caja TATA suele estar unas 25 a 35 bases antes del punto donde empieza la transcripción del gen.",
    generar() {
      const t = azar.seq(azar.int(3, 5));
      const arr = [...azar.seq(azar.int(90, 220))];
      const veces = azar.int(3, 6);
      for (let k = 0; k < veces; k++) {
        const p = azar.int(0, arr.length - t.length);
        for (let j = 0; j < t.length; j++) arr[p + j] = t[j];
      }
      const s = arr.join("");
      return { vars: { s, t }, texto: `${s}\n${t}` };
    },
    resolver: (v) => {
      const pos = [];
      for (let i = 0; i + v.t.length <= v.s.length; i++) if (v.s.slice(i, i + v.t.length) === v.t) pos.push(i + 1);
      return pos.join(" ");
    },
  },

  // ======================================================= MÓDULO 3: REAL
  {
    id: "FAS",
    modulo: "real",
    titulo: "Leer archivos FASTA",
    xp: 20,
    leccion: `
<p>Las secuencias se guardan casi siempre en <b>formato FASTA</b>. Cada secuencia empieza con una línea que comienza con <code>&gt;</code> seguida de un nombre (el ID), y en las líneas siguientes va la secuencia, a veces cortada en varias líneas:</p>
${codigo(py`
>Codon_0042
GTTGGTGATCATCCACTCCCGGCCGGAGAAACGGGAGTACTGATCGGTGAATCAAACAGG
TAAGTCTTCCCTTCAACTGG
>Codon_1337
GATAGCTTGCGTTGCCTAACATGAACCTCGAGAAATACTACCCGCGGGCTTCAAATCGAC
`)}
<h3>Leer línea por línea</h3>
${codigo(py`
for linea in datos.splitlines():
    if linea.startswith(">"):
        print("ID:", linea[1:])     # sin el >
    else:
        print("secuencia:", linea)
`)}
<p>Para juntar las líneas de cada secuencia, guárdalas en un diccionario <code>{id: secuencia}</code> y ve pegando con <code>+=</code> sobre el último ID que viste.</p>
<h3>Tus propias funciones</h3>
<p>Con <code>def</code> creas una función. <code>return</code> devuelve el resultado:</p>
${codigo(py`
def gc(seq):
    return (seq.count("G") + seq.count("C")) / len(seq) * 100

print(gc("GGCA"))   # 75.0
`)}`,
    enunciado: `
<p><code>datos</code> tiene varias secuencias en formato FASTA. Imprime el ID (sin el <code>&gt;</code>) de la secuencia con mayor contenido GC y, en la línea siguiente, su porcentaje GC.</p>
<p>Se aceptan diferencias de hasta 0.01 en el porcentaje.</p>`,
    tolerancia: 0.01,
    ejemplo: {
      datos: ">Codon_0042\nGTTGGTGATCATCCACTCCCGGCCGGAGAAACGGGAGTACTGATCGGTGAATCAAACAGG\nTAAGTCTTCCCTTCAACTGG\n>Codon_1337\nGATAGCTTGCGTTGCCTAACATGAACCTCGAGAAATACTACCCGCGGGCTTCAAATCGAC\nTTTGGGGAAGGGACTGGGGTATAG\n>Codon_2718\nCCAGGGAGAGTATACGCAGAGTTGTCGCTGAGAGGAGTAAAAGTCTGAGCTGGTCCGCGC\nAAGGGCCTGCTCGACGCAACAATCGGC",
    },
    plantilla: py`# Ya existe el string datos, en formato FASTA.
secuencias = {}
id_actual = None

for linea in datos.splitlines():
    # completa aquí
    pass

`,
    pistas: [
      "Si la línea empieza con \">\", guarda id_actual = linea[1:] y crea secuencias[id_actual] = \"\".",
      "Si no, pega la línea: secuencias[id_actual] += linea",
      "Escribe una función gc(seq) y recorre el diccionario guardando el ID con el mayor valor.",
    ],
    referencia: py`def gc(seq):
    return (seq.count("G") + seq.count("C")) / len(seq) * 100

secuencias = {}
id_actual = None
for linea in datos.splitlines():
    if linea.startswith(">"):
        id_actual = linea[1:]
        secuencias[id_actual] = ""
    else:
        secuencias[id_actual] += linea.strip()

mejor = max(secuencias, key=lambda i: gc(secuencias[i]))
print(mejor)
print(gc(secuencias[mejor]))`,
    dato: "El formato FASTA nació en 1985 junto con un programa del mismo nombre para comparar secuencias. El programa ya casi no se usa, pero el formato sigue en todas partes.",
    generar() {
      let registros, gcs;
      do {
        const n = azar.int(3, 6);
        const ids = new Set();
        while (ids.size < n) ids.add(`Codon_${String(azar.int(0, 9999)).padStart(4, "0")}`);
        registros = [...ids].map((id) => [id, azar.seqGC(azar.int(60, 180), 0.3 + Math.random() * 0.4)]);
        gcs = registros.map(([, s]) => gcPorcentaje(s)).sort((a, b) => b - a);
      } while (gcs[0] - gcs[1] < 0.5);
      const datos = fastaTexto(registros);
      return { vars: { datos }, texto: datos };
    },
    resolver: (v) => {
      const regs = [];
      for (const l of v.datos.split("\n")) {
        if (l.startsWith(">")) regs.push([l.slice(1), ""]);
        else regs[regs.length - 1][1] += l.trim();
      }
      let mejor = regs[0];
      for (const r of regs) if (gcPorcentaje(r[1]) > gcPorcentaje(mejor[1])) mejor = r;
      return `${mejor[0]}\n${pyFloat(gcPorcentaje(mejor[1]))}`;
    },
  },

  {
    id: "FIB",
    modulo: "real",
    titulo: "Conejos y recurrencias",
    xp: 20,
    leccion: `
<p>En 1202, Leonardo de Pisa (Fibonacci) planteó este problema: una pareja de conejos recién nacidos tarda un mes en madurar y, desde entonces, produce una pareja nueva cada mes. ¿Cuántas parejas hay después de <i>n</i> meses?</p>
<p>Si <i>F(n)</i> es la cantidad de parejas en el mes <i>n</i>, las parejas del mes <i>n</i> son las que ya había el mes anterior más las crías de las que ya eran adultas hace dos meses:</p>
${codigo(py`
F(1) = 1
F(2) = 1
F(n) = F(n-1) + F(n-2)       ->  1, 1, 2, 3, 5, 8, 13, ...
`)}
<p>Una fórmula así, donde cada valor se calcula con los anteriores, se llama <b>relación de recurrencia</b>. En biología se usan para modelar poblaciones, y más adelante en este curso verás que también son la base de los algoritmos de alineamiento.</p>
<h3>Recordar los dos últimos valores</h3>
<p>No necesitas guardar toda la sucesión: basta con los dos últimos valores. Python permite asignar dos variables a la vez:</p>
${codigo(py`
a, b = 1, 1           # F(1), F(2)
for _ in range(5):    # avanzar 5 meses
    a, b = b, a + b
print(b)              # F(7) = 13
`)}
<p>El <code>_</code> es un nombre de variable que se usa cuando no te importa su valor. Y los enteros de Python no tienen límite, así que no te preocupes si los números se ponen gigantes.</p>`,
    enunciado: `
<p>Ahora cada pareja adulta produce <code>k</code> parejas nuevas por mes en lugar de una. Los conejos nunca mueren. Es decir:</p>
${codigo(py`
F(1) = F(2) = 1
F(n) = F(n-1) + k * F(n-2)
`)}
<p>Imprime cuántas parejas hay en el mes <code>n</code>.</p>`,
    ejemplo: { n: 6, k: 2 },
    plantilla: py`# Ya existen n y k.

`,
    pistas: [
      "Empieza con a, b = 1, 1 (los meses 1 y 2).",
      "En cada mes nuevo: a, b = b, b + k * a",
      "Desde el mes 2 hasta el mes n hay que avanzar n - 2 veces: for _ in range(n - 2):",
    ],
    referencia: py`a, b = 1, 1
for _ in range(n - 2):
    a, b = b, b + k * a
print(b)`,
    dato: "Los números de Fibonacci aparecen en la naturaleza: en las espirales de las semillas de un girasol o de las escamas de una piña se cuentan casi siempre dos números seguidos de la sucesión.",
    generar() {
      const n = azar.int(20, 40), k = azar.int(1, 5);
      return { vars: { n, k }, texto: `${n} ${k}` };
    },
    resolver: (v) => {
      let a = 1n, b = 1n;
      const k = BigInt(v.k);
      for (let i = 0; i < v.n - 2; i++) [a, b] = [b, b + k * a];
      return String(b);
    },
  },

  {
    id: "MAS",
    modulo: "real",
    titulo: "Masa de una proteína",
    xp: 20,
    leccion: `
<p>Una forma de identificar proteínas es pesarlas con un <b>espectrómetro de masas</b>. La masa se mide en <b>daltons</b> (Da): un dalton es más o menos lo que pesa un átomo de hidrógeno.</p>
<p>Cada aminoácido de la cadena aporta su propia masa, así que la masa de la cadena es la suma de las masas de sus aminoácidos.</p>
<h3>Sumar con un diccionario</h3>
${codigo(py`
precios = {"pan": 1200, "leche": 990}
compra = ["pan", "leche", "pan"]
total = 0
for producto in compra:
    total += precios[producto]
print(total)   # 3390
`)}
<h3>Los decimales no son exactos</h3>
<p>Los computadores guardan los decimales con una precisión limitada, así que a veces aparecen colitas raras:</p>
${codigo(py`
print(0.1 + 0.2)             # 0.30000000000000004
print(round(0.1 + 0.2, 3))   # 0.3
`)}
<p>No es un error tuyo. Por eso aquí se aceptan diferencias pequeñas.</p>`,
    enunciado: `
<p><code>proteina</code> es una cadena de aminoácidos, con una letra por aminoácido, y <code>masas</code> es un diccionario con la masa de cada uno. Imprime la masa total: la suma de las masas de todos sus aminoácidos.</p>
<p>Se aceptan diferencias de hasta 0.01.</p>`,
    tolerancia: 0.01,
    ejemplo: { proteina: "PEPTIDE" },
    variablesFijas: { masas: MASAS },
    plantilla: py`# Ya existen proteina y el diccionario masas.

`,
    pistas: [
      "Empieza con total = 0.",
      "Para cada letra aa de proteina, suma masas[aa].",
    ],
    referencia: py`total = 0
for aa in proteina:
    total += masas[aa]
print(round(total, 3))`,
    dato: "La hemoglobina, que lleva el oxígeno en la sangre, pesa unos 64.000 daltons y está formada por cuatro cadenas de aminoácidos.",
    generar() {
      const proteina = azar.seq(azar.int(80, 500), Object.keys(MASAS).join(""));
      return { vars: { proteina }, texto: proteina };
    },
    resolver: (v) => pyFloat([...v.proteina].reduce((t, a) => t + MASAS[a], 0)),
  },

  {
    id: "CON",
    modulo: "real",
    titulo: "Perfil y secuencia consenso",
    xp: 25,
    leccion: `
<p>Cuando tienes el mismo pedazo de ADN de muchos individuos o especies, puedes ponerlos uno debajo del otro (alineados) y contar qué base aparece en cada columna. Esa tabla de conteos se llama <b>matriz de perfil</b>, y la secuencia que toma la base más frecuente de cada columna es la <b>secuencia consenso</b>:</p>
${codigo(py`
         A C G T T G C A
         A C G A T G C A
         T C G T T G C C
         A C C T T G A A
         A C G T A G C A

A:       4 0 0 1 1 0 1 4
C:       0 5 1 0 0 0 4 1
G:       0 0 4 0 0 5 0 0
T:       1 0 0 4 4 0 0 0

consenso A C G T T G C A
`)}
<h3>Listas de listas</h3>
<p>Para guardar un perfil puedes usar un diccionario donde cada base tiene una lista de números, una por columna:</p>
${codigo(py`
largo = 8
perfil = {"A": [0] * largo, "C": [0] * largo,
          "G": [0] * largo, "T": [0] * largo}
print(perfil["A"])   # [0, 0, 0, 0, 0, 0, 0, 0]
perfil["G"][2] += 1  # una G más en la columna 2
`)}
<p>Y para recorrer todas las secuencias y todas sus posiciones, pones un <code>for</code> dentro de otro:</p>
${codigo(py`
for seq in secuencias:
    for i in range(len(seq)):
        ...
`)}`,
    enunciado: `
<p><code>secuencias</code> es una lista de secuencias del mismo largo. Por si quieres practicar, también vienen en formato FASTA en <code>datos</code>.</p>
<p>Imprime primero la secuencia consenso y luego la matriz de perfil, con una línea por base en este formato:</p>
<pre class="out">A: 4 0 0 1 1 0 1 4
C: 0 5 1 0 0 0 4 1
G: 0 0 4 0 0 5 0 0
T: 1 0 0 4 4 0 0 0</pre>
<p>En los datos de este problema nunca hay empates en una columna.</p>`,
    ejemplo: { secuencias: ["ACGTTGCA", "ACGATGCA", "TCGTTGCC", "ACCTTGAA", "ACGTAGCA"] },
    conDatos: (secs) => fastaTexto(secs.map((s, i) => [`Codon_${i + 1}`, s])),
    plantilla: py`# Ya existe la lista secuencias.
largo = len(secuencias[0])
perfil = {"A": [0] * largo, "C": [0] * largo,
          "G": [0] * largo, "T": [0] * largo}

`,
    pistas: [
      "Recorre cada secuencia y cada posición i, y suma: perfil[seq[i]][i] += 1",
      "Para el consenso, en cada columna i busca la base con el número más alto entre perfil[\"A\"][i], perfil[\"C\"][i], etc.",
      "Para imprimir una fila: print(\"A:\", *perfil[\"A\"])",
    ],
    referencia: py`largo = len(secuencias[0])
perfil = {"A": [0] * largo, "C": [0] * largo,
          "G": [0] * largo, "T": [0] * largo}

for seq in secuencias:
    for i in range(largo):
        perfil[seq[i]][i] += 1

consenso = ""
for i in range(largo):
    mejor = max("ACGT", key=lambda base: perfil[base][i])
    consenso += mejor

print(consenso)
for base in "ACGT":
    print(base + ":", *perfil[base])`,
    dato: "Las secuencias consenso sirven para encontrar sitios importantes del ADN, como los lugares donde se pegan las proteínas que encienden y apagan genes.",
    generar() {
      let secs;
      do {
        const L = azar.int(10, 30), n = azar.int(5, 10);
        const base = azar.seq(L);
        secs = Array.from({ length: n }, () =>
          [...base].map((c) => (Math.random() < 0.6 ? c : azar.pick(BASES.split("")))).join(""),
        );
      } while (hayEmpates(secs));
      const datos = fastaTexto(secs.map((s, i) => [`Codon_${i + 1}`, s]));
      return { vars: { secuencias: secs, datos }, texto: datos };
    },
    resolver: (v) => {
      const p = perfilDe(v.secuencias);
      let cons = "";
      for (let i = 0; i < v.secuencias[0].length; i++) {
        let mejor = "A";
        for (const b of BASES) if (p[b][i] > p[mejor][i]) mejor = b;
        cons += mejor;
      }
      return [cons, ...BASES.split("").map((b) => `${b}: ${p[b].join(" ")}`)].join("\n");
    },
  },

  {
    id: "MEN",
    modulo: "real",
    titulo: "La primera ley de Mendel",
    xp: 25,
    leccion: `
<p>Entre 1856 y 1863, Gregor Mendel cruzó miles de plantas de arveja y descubrió cómo se heredan los rasgos. Cada individuo tiene dos copias de cada gen, llamadas <b>alelos</b>, y a cada hijo le pasa una al azar.</p>
<p>Si un alelo es <b>dominante</b> (lo escribimos <code>Y</code>) basta una copia para que se note el rasgo. Un alelo <b>recesivo</b> (<code>y</code>) solo se nota si hay dos copias. Hay tres combinaciones posibles:</p>
<ul>
<li><code>YY</code>: homocigoto dominante</li>
<li><code>Yy</code>: heterocigoto</li>
<li><code>yy</code>: homocigoto recesivo</li>
</ul>
<p>Para un cruce <code>Yy × Yy</code>, el <b>cuadro de Punnett</b> muestra las cuatro combinaciones igual de probables:</p>
${codigo(py`
        Y     y
  Y    YY    Yy
  y    Yy    yy      ->  probabilidad de yy = 1/4
`)}
<h3>Elegir dos sin repetir</h3>
<p>Si en una bolsa hay 3 bolitas rojas y 2 azules y sacas dos sin devolverlas, la probabilidad de sacar dos rojas es:</p>
${codigo(py`
(3 / 5) * (2 / 4)  =  0.3
`)}
<p>La primera es roja con probabilidad 3 de 5, y como ya sacaste una roja, la segunda lo es con probabilidad 2 de 4.</p>`,
    enunciado: `
<p>En una población hay <code>k</code> individuos homocigotos dominantes, <code>m</code> heterocigotos y <code>n</code> homocigotos recesivos. Se eligen dos individuos distintos al azar y se cruzan.</p>
<p>¿Cuál es la probabilidad de que el hijo tenga al menos un alelo dominante, y por lo tanto muestre el rasgo dominante? Imprime el número con al menos 3 decimales.</p>`,
    ejemplo: { k: 2, m: 2, n: 2 },
    plantilla: py`# Ya existen k, m y n.
total = k + m + n

`,
    pistas: [
      "Es más fácil calcular lo contrario: la probabilidad de que el hijo sea yy. Después haces 1 − eso.",
      "Hay tres cruces que pueden dar yy: recesivo × recesivo (siempre), recesivo × heterocigoto (la mitad de las veces) y heterocigoto × heterocigoto (un cuarto de las veces).",
      "Elegir un recesivo y un heterocigoto puede pasar en dos órdenes: (n/total)·(m/(total−1)) + (m/total)·(n/(total−1)).",
    ],
    referencia: py`total = k + m + n
nn = (n / total) * ((n - 1) / (total - 1))
nm = (n / total) * (m / (total - 1)) + (m / total) * (n / (total - 1))
mm = (m / total) * ((m - 1) / (total - 1))

recesivo = nn * 1 + nm * 0.5 + mm * 0.25
print(1 - recesivo)`,
    dato: "Mendel publicó sus resultados en 1866, pero casi nadie les prestó atención hasta 1900, cuando otros tres científicos llegaron a lo mismo por su cuenta.",
    generar() {
      const k = azar.int(2, 30), m = azar.int(2, 30), n = azar.int(2, 30);
      return { vars: { k, m, n }, texto: `${k} ${m} ${n}` };
    },
    resolver: ({ k, m, n }) => {
      const t = k + m + n;
      const rec = (n * (n - 1) + n * m + (m * (m - 1)) / 4) / (t * (t - 1));
      return pyFloat(1 - rec);
    },
  },

  {
    id: "EDI",
    modulo: "real",
    titulo: "Jefe final: distancia de edición",
    xp: 50,
    leccion: `
<p>Al comparar secuencias reales, además de cambios de letra hay <b>inserciones</b> (aparece una letra nueva) y <b>eliminaciones</b> (desaparece una). La <b>distancia de edición</b> es el número mínimo de cambios, inserciones y eliminaciones necesarios para convertir una secuencia en otra.</p>
<p>Probar todas las combinaciones de cambios sería eterno. El truco es la <b>programación dinámica</b>: resolver primero problemas chiquitos, guardar sus respuestas en una tabla y usarlas para resolver los más grandes, igual que con los conejos.</p>
<h3>La tabla</h3>
<p><code>D[i][j]</code> es la distancia entre las primeras <code>i</code> letras de <code>s</code> y las primeras <code>j</code> letras de <code>t</code>. Para <code>s = "GCAT"</code> y <code>t = "GAT"</code>:</p>
${codigo(py`
         ""   G   A   T
    ""    0   1   2   3
    G     1   0   1   2
    C     2   1   1   2
    A     3   2   1   2
    T     4   3   2   1   <- respuesta: 1 (eliminar la C)
`)}
<ul>
<li>La primera fila y la primera columna son fáciles: convertir <i>i</i> letras en nada cuesta <i>i</i> eliminaciones.</li>
<li>Cada casilla sale del mínimo de tres caminos:</li>
</ul>
${codigo(py`
D[i][j] = min(
    D[i-1][j] + 1,           # eliminar s[i-1]
    D[i][j-1] + 1,           # insertar t[j-1]
    D[i-1][j-1] + costo,     # costo: 0 si las letras son iguales, 1 si no
)
`)}
<h3>Tablas en Python</h3>
<p>Una tabla es una lista de listas. <code>D[i][j]</code> es la fila <code>i</code>, columna <code>j</code>:</p>
${codigo(py`
D = [[0] * 3 for _ in range(2)]
print(D)        # [[0, 0, 0], [0, 0, 0]]
D[1][2] = 7
print(D)        # [[0, 0, 0], [0, 0, 7]]
`)}`,
    enunciado: `<p>Imprime la distancia de edición entre <code>s</code> y <code>t</code>: el número mínimo de sustituciones, inserciones y eliminaciones necesarias para convertir una en la otra.</p>`,
    ejemplo: { s: "GCATTACA", t: "GATTAGCA" },
    plantilla: py`# Ya existen los strings s y t.
# Tabla de (len(s) + 1) filas por (len(t) + 1) columnas, llena de ceros
D = [[0] * (len(t) + 1) for _ in range(len(s) + 1)]

# 1) Llena la primera columna y la primera fila

# 2) Llena el resto con la regla del mínimo

print(D[len(s)][len(t)])
`,
    pistas: [
      "Primera columna: for i in range(len(s) + 1): D[i][0] = i. Lo mismo para la primera fila con j.",
      "Usa dos for anidados: i desde 1 hasta len(s) y j desde 1 hasta len(t), con range(1, len(s) + 1).",
      "costo = 0 if s[i-1] == t[j-1] else 1, y luego D[i][j] = min(D[i-1][j] + 1, D[i][j-1] + 1, D[i-1][j-1] + costo)",
    ],
    referencia: py`D = [[0] * (len(t) + 1) for _ in range(len(s) + 1)]

for i in range(len(s) + 1):
    D[i][0] = i
for j in range(len(t) + 1):
    D[0][j] = j

for i in range(1, len(s) + 1):
    for j in range(1, len(t) + 1):
        costo = 0 if s[i-1] == t[j-1] else 1
        D[i][j] = min(D[i-1][j] + 1,
                      D[i][j-1] + 1,
                      D[i-1][j-1] + costo)

print(D[len(s)][len(t)])`,
    dato: "Esta misma idea está detrás de los programas que alinean secuencias, como el algoritmo de Needleman-Wunsch (1970), y también de los correctores ortográficos que te sugieren la palabra más parecida.",
    generar() {
      const s = azar.seq(azar.int(20, 50));
      const arr = [...s];
      const cambios = azar.int(3, 10);
      for (let c = 0; c < cambios; c++) {
        const tipo = azar.int(0, 2);
        const p = azar.int(0, arr.length - 1);
        if (tipo === 0) arr[p] = azar.pick(BASES.split(""));
        else if (tipo === 1) arr.splice(p, 0, azar.pick(BASES.split("")));
        else if (arr.length > 5) arr.splice(p, 1);
      }
      const t = arr.join("");
      return { vars: { s, t }, texto: `${s}\n${t}` };
    },
    resolver: (v) => String(distanciaEdicion(v.s, v.t)),
  },
];

// Variables completas de un problema: las del ejemplo o del generador,
// más las tablas fijas (código genético, masas) y la versión FASTA si aplica.
export function variablesCompletas(problema, vars) {
  const extra = {};
  if (problema.conDatos && vars.secuencias && !vars.datos) extra.datos = problema.conDatos(vars.secuencias);
  return { ...vars, ...extra, ...(problema.variablesFijas || {}) };
}

// La secuencia que se va "leyendo" a medida que se resuelven problemas:
// el comienzo del gen HBB humano (β-globina).
export const LECTURA = "ATGGTGCATCTGACTCCTG";
