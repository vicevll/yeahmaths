// Contenido de yeahmaths: capítulos y problemas.
// Cada problema define su teoría, el problema, un ejemplo fijo, un generador
// de datos nuevos, una solución en JavaScript (para comprobar respuestas) y
// una solución de referencia en Python (que se muestra al resolverlo).

const py = String.raw;

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Bloque de código para la teoría (conserva la sangría de la primera línea).
const codigo = (s) => `<pre class="code">${esc(s.replace(/^\n+/, "").trimEnd())}</pre>`;

// Formatea un decimal como lo imprimiría Python (5 -> 5.0).
const pyFloat = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x));

// ---------------------------------------------------------------------------
// Datos al azar

export const azar = {
  int(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  },
  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },
  lista(n, a, b) {
    return Array.from({ length: n }, () => azar.int(a, b));
  },
};

const esPrimo = (n) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

const PRIMOS_CHICOS = Array.from({ length: 200 }, (_, i) => i).filter(esPrimo);

// ---------------------------------------------------------------------------
// Capítulos

export const MODULOS = [
  {
    id: "python",
    titulo: "Python con números",
    descripcion:
      "Variables, operaciones, ciclos, listas y funciones, aprendidos con problemas de matemáticas desde el primer minuto.",
  },
  {
    id: "numeros",
    titulo: "Números y patrones",
    descripcion:
      "Algoritmos clásicos de la teoría de números: Euclides, Eratóstenes, Collatz, bases, primos, Pascal y potencias gigantes.",
  },
  {
    id: "algoritmos",
    titulo: "Algoritmos clásicos",
    descripcion:
      "Ordenar, aproximar raíces, calcular áreas, multiplicar matrices, recursión y programación dinámica. Al final, π como Arquímedes.",
  },
];

// ---------------------------------------------------------------------------
// Problemas (en orden: cada uno desbloquea el siguiente)

export const PROBLEMAS = [
  // ============================================ CAPÍTULO 1: PYTHON CON NÚMEROS
  {
    id: "PIT",
    modulo: "python",
    titulo: "Pitágoras",
    xp: 10,
    leccion: `
<p>Cada desafío tiene teoría, un enunciado y un editor donde escribes Python. Con <b>Ejecutar ejemplo</b>, tu código corre con los datos del ejemplo para que veas si va bien. Con <b>Comprobar</b>, corre varias veces con datos nuevos que no has visto, incluidos algunos casos difíciles. Si todas las respuestas son correctas, el desafío queda resuelto y se desbloquea el siguiente.</p>
<p>Al comprobar se revisan los números que imprime tu programa y su orden. Puedes acompañarlos de texto si quieres, pero no imprimas números de más.</p>
<h3>Variables</h3>
<p>Una variable es un nombre que guarda un valor. En este problema ya existen dos variables, <code>a</code> y <code>b</code>, con números. No tienes que crearlas, y cambian cada vez que compruebas: tu código tiene que funcionar con cualquier valor.</p>
<h3>Operaciones</h3>
<p>Python funciona como una calculadora:</p>
${codigo(py`
print(7 + 3)     # 10
print(7 - 3)     # 4
print(7 * 3)     # 21
print(7 / 2)     # 3.5
print(2 ** 10)   # 1024   (potencia: 2 elevado a 10)
print(9 ** 0.5)  # 3.0    (elevar a 0.5 es sacar raíz cuadrada)
`)}
<p>Se respeta el orden de las operaciones de matemáticas: primero potencias, luego multiplicaciones y divisiones, al final sumas y restas. Usa paréntesis para cambiarlo.</p>
<p>Puedes guardar resultados en variables nuevas y mostrarlos con <code>print()</code>:</p>
${codigo(py`
area = a * b / 2
print(area)
`)}
<p>Lo que va después de <code>#</code> es un comentario: Python lo ignora.</p>`,
    enunciado: `<p>Los catetos de un triángulo rectángulo miden <code>a</code> y <code>b</code>. Imprime cuánto mide la hipotenusa.</p>
<p>Ojo: <code>a</code> y <code>b</code> valen 3 y 4 solo en el ejemplo. Al comprobar se prueban otros valores, así que calcula con las variables, no con los números.</p>
<p>Basta con 2 decimales: puedes imprimir el número completo o redondearlo.</p>`,
    tolerancia: 0.01,
    ejemplo: { a: 3, b: 4 },
    bordes: [{ a: 1, b: 1 }, { a: 5, b: 12 }],
    plantilla: py`# Ya existen las variables a y b.

`,
    pistas: [
      "La hipotenusa c cumple c² = a² + b².",
      "Para la raíz cuadrada eleva a 0.5: (algo) ** 0.5. Ojo con los paréntesis.",
    ],
    referencia: py`c = (a ** 2 + b ** 2) ** 0.5
print(c)`,
    dato: "Una tablilla babilónica de hace unos 3.800 años, llamada Plimpton 322, ya tenía una lista de ternas de números enteros que cumplen a² + b² = c², como 3, 4 y 5.",
    generar() {
      const a = azar.int(1, 200), b = azar.int(1, 200);
      return { vars: { a, b }, texto: `${a} ${b}` };
    },
    resolver: (v) => pyFloat(Math.sqrt(v.a ** 2 + v.b ** 2)),
  },

  {
    id: "RES",
    modulo: "python",
    titulo: "Horas, minutos y segundos",
    xp: 10,
    leccion: `
<h3>División entera y resto</h3>
<p>Cuando divides 17 por 5, cabe 3 veces y sobran 2: 17 = 5 · 3 + 2. En Python, <code>//</code> da el cociente entero y <code>%</code> da el resto:</p>
${codigo(py`
print(17 // 5)   # 3
print(17 % 5)    # 2
`)}
<p>El resto sirve para muchísimas cosas. Por ejemplo, un número es par si <code>n % 2</code> da 0, y <code>n % 10</code> es su última cifra.</p>
<h3>Varios valores en un print</h3>
<p>Si le pasas varias cosas a <code>print()</code> separadas por comas, las imprime con un espacio entre ellas:</p>
${codigo(py`
print(17 // 5, 17 % 5)   # 3 2
`)}`,
    enunciado: `
<p>Un cronómetro marca <code>segundos</code> segundos. Imprime cuántas horas, minutos y segundos son, como tres números enteros separados por espacios.</p>
<p>Por ejemplo, 3725 segundos son 1 hora, 2 minutos y 5 segundos.</p>`,
    ejemplo: { segundos: 3725 },
    bordes: [{ segundos: 0 }, { segundos: 59 }, { segundos: 3600 }, { segundos: 86399 }],
    plantilla: py`# Ya existe la variable segundos.

`,
    pistas: [
      "Una hora tiene 3600 segundos, así que segundos // 3600 son las horas completas.",
      "Lo que sobra, segundos % 3600, se reparte en minutos (// 60) y segundos (% 60).",
    ],
    referencia: py`horas = segundos // 3600
resto = segundos % 3600
minutos = resto // 60
seg = resto % 60
print(horas, minutos, seg)`,
    dato: "Contamos el tiempo de a 60 por herencia de los babilonios, que usaban un sistema de numeración en base 60. Por eso una hora tiene 60 minutos y un círculo tiene 360 grados.",
    generar() {
      const segundos = azar.int(0, 400000);
      return { vars: { segundos }, texto: String(segundos) };
    },
    resolver: ({ segundos: s }) => `${Math.floor(s / 3600)} ${Math.floor((s % 3600) / 60)} ${s % 60}`,
  },

  {
    id: "SUM",
    modulo: "python",
    titulo: "Sumas con ciclos",
    xp: 10,
    leccion: `
<p>Cuenta la historia que a Gauss, con unos 9 años, su profesor le pidió sumar los números del 1 al 100 para tenerlo ocupado. Gauss respondió casi de inmediato: 5050. Se había dado cuenta de que 1 + 100, 2 + 99, 3 + 98… siempre suman 101, y hay 50 de esos pares.</p>
<p>Un computador no necesita el truco: puede sumar uno por uno, muy rápido.</p>
<h3>El ciclo for</h3>
<p><code>range(inicio, fin)</code> genera los números desde <code>inicio</code> hasta <b>antes</b> de <code>fin</code>. Un <code>for</code> repite un bloque para cada uno:</p>
${codigo(py`
for i in range(1, 5):
    print(i)        # 1, 2, 3, 4
`)}
<p>Fíjate en los dos puntos <code>:</code> al final de la línea del <code>for</code> y en que lo de adentro va corrido 4 espacios. Esa sangría le dice a Python qué se repite. En el editor, la tecla Tab pone los 4 espacios.</p>
<h3>Acumular</h3>
<p>Para sumar muchos números, parte con un total en 0 y súmale algo en cada vuelta:</p>
${codigo(py`
total = 0
for i in range(1, 101):
    total = total + i     # también se escribe total += i
print(total)              # 5050
`)}`,
    enunciado: `<p>Imprime la suma de los cuadrados de los números del 1 al <code>n</code>, es decir, 1² + 2² + 3² + … + n².</p>`,
    ejemplo: { n: 4 },
    bordes: [{ n: 1 }],
    plantilla: py`# Ya existe la variable n.
total = 0
# escribe aquí tu ciclo for (antes del print)

print(total)
`,
    pistas: [
      "for i in range(1, n + 1): recorre 1, 2, …, n.",
      "Dentro del ciclo suma el cuadrado: total += i ** 2",
    ],
    referencia: py`total = 0
for i in range(1, n + 1):
    total += i ** 2
print(total)`,
    dato: "Hay una fórmula para esta suma: n(n + 1)(2n + 1) / 6. Pruébala con tu programa: tiene que darte lo mismo para cualquier n.",
    generar() {
      const n = azar.int(1, 3000);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => String((BigInt(n) * BigInt(n + 1) * BigInt(2 * n + 1)) / 6n),
  },

  {
    id: "DIV",
    modulo: "python",
    titulo: "Divisores",
    xp: 10,
    leccion: `
<h3>Condiciones con if</h3>
<p><code>if</code> ejecuta un bloque solo si se cumple una condición. Para comparar se usan <code>==</code> (igual, con dos signos), <code>!=</code> (distinto), <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code> y <code>&gt;=</code>:</p>
${codigo(py`
n = 12
if n % 2 == 0:
    print("par")
else:
    print("impar")
`)}
<p>Un número <code>d</code> es divisor de <code>n</code> si la división es exacta, o sea, si <code>n % d == 0</code>.</p>
<h3>Listas</h3>
<p>Una lista guarda varios valores en orden. Con <code>append</code> agregas uno al final:</p>
${codigo(py`
pares = []
for i in range(1, 9):
    if i % 2 == 0:
        pares.append(i)
print(pares)     # [2, 4, 6, 8]
print(*pares)    # 2 4 6 8
`)}
<p>El asterisco de <code>print(*lista)</code> imprime los elementos separados por espacios, sin corchetes ni comas.</p>`,
    enunciado: `<p>Imprime todos los divisores de <code>n</code>, de menor a mayor, separados por espacios.</p>`,
    ejemplo: { n: 28 },
    bordes: [{ n: 2 }, { n: 7919 }, { n: 36 }],
    plantilla: py`# Ya existe la variable n.
divisores = []

`,
    pistas: [
      "Prueba cada d de 1 a n con for d in range(1, n + 1):",
      "Si n % d == 0, agrégalo con divisores.append(d). Al final, print(*divisores).",
    ],
    referencia: py`divisores = []
for d in range(1, n + 1):
    if n % d == 0:
        divisores.append(d)
print(*divisores)`,
    dato: "28 es un número perfecto: la suma de sus divisores menores que él (1 + 2 + 4 + 7 + 14) da exactamente 28. Se conocen muy pocos números perfectos y nadie sabe si existe alguno impar.",
    generar() {
      const n = azar.int(2, 20000);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => {
      const d = [];
      for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i);
      return d.join(" ");
    },
  },

  {
    id: "MED",
    modulo: "python",
    titulo: "Media y mediana",
    xp: 10,
    leccion: `
<p>La <b>media</b> (el promedio) es la suma de los datos dividida por cuántos son. La <b>mediana</b> es el dato del medio cuando los ordenas. Si hay una cantidad par de datos, no hay uno solo en el medio: la mediana es el promedio de los dos centrales.</p>
${codigo(py`
datos ordenados:  1  3  3  4  7  10
                        ^  ^
mediana = (3 + 4) / 2 = 3.5
`)}
<h3>Herramientas para listas</h3>
${codigo(py`
datos = [7, 1, 3]
print(len(datos))      # 3   cantidad de elementos
print(sum(datos))      # 11  suma
print(sorted(datos))   # [1, 3, 7]  copia ordenada
print(datos[0])        # 7   el primero (se cuenta desde 0)
print(datos[-1])       # 3   el último
`)}
<p>Para encontrar el centro de una lista de largo <code>n</code> sirve la división entera: <code>n // 2</code>.</p>`,
    enunciado: `
<p><code>datos</code> es una lista de números enteros. Imprime su media y su mediana, separadas por un espacio.</p>
<p>Basta con 2 decimales: puedes imprimir los números completos o redondearlos.</p>`,
    tolerancia: 0.01,
    ejemplo: { datos: [7, 1, 3, 10, 4, 3] },
    bordes: [{ datos: [4, 1, 3, 2, 5] }, { datos: [10, 2, 8, 4] }, { datos: [7, 7, 7, 7, 7, 7] }],
    plantilla: py`# Ya existe la lista datos.

`,
    pistas: [
      "media = sum(datos) / len(datos)",
      "Con o = sorted(datos) y n = len(o): si n es impar, la mediana es o[n // 2].",
      "Si n es par, la mediana es (o[n // 2 - 1] + o[n // 2]) / 2.",
    ],
    referencia: py`media = sum(datos) / len(datos)
o = sorted(datos)
n = len(o)
if n % 2 == 1:
    mediana = o[n // 2]
else:
    mediana = (o[n // 2 - 1] + o[n // 2]) / 2
print(media, mediana)`,
    dato: "La mediana se usa mucho para hablar de sueldos: unos pocos sueldos gigantes suben mucho la media, pero a la mediana casi no la mueven.",
    generar() {
      const datos = azar.lista(azar.int(5, 21), 0, 100);
      return { vars: { datos }, texto: datos.join(" ") };
    },
    resolver: ({ datos }) => {
      const o = [...datos].sort((x, y) => x - y);
      const n = o.length;
      const media = o.reduce((a, b) => a + b, 0) / n;
      const mediana = n % 2 ? String(o[(n - 1) / 2]) : pyFloat((o[n / 2 - 1] + o[n / 2]) / 2);
      return `${pyFloat(media)} ${mediana}`;
    },
  },

  {
    id: "PRI",
    modulo: "python",
    titulo: "¿Es primo?",
    xp: 10,
    leccion: `
<p>Un número es <b>primo</b> si es mayor que 1 y sus únicos divisores son 1 y él mismo: 2, 3, 5, 7, 11, 13…</p>
<h3>Funciones</h3>
<p>Con <code>def</code> creas tu propia función. Recibe valores (parámetros) y con <code>return</code> devuelve un resultado. Apenas llega a un <code>return</code>, la función termina:</p>
${codigo(py`
def es_par(n):
    if n % 2 == 0:
        return True
    return False

print(es_par(10))   # True
print(es_par(7))    # False
`)}
<p><code>True</code> y <code>False</code> son los valores de verdad de Python. Se pueden usar directo en un <code>if</code>: <code>if es_par(x):</code>.</p>
<h3>Un truco para ir más rápido</h3>
<p>Para saber si <code>n</code> es primo no hace falta probar todos los divisores hasta <code>n</code>. Si <code>n = d · e</code>, uno de los dos factores es como máximo √n. Basta revisar hasta la raíz:</p>
${codigo(py`
for d in range(2, int(n ** 0.5) + 1):
    ...
`)}
<p><code>int()</code> convierte a entero cortando los decimales: <code>int(4.9)</code> da 4.</p>`,
    enunciado: `<p><code>numeros</code> es una lista de enteros positivos. Imprime los que son primos, en el mismo orden en que aparecen y separados por espacios.</p>`,
    ejemplo: { numeros: [2, 15, 17, 1, 91, 97, 100] },
    bordes: [{ numeros: [1, 2, 3, 4, 9, 25, 49, 97, 121, 169, 289, 361, 529, 841, 961] }],
    plantilla: py`# Ya existe la lista numeros.

def es_primo(n):
    # completa aquí
    return True


primos = []
for x in numeros:
    if es_primo(x):
        primos.append(x)
print(*primos)
`,
    pistas: [
      "Si n < 2, devuelve False de inmediato.",
      "Recorre d de 2 hasta la raíz de n. Si alguno divide a n, devuelve False.",
      "Si el ciclo termina sin encontrar divisores, devuelve True (fuera del for).",
    ],
    referencia: py`def es_primo(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

primos = []
for x in numeros:
    if es_primo(x):
        primos.append(x)
print(*primos)`,
    dato: "El 1 no se considera primo. Si lo fuera, la descomposición de un número en primos dejaría de ser única: 6 = 2 · 3 = 1 · 2 · 3 = 1 · 1 · 2 · 3…",
    generar() {
      const numeros = azar.lista(azar.int(10, 25), 1, 10000);
      for (let k = 0; k < 3; k++) {
        let p;
        do p = azar.int(2, 10000); while (!esPrimo(p));
        numeros[azar.int(0, numeros.length - 1)] = p;
      }
      return { vars: { numeros }, texto: numeros.join(" ") };
    },
    resolver: ({ numeros }) => numeros.filter(esPrimo).join(" "),
  },

  // ============================================ CAPÍTULO 2: NÚMEROS Y PATRONES
  {
    id: "MCD",
    modulo: "numeros",
    titulo: "El algoritmo de Euclides",
    xp: 15,
    leccion: `
<p>El <b>máximo común divisor</b> (MCD) de dos números es el mayor número que divide a ambos. Probar todos los candidatos es lento. Euclides encontró un atajo hace más de 2.300 años:</p>
<p class="formula">MCD(a, b) = MCD(b, a % b), y MCD(a, 0) = a</p>
<p>Por ejemplo, para 252 y 105:</p>
${codigo(py`
MCD(252, 105)
= MCD(105, 42)     porque 252 % 105 = 42
= MCD(42, 21)      porque 105 % 42 = 21
= MCD(21, 0)       porque 42 % 21 = 0
= 21
`)}
<h3>El ciclo while</h3>
<p><code>while</code> repite un bloque mientras una condición se cumpla. Es ideal cuando no sabes de antemano cuántas vueltas vas a dar:</p>
${codigo(py`
x = 1
while x < 100:
    x = x * 2
print(x)   # 128
`)}
<h3>Asignar dos variables a la vez</h3>
<p>Python calcula primero todo lo de la derecha y después asigna:</p>
${codigo(py`
x, y = 252, 105
x, y = y, x % y
print(x, y)   # 105 42
`)}
<p>Y una vez que tienes el MCD, el <b>mínimo común múltiplo</b> sale fácil: MCM(a, b) = a · b / MCD(a, b).</p>`,
    enunciado: `<p>Imprime el MCD y el MCM de <code>a</code> y <code>b</code>, separados por un espacio.</p>`,
    ejemplo: { a: 252, b: 105 },
    bordes: [{ a: 17, b: 31 }, { a: 12, b: 36 }, { a: 840, b: 840 }],
    plantilla: py`# Ya existen a y b.
x, y = a, b

`,
    pistas: [
      "while y != 0: x, y = y, x % y",
      "Cuando termina el ciclo, x es el MCD.",
      "Para el MCM usa división entera, así queda como número entero: a * b // mcd",
    ],
    referencia: py`x, y = a, b
while y != 0:
    x, y = y, x % y
mcd = x
mcm = a * b // mcd
print(mcd, mcm)`,
    dato: "Euclides describió este algoritmo en sus Elementos, hacia el año 300 a. C. Se sigue usando hoy, por ejemplo en criptografía: es uno de los algoritmos más antiguos que todavía están en uso.",
    generar() {
      const g = azar.int(1, 500);
      const a = g * azar.int(1, 3000), b = g * azar.int(1, 3000);
      return { vars: { a, b }, texto: `${a} ${b}` };
    },
    resolver: ({ a, b }) => {
      let x = BigInt(a), y = BigInt(b);
      while (y !== 0n) [x, y] = [y, x % y];
      return `${x} ${(BigInt(a) * BigInt(b)) / x}`;
    },
  },

  {
    id: "CRI",
    modulo: "numeros",
    titulo: "La criba de Eratóstenes",
    xp: 15,
    leccion: `
<p>Para encontrar todos los primos hasta <i>n</i>, en vez de revisar uno por uno, Eratóstenes propuso <b>tachar</b>:</p>
<ol>
<li>Escribe todos los números del 2 al <i>n</i>.</li>
<li>El primero sin tachar (el 2) es primo. Tacha todos sus múltiplos: 4, 6, 8…</li>
<li>El siguiente sin tachar (el 3) es primo. Tacha sus múltiplos: 9, 15, 21…</li>
<li>Sigue así. Los que nunca se tachan son los primos.</li>
</ol>
<p>Basta tachar los múltiplos de los números hasta √<i>n</i>, y se puede empezar desde <i>i</i>², porque los múltiplos más chicos ya los tachó un primo anterior.</p>
<h3>Una lista de verdadero o falso</h3>
<p>En Python, la "hoja" puede ser una lista donde <code>es_primo[k]</code> dice si <code>k</code> sigue sin tachar:</p>
${codigo(py`
es_primo = [True] * 11      # 11 valores True: posiciones 0 a 10
es_primo[0] = False
es_primo[1] = False
`)}
<h3>range con salto</h3>
<p><code>range</code> acepta un tercer número, el salto. Es justo lo que necesitas para recorrer múltiplos:</p>
${codigo(py`
for j in range(9, 31, 3):
    print(j)    # 9, 12, 15, 18, 21, 24, 27, 30
`)}`,
    enunciado: `<p>Imprime todos los números primos menores o iguales que <code>n</code>, separados por espacios.</p>`,
    ejemplo: { n: 30 },
    bordes: [{ n: 31 }, { n: 97 }, { n: 961 }],
    plantilla: py`# Ya existe n.
es_primo = [True] * (n + 1)
es_primo[0] = False
es_primo[1] = False

`,
    pistas: [
      "Recorre i desde 2 mientras i * i <= n (puede ser con while o con range(2, int(n ** 0.5) + 1)).",
      "Si es_primo[i] sigue siendo True, tacha sus múltiplos: for j in range(i * i, n + 1, i): es_primo[j] = False",
      "Al final, junta en una lista los k donde es_primo[k] es True e imprímela con print(*lista).",
    ],
    referencia: py`es_primo = [True] * (n + 1)
es_primo[0] = False
es_primo[1] = False
for i in range(2, int(n ** 0.5) + 1):
    if es_primo[i]:
        for j in range(i * i, n + 1, i):
            es_primo[j] = False

primos = []
for k in range(n + 1):
    if es_primo[k]:
        primos.append(k)
print(*primos)`,
    dato: "Eratóstenes, el de la criba, también midió la circunferencia de la Tierra hace unos 2.200 años comparando las sombras del sol en dos ciudades de Egipto, con un error sorprendentemente chico.",
    generar() {
      const n = azar.int(30, 3000);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => {
      const p = [];
      for (let k = 2; k <= n; k++) if (esPrimo(k)) p.push(k);
      return p.join(" ");
    },
  },

  {
    id: "COL",
    modulo: "numeros",
    titulo: "La conjetura de Collatz",
    xp: 15,
    leccion: `
<p>Elige un número entero positivo y aplica esta regla una y otra vez:</p>
<ul>
<li>si es par, divídelo por 2;</li>
<li>si es impar, multiplícalo por 3 y súmale 1.</li>
</ul>
${codigo(py`
6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1
`)}
<p>La <b>conjetura de Collatz</b> dice que, partas del número que partas, siempre terminas llegando a 1. Parece fácil, pero es uno de los problemas sin resolver más famosos de las matemáticas.</p>
<h3>while con una condición de término</h3>
${codigo(py`
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
`)}
<p>Usa <code>//</code> y no <code>/</code>: la división normal siempre da un decimal (8 / 2 da 4.0), y conviene que <code>n</code> siga siendo entero.</p>
<h3>Llevar la cuenta del máximo</h3>
<p><code>max()</code> te da el mayor de varios valores: <code>max(7, 12)</code> es 12. Para recordar el mayor valor visto, actualízalo en cada vuelta: <code>maximo = max(maximo, n)</code>.</p>`,
    enunciado: `
<p>Partiendo de <code>n</code>, aplica la regla de Collatz hasta llegar a 1. Imprime cuántos pasos diste y el mayor valor que apareció en el camino (contando el inicial).</p>
<p>Para el 6, el camino de arriba tiene 8 pasos y el mayor valor es 16.</p>`,
    ejemplo: { n: 6 },
    bordes: [{ n: 1 }, { n: 1024 }, { n: 27 }],
    plantilla: py`# Ya existe n.
pasos = 0
maximo = n

`,
    pistas: [
      "while n != 1: y dentro aplica la regla con un if.",
      "En cada vuelta suma 1 a pasos y actualiza maximo = max(maximo, n).",
    ],
    referencia: py`pasos = 0
maximo = n
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    pasos += 1
    maximo = max(maximo, n)
print(pasos, maximo)`,
    dato: "Se ha comprobado con computadores para todos los números hasta más de 10²⁰ y siempre llegan a 1, pero nadie ha logrado demostrarlo. El matemático Paul Erdős dijo que las matemáticas todavía no estaban listas para un problema así.",
    generar() {
      const n = azar.int(1, 100000);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => {
      let x = n, pasos = 0, maximo = n;
      while (x !== 1) {
        x = x % 2 === 0 ? x / 2 : 3 * x + 1;
        pasos++;
        maximo = Math.max(maximo, x);
      }
      return `${pasos} ${maximo}`;
    },
  },

  {
    id: "BAS",
    modulo: "numeros",
    titulo: "Cambio de base",
    xp: 15,
    leccion: `
<p>Escribimos los números en <b>base 10</b>: en 347, el 3 vale 3 · 100, el 4 vale 4 · 10 y el 7 vale 7 · 1. En <b>base 2</b> (binario) las posiciones valen 1, 2, 4, 8, 16…, y solo se usan las cifras 0 y 1:</p>
${codigo(py`
1101 en base 2  =  1·8 + 1·4 + 0·2 + 1·1  =  13
`)}
<h3>El algoritmo</h3>
<p>Para pasar <i>n</i> a base <i>b</i>, divide por <i>b</i> una y otra vez y anota los restos. Leídos de abajo hacia arriba, son las cifras:</p>
${codigo(py`
13 // 2 = 6   resto 1
 6 // 2 = 3   resto 0
 3 // 2 = 1   resto 1
 1 // 2 = 0   resto 1      →  1101
`)}
<h3>Construir un texto</h3>
<p><code>str()</code> convierte un número a texto, y <code>+</code> pega textos. Como las cifras salen de la última a la primera, cada cifra nueva va <b>adelante</b>:</p>
${codigo(py`
cifras = ""
cifras = str(1) + cifras    # "1"
cifras = str(0) + cifras    # "01"
`)}`,
    enunciado: `<p>Imprime <code>n</code> escrito en base <code>b</code>, donde <code>b</code> está entre 2 y 9 y <code>n</code> es mayor que 0. No uses <code>bin()</code> ni otras funciones que lo hagan por ti.</p>`,
    ejemplo: { n: 13, b: 2 },
    bordes: [{ n: 1, b: 2 }, { n: 5, b: 7 }, { n: 64, b: 2 }, { n: 80, b: 9 }],
    plantilla: py`# Ya existen n y b.
cifras = ""

`,
    pistas: [
      "n % b es la última cifra en base b, y n // b es lo que queda por convertir.",
      "while n > 0: cifras = str(n % b) + cifras y luego n = n // b",
    ],
    referencia: py`cifras = ""
while n > 0:
    cifras = str(n % b) + cifras
    n = n // b
print(cifras)`,
    dato: "Los computadores guardan todo en base 2 porque es fácil construir circuitos con dos estados: pasa corriente o no pasa.",
    generar() {
      const n = azar.int(1, 1000000), b = azar.int(2, 9);
      return { vars: { n, b }, texto: `${n} ${b}` };
    },
    resolver: ({ n, b }) => n.toString(b),
  },

  {
    id: "FAC",
    modulo: "numeros",
    titulo: "Factorización en primos",
    xp: 15,
    leccion: `
<p>El <b>teorema fundamental de la aritmética</b> dice que todo entero mayor que 1 se escribe como producto de primos, y de una sola forma (sin contar el orden):</p>
<p class="formula">360 = 2 · 2 · 2 · 3 · 3 · 5</p>
<h3>División de prueba</h3>
<p>Parte con <i>d</i> = 2. Mientras <i>d</i> divida a <i>n</i>, anota <i>d</i> y divide. Cuando ya no divida, prueba con <i>d</i> + 1:</p>
${codigo(py`
n = 360    d = 2 divide → anoto 2, n = 180
n = 180    d = 2 divide → anoto 2, n = 90
n = 90     d = 2 divide → anoto 2, n = 45
n = 45     d = 2 no divide → d = 3
n = 45     d = 3 divide → anoto 3, n = 15
...
`)}
<p>Nunca vas a anotar un número compuesto como el 4: para cuando <i>d</i> llega a 4, ya sacaste todos los 2.</p>
<p>Y como en el problema de los primos, puedes parar cuando <i>d</i> · <i>d</i> &gt; <i>n</i>. Si en ese momento <i>n</i> todavía es mayor que 1, lo que queda es un primo.</p>
<h3>Un while dentro de otro</h3>
${codigo(py`
while d * d <= n:
    while n % d == 0:
        ...
    d += 1
`)}`,
    enunciado: `<p>Imprime los factores primos de <code>n</code> de menor a mayor, separados por espacios y repetidos tantas veces como aparezcan.</p>`,
    ejemplo: { n: 360 },
    bordes: [{ n: 2 }, { n: 9973 }, { n: 1048576 }, { n: 100140049 }],
    plantilla: py`# Ya existe n.
factores = []
d = 2

`,
    pistas: [
      "Dentro de while d * d <= n:, usa otro while n % d == 0: para sacar todas las veces que aparece d.",
      "Cada vez que d divide: factores.append(d) y n = n // d. Después del while interno, d += 1.",
      "Al terminar, si n > 1, agrega n: es el último factor primo.",
    ],
    referencia: py`factores = []
d = 2
while d * d <= n:
    while n % d == 0:
        factores.append(d)
        n = n // d
    d += 1
if n > 1:
    factores.append(n)
print(*factores)`,
    dato: "Multiplicar dos primos grandes es fácil, pero factorizar el resultado es tan difícil que buena parte de la seguridad de internet (el cifrado RSA) depende de eso.",
    generar() {
      // n se mantiene bajo 10^12 para que JavaScript lo guarde exacto.
      let n;
      do {
        n = 1;
        const k = azar.int(2, 6);
        for (let i = 0; i < k; i++) n *= azar.pick(PRIMOS_CHICOS);
        if (Math.random() < 0.5) {
          let p;
          do p = azar.int(1000, 50000); while (!esPrimo(p));
          n *= p;
        }
      } while (n < 2 || n > 1e12);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => {
      const f = [];
      let x = n;
      for (let d = 2; d * d <= x; d++) while (x % d === 0) { f.push(d); x /= d; }
      if (x > 1) f.push(x);
      return f.join(" ");
    },
  },

  {
    id: "PAS",
    modulo: "numeros",
    titulo: "El triángulo de Pascal",
    xp: 15,
    leccion: `
<p>En el triángulo de Pascal, cada fila empieza y termina en 1, y cada número del medio es la suma de los dos que tiene arriba:</p>
${codigo(py`
fila 0:          1
fila 1:         1 1
fila 2:        1 2 1
fila 3:       1 3 3 1
fila 4:      1 4 6 4 1
fila 5:    1 5 10 10 5 1
`)}
<p>Sus números aparecen en todas partes. Son los coeficientes de (a + b)ⁿ: por ejemplo, (a + b)³ = a³ + 3a²b + 3ab² + b³. Y el número en la posición <i>k</i> de la fila <i>n</i> cuenta de cuántas formas puedes elegir <i>k</i> cosas entre <i>n</i>.</p>
<h3>Construir una fila a partir de la anterior</h3>
${codigo(py`
fila = [1, 3, 3, 1]
nueva = [1]
for i in range(len(fila) - 1):
    nueva.append(fila[i] + fila[i + 1])
nueva.append(1)
print(nueva)    # [1, 4, 6, 4, 1]
`)}
<p>Luego basta con reemplazar <code>fila = nueva</code> y repetir.</p>`,
    enunciado: `<p>Imprime la fila <code>n</code> del triángulo de Pascal (la fila 0 es solo un 1), con los números separados por espacios.</p>`,
    ejemplo: { n: 5 },
    bordes: [{ n: 0 }, { n: 1 }],
    plantilla: py`# Ya existe n.
fila = [1]

`,
    pistas: [
      "Repite n veces el paso de construir la fila siguiente: for _ in range(n):",
      "Dentro del ciclo construye nueva como en la teoría y al final haz fila = nueva.",
    ],
    referencia: py`fila = [1]
for _ in range(n):
    nueva = [1]
    for i in range(len(fila) - 1):
        nueva.append(fila[i] + fila[i + 1])
    nueva.append(1)
    fila = nueva
print(*fila)`,
    dato: "Si pintas de negro los números impares del triángulo de Pascal y de blanco los pares, aparece el triángulo de Sierpinski, un fractal.",
    generar() {
      const n = azar.int(0, 60);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => {
      let fila = [1n];
      for (let k = 0; k < n; k++) {
        const nueva = [1n];
        for (let i = 0; i < fila.length - 1; i++) nueva.push(fila[i] + fila[i + 1]);
        nueva.push(1n);
        fila = nueva;
      }
      return fila.join(" ");
    },
  },

  {
    id: "POT",
    modulo: "numeros",
    titulo: "Potencias gigantes",
    xp: 15,
    leccion: `
<h3>Aritmética modular</h3>
<p>Trabajar "módulo <i>m</i>" es quedarse solo con el resto de dividir por <i>m</i>, como en un reloj: 10 + 5 horas son las 3, porque (10 + 5) % 12 = 3. Lo útil es que puedes tomar el resto en cualquier momento de una cuenta y el resultado final no cambia:</p>
<p class="formula">(x · y) % m = ((x % m) · (y % m)) % m</p>
<h3>El problema</h3>
<p>Si <i>b</i> es enorme, como 10¹⁵, calcular <code>a ** b</code> es imposible: el resultado tendría billones de cifras. Y multiplicar <i>a</i> por sí mismo 10¹⁵ veces tomaría años.</p>
<h3>Elevar al cuadrado</h3>
<p>La idea es usar cuadrados: a⁸ = ((a²)²)², que son 3 multiplicaciones en vez de 7. En general:</p>
<ul>
<li>si <i>b</i> es par, a<sup>b</sup> = (a²)<sup>b/2</sup></li>
<li>si <i>b</i> es impar, a<sup>b</sup> = a · a<sup>b−1</sup></li>
</ul>
<p>Cada paso al menos parte <i>b</i> a la mitad, así que para <i>b</i> = 10¹⁵ bastan unos 50 pasos. En código:</p>
${codigo(py`
resultado = 1
base = a % m
while b > 0:
    if b % 2 == 1:
        resultado = resultado * base % m
    base = base * base % m
    b = b // 2
`)}
<p>Python ya trae esto incorporado: <code>pow(a, b, m)</code>. Úsalo para comprobar, pero escríbelo tú primero: es uno de los algoritmos más útiles que existen.</p>`,
    enunciado: `<p>Imprime el resto de dividir a<sup>b</sup> por <code>m</code>, es decir, <code>a ** b % m</code>. Ojo: <code>b</code> puede tener hasta 16 cifras.</p>`,
    ejemplo: { a: 3, b: 200, m: 13 },
    bordes: [{ a: 999999000, b: 123456789012345, m: 999999 }, { a: 3, b: 1000000000001, m: 2 }, { a: 7, b: 1, m: 5 }],
    plantilla: py`# Ya existen a, b y m.
resultado = 1
base = a % m

`,
    pistas: [
      "Escribe el ciclo while b > 0: de la teoría.",
      "Si b es impar, multiplica resultado por base. Siempre eleva base al cuadrado y divide b por 2 (con //).",
      "Toma % m después de cada multiplicación para que los números no crezcan.",
    ],
    referencia: py`resultado = 1
base = a % m
while b > 0:
    if b % 2 == 1:
        resultado = resultado * base % m
    base = base * base % m
    b = b // 2
print(resultado)`,
    dato: "Con este algoritmo, una potencia con un exponente de 16 cifras se calcula en unos 50 pasos en vez de diez mil billones. Es la operación central del cifrado RSA.",
    generar() {
      const a = azar.int(2, 1000000000);
      const b = 1e12 + Math.floor(Math.random() * (9e15 - 1e12));
      const m = azar.int(2, 1000000000);
      return { vars: { a, b, m }, texto: `${a} ${b} ${m}` };
    },
    resolver: ({ a, b, m }) => {
      let r = 1n, base = BigInt(a) % BigInt(m), e = BigInt(b);
      const M = BigInt(m);
      while (e > 0n) {
        if (e % 2n === 1n) r = (r * base) % M;
        base = (base * base) % M;
        e /= 2n;
      }
      return String(r);
    },
  },

  // ============================================ CAPÍTULO 3: ALGORITMOS CLÁSICOS
  {
    id: "ORD",
    modulo: "algoritmos",
    titulo: "Ordenar sin sort()",
    xp: 20,
    leccion: `
<p>Ordenar es una de las tareas más comunes de un computador. El método más sencillo es el <b>ordenamiento de burbuja</b>: recorres la lista comparando cada elemento con el siguiente y, si están en mal orden, los intercambias. Después de una pasada, el mayor queda al final. Repites hasta que una pasada no cambie nada.</p>
${codigo(py`
[5, 1, 4, 2, 8]
 5>1 intercambio → [1, 5, 4, 2, 8]
 5>4 intercambio → [1, 4, 5, 2, 8]
 5>2 intercambio → [1, 4, 2, 5, 8]
 5<8 nada
segunda pasada:
 4>2 intercambio → [1, 2, 4, 5, 8]
tercera pasada: ningún cambio, terminé.   4 intercambios
`)}
<h3>Intercambiar dos elementos</h3>
${codigo(py`
lista[i], lista[i + 1] = lista[i + 1], lista[i]
`)}
<h3>Repetir hasta que no haya cambios</h3>
<p>Una forma es usar una variable que recuerde si hubo algún cambio en la pasada:</p>
${codigo(py`
hubo_cambio = True
while hubo_cambio:
    hubo_cambio = False
    for i in range(len(lista) - 1):
        ...
`)}`,
    enunciado: `
<p>Ordena <code>lista</code> de menor a mayor con el ordenamiento de burbuja, sin usar <code>sort()</code> ni <code>sorted()</code>. Imprime en una línea cuántos intercambios hiciste y en la siguiente la lista ordenada, con los números separados por espacios.</p>`,
    ejemplo: { lista: [5, 1, 4, 2, 8] },
    bordes: [{ lista: [1, 2, 3, 4, 5, 6] }, { lista: [9, 8, 7, 6, 5, 4, 3, 2, 1] }, { lista: [3, 1, 3, 1, 2] }],
    plantilla: py`# Ya existe lista.
intercambios = 0

`,
    pistas: [
      "Compara lista[i] con lista[i + 1] para i en range(len(lista) - 1).",
      "Si lista[i] > lista[i + 1], intercámbialos, suma 1 a intercambios y marca hubo_cambio = True.",
      "Al final: print(intercambios) y print(*lista).",
    ],
    referencia: py`intercambios = 0
hubo_cambio = True
while hubo_cambio:
    hubo_cambio = False
    for i in range(len(lista) - 1):
        if lista[i] > lista[i + 1]:
            lista[i], lista[i + 1] = lista[i + 1], lista[i]
            intercambios += 1
            hubo_cambio = True
print(intercambios)
print(*lista)`,
    dato: "El ordenamiento de burbuja es de los más lentos: con un millón de números puede necesitar cerca de medio billón de intercambios. Python usa uno mucho más rápido, llamado Timsort, que Tim Peters inventó en 2002.",
    generar() {
      const lista = azar.lista(azar.int(8, 60), 0, 999);
      return { vars: { lista }, texto: lista.join(" ") };
    },
    resolver: ({ lista }) => {
      let inv = 0;
      for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (lista[i] > lista[j]) inv++;
      return `${inv}\n${[...lista].sort((x, y) => x - y).join(" ")}`;
    },
  },

  {
    id: "BIS",
    modulo: "algoritmos",
    titulo: "Raíces por bisección",
    xp: 20,
    leccion: `
<p>¿Cómo calcula un computador √2? Una forma es el <b>método de bisección</b>. Buscamos el <i>x</i> que cumple <i>x</i>² = 2, y sabemos que está entre 1 (porque 1² = 1 &lt; 2) y 2 (porque 2² = 4 &gt; 2).</p>
<ol>
<li>Mira el punto medio del intervalo: 1.5. Como 1.5² = 2.25 &gt; 2, la raíz está en la mitad izquierda, entre 1 y 1.5.</li>
<li>Punto medio: 1.25. Como 1.25² = 1.5625 &lt; 2, ahora está entre 1.25 y 1.5.</li>
<li>Repite. Cada vuelta parte el intervalo a la mitad.</li>
</ol>
${codigo(py`
bajo, alto = 1, 2
while alto - bajo > 0.000001:
    medio = (bajo + alto) / 2
    if medio * medio < 2:
        bajo = medio
    else:
        alto = medio
print(bajo)    # 1.4142131805419922
`)}
<p>Esto funciona porque <i>x</i>² − 2 cambia de signo entre <code>bajo</code> y <code>alto</code>: es el <b>teorema del valor intermedio</b> en acción. La misma idea sirve para resolver casi cualquier ecuación.</p>`,
    enunciado: `
<p>Calcula la raíz cuadrada de <code>k</code> con el método de bisección, sin usar <code>** 0.5</code> ni <code>math.sqrt</code>. Imprime el resultado con un error menor que 0.0001 (al menos 4 decimales correctos).</p>
<p>Ojo: <code>k</code> puede ser mayor o menor que 1, así que piensa bien en qué intervalo empezar.</p>`,
    tolerancia: 0.0001,
    ejemplo: { k: 2 },
    bordes: [{ k: 0.25 }, { k: 0.002 }, { k: 1 }, { k: 1000000 }],
    plantilla: py`# Ya existe k.

`,
    pistas: [
      "Si k ≥ 1, la raíz está entre 0 y k. Si k < 1, está entre 0 y 1. Puedes empezar con bajo, alto = 0, max(1, k).",
      "Repite mientras alto - bajo > 0.000001, comparando medio * medio con k.",
    ],
    referencia: py`bajo, alto = 0, max(1, k)
while alto - bajo > 0.000001:
    medio = (bajo + alto) / 2
    if medio * medio < k:
        bajo = medio
    else:
        alto = medio
print((bajo + alto) / 2)`,
    dato: "Cada vuelta de la bisección reduce el error a la mitad, así que 40 vueltas lo reducen unas un billón de veces (2⁴⁰ ≈ 1,1 · 10¹²).",
    generar() {
      const k = Math.random() < 0.2 ? Math.round(Math.random() * 1000) / 1000 + 0.001 : azar.int(2, 1000000);
      return { vars: { k }, texto: String(k) };
    },
    resolver: ({ k }) => pyFloat(Math.sqrt(k)),
  },

  {
    id: "TRA",
    modulo: "algoritmos",
    titulo: "Área bajo la curva",
    xp: 20,
    leccion: `
<p>La <b>integral</b> de una función entre <i>a</i> y <i>b</i> es el área bajo su curva (contando negativa el área que queda bajo el eje <i>x</i>). Cuando no hay una fórmula a mano, se puede aproximar con <b>trapecios</b>:</p>
<ol>
<li>Divide [<i>a</i>, <i>b</i>] en <i>n</i> pedazos de ancho <i>h</i> = (<i>b</i> − <i>a</i>) / <i>n</i>. Los puntos de corte son <i>x</i>ᵢ = <i>a</i> + <i>i</i>·<i>h</i>, con <i>i</i> de 0 a <i>n</i>.</li>
<li>Sobre cada pedazo, cambia la curva por una recta: queda un trapecio de área <i>h</i> · (f(<i>x</i>ᵢ) + f(<i>x</i>ᵢ₊₁)) / 2.</li>
<li>Suma todos los trapecios.</li>
</ol>
<p>Si juntas las sumas, cada punto interior aparece dos veces y los extremos una:</p>
<p class="formula">área ≈ h · ( f(x₀)/2 + f(x₁) + f(x₂) + … + f(xₙ₋₁) + f(xₙ)/2 )</p>
<h3>Polinomios como listas</h3>
<p>Un polinomio se puede guardar como la lista de sus coeficientes, empezando por el término constante. Por ejemplo, <code>[1, 0, 3]</code> es 1 + 0·x + 3x². Para evaluarlo, escribe una función:</p>
${codigo(py`
def f(x):
    total = 0
    for i in range(len(coef)):
        total += coef[i] * x ** i
    return total
`)}`,
    enunciado: `
<p><code>coef</code> son los coeficientes de un polinomio, empezando por el término constante. Aproxima su integral entre <code>a</code> y <code>b</code> con <code>n</code> trapecios e imprime el resultado.</p>
<p>Basta con 2 decimales: puedes imprimir el número completo o redondearlo.</p>`,
    tolerancia: 0.01,
    ejemplo: { coef: [0, 0, 1], a: 0, b: 1, n: 4 },
    bordes: [{ coef: [1], a: 0, b: 5, n: 1 }, { coef: [0, 1], a: -2, b: 2, n: 3 }, { coef: [0, 0, 0, 1], a: -1, b: 2, n: 7 }],
    plantilla: py`# Ya existen coef, a, b y n.

def f(x):
    total = 0
    for i in range(len(coef)):
        total += coef[i] * x ** i
    return total

h = (b - a) / n

`,
    pistas: [
      "Empieza con suma = (f(a) + f(b)) / 2.",
      "Suma los puntos interiores: for i in range(1, n): suma += f(a + i * h)",
      "El área es h * suma.",
    ],
    referencia: py`def f(x):
    total = 0
    for i in range(len(coef)):
        total += coef[i] * x ** i
    return total

h = (b - a) / n
suma = (f(a) + f(b)) / 2
for i in range(1, n):
    suma += f(a + i * h)
print(h * suma)`,
    dato: "En el ejemplo, el área exacta bajo x² entre 0 y 1 es 1/3. Prueba tu programa con n = 1000 y mira cuánto se acerca.",
    generar() {
      const coef = azar.lista(azar.int(2, 4), -5, 5);
      const a = azar.int(-3, 1), b = a + azar.int(1, 4), n = azar.int(4, 300);
      return { vars: { coef, a, b, n }, texto: `${coef.join(" ")}\n${a} ${b} ${n}` };
    },
    resolver: ({ coef, a, b, n }) => {
      const f = (x) => coef.reduce((t, c, i) => t + c * x ** i, 0);
      const h = (b - a) / n;
      let s = (f(a) + f(b)) / 2;
      for (let i = 1; i < n; i++) s += f(a + i * h);
      return pyFloat(h * s);
    },
  },

  {
    id: "MAT",
    modulo: "algoritmos",
    titulo: "Multiplicar matrices",
    xp: 20,
    leccion: `
<p>Una <b>matriz</b> es una tabla de números. Para multiplicar <i>A</i> (de <i>m</i> filas y <i>n</i> columnas) por <i>B</i> (de <i>n</i> filas y <i>p</i> columnas), cada casilla del resultado se calcula con una fila de <i>A</i> y una columna de <i>B</i>: multiplicas sus elementos uno a uno y sumas.</p>
<p class="formula">C[i][j] = A[i][0]·B[0][j] + A[i][1]·B[1][j] + … + A[i][n−1]·B[n−1][j]</p>
${codigo(py`
| 1 2 |   | 5 6 |   | 1·5 + 2·7   1·6 + 2·8 |   | 19 22 |
| 3 4 | · | 7 8 | = | 3·5 + 4·7   3·6 + 4·8 | = | 43 50 |
`)}
<p>El resultado tiene <i>m</i> filas y <i>p</i> columnas. Por eso el número de columnas de <i>A</i> tiene que ser igual al de filas de <i>B</i>.</p>
<h3>Matrices en Python</h3>
<p>Una matriz es una lista de filas, y cada fila es una lista. <code>A[i][j]</code> es la fila <code>i</code>, columna <code>j</code>:</p>
${codigo(py`
A = [[1, 2], [3, 4]]
print(A[1][0])            # 3
print(len(A), len(A[0]))  # 2 2   (filas, columnas)

C = [[0] * 3 for _ in range(2)]
print(C)                  # [[0, 0, 0], [0, 0, 0]]
`)}
<p>Para recorrer todas las casillas y además sumar en cada una, necesitas tres <code>for</code>, uno dentro del otro.</p>`,
    enunciado: `<p>Imprime el producto <code>A · B</code>, con una fila por línea y los números separados por espacios.</p>`,
    ejemplo: { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] },
    bordes: [{ A: [[5]], B: [[-3]] }, { A: [[1, 2, 3, 4, 5]], B: [[1], [2], [3], [4], [5]] }, { A: [[1], [2], [3]], B: [[4, 5, 6]] }],
    plantilla: py`# Ya existen las matrices A y B.
m = len(A)
n = len(B)
p = len(B[0])
C = [[0] * p for _ in range(m)]

`,
    pistas: [
      "for i in range(m): for j in range(p): for k in range(n):",
      "En el ciclo más interno: C[i][j] += A[i][k] * B[k][j]",
      "Para imprimir: for fila in C: print(*fila)",
    ],
    referencia: py`m = len(A)
n = len(B)
p = len(B[0])
C = [[0] * p for _ in range(m)]
for i in range(m):
    for j in range(p):
        for k in range(n):
            C[i][j] += A[i][k] * B[k][j]
for fila in C:
    print(*fila)`,
    dato: "Si elevas la matriz [[1, 1], [1, 0]] a la n, aparecen los números de Fibonacci. Combinado con las potencias rápidas del capítulo anterior, eso permite calcular el Fibonacci número un billón en unos 40 pasos.",
    generar() {
      const m = azar.int(1, 5), n = azar.int(1, 5), p = azar.int(1, 5);
      const A = Array.from({ length: m }, () => azar.lista(n, -9, 9));
      const B = Array.from({ length: n }, () => azar.lista(p, -9, 9));
      const texto = [A.map((f) => f.join(" ")).join("\n"), B.map((f) => f.join(" ")).join("\n")].join("\n\n");
      return { vars: { A, B }, texto };
    },
    resolver: ({ A, B }) =>
      A.map((fila) => B[0].map((_, j) => fila.reduce((t, x, k) => t + x * B[k][j], 0)).join(" ")).join("\n"),
  },

  {
    id: "HAN",
    modulo: "algoritmos",
    titulo: "Las torres de Hanói",
    xp: 25,
    leccion: `
<p>Hay tres palos y <i>n</i> discos de distintos tamaños apilados en el palo 1, del más grande abajo al más chico arriba. Hay que pasarlos todos al palo 3, moviendo un disco a la vez y sin poner nunca un disco sobre otro más chico.</p>
<h3>Pensar en forma recursiva</h3>
<p>El truco es no pensar en todos los movimientos, sino en uno solo: el disco más grande. Para moverlo del palo 1 al 3, los otros <i>n</i> − 1 discos tienen que estar en el palo 2. Entonces:</p>
<ol>
<li>Mueve <i>n</i> − 1 discos del 1 al 2 (usando el 3 de apoyo).</li>
<li>Mueve el disco grande del 1 al 3.</li>
<li>Mueve los <i>n</i> − 1 discos del 2 al 3 (usando el 1 de apoyo).</li>
</ol>
<p>Los pasos 1 y 3 son el mismo problema, pero más chico. Una función que se llama a sí misma con un problema más chico es una función <b>recursiva</b>. Siempre necesita un <b>caso base</b> que no se llame de nuevo:</p>
${codigo(py`
def cuenta_regresiva(n):
    if n == 0:            # caso base
        print("¡despegue!")
        return
    print(n)
    cuenta_regresiva(n - 1)

cuenta_regresiva(3)   # 3, 2, 1, ¡despegue!
`)}`,
    enunciado: `
<p>Imprime los movimientos para pasar <code>n</code> discos del palo 1 al palo 3, uno por línea, con el palo de origen y el de destino separados por un espacio.</p>
<p>Con 2 discos, la respuesta es:</p>
<pre class="out">1 2
1 3
2 3</pre>`,
    ejemplo: { n: 2 },
    bordes: [{ n: 1 }, { n: 3 }],
    plantilla: py`# Ya existe n.

def hanoi(discos, origen, destino, apoyo):
    # completa aquí
    pass

hanoi(n, 1, 3, 2)
`,
    pistas: [
      "Caso base: si discos == 0, no hay nada que mover (return).",
      "Si no: hanoi(discos - 1, origen, apoyo, destino), luego print(origen, destino), luego hanoi(discos - 1, apoyo, destino, origen).",
    ],
    referencia: py`def hanoi(discos, origen, destino, apoyo):
    if discos == 0:
        return
    hanoi(discos - 1, origen, apoyo, destino)
    print(origen, destino)
    hanoi(discos - 1, apoyo, destino, origen)

hanoi(n, 1, 3, 2)`,
    dato: "Según la leyenda que inventó Édouard Lucas en 1883, unos monjes mueven 64 discos de oro y el mundo se acabará cuando terminen. Necesitan 2⁶⁴ − 1 movimientos: a uno por segundo, más de 500.000 millones de años.",
    generar() {
      const n = azar.int(1, 8);
      return { vars: { n }, texto: String(n) };
    },
    resolver: ({ n }) => {
      const out = [];
      const h = (d, o, de, ap) => {
        if (d === 0) return;
        h(d - 1, o, ap, de);
        out.push(`${o} ${de}`);
        h(d - 1, ap, de, o);
      };
      h(n, 1, 3, 2);
      return out.join("\n");
    },
  },

  {
    id: "MON",
    modulo: "algoritmos",
    titulo: "Formas de dar vuelto",
    xp: 30,
    leccion: `
<p>¿De cuántas formas puedes juntar $100 con monedas de $10, $50 y $100? Son 4: una de 100, dos de 50, una de 50 y cinco de 10, o diez de 10. Con montos más grandes, contarlas a mano se vuelve imposible.</p>
<h3>Programación dinámica</h3>
<p>La idea es resolver primero los problemas chicos, guardar sus respuestas en una lista y usarlas para los más grandes. Sea <code>formas[x]</code> la cantidad de maneras de juntar el monto <i>x</i>:</p>
<ul>
<li><code>formas[0] = 1</code>: hay una forma de juntar 0, no usar ninguna moneda.</li>
<li>Agregamos las monedas de a una. Al agregar la moneda <i>c</i>, cada forma de juntar <i>x</i> − <i>c</i> se convierte en una forma nueva de juntar <i>x</i> (le sumas una moneda <i>c</i>).</li>
</ul>
${codigo(py`
formas = [0] * (monto + 1)
formas[0] = 1
for c in monedas:
    for x in range(c, monto + 1):
        formas[x] += formas[x - c]
`)}
<p>Recorrer las monedas por fuera hace que cada combinación se cuente una sola vez: 50 + 10 y 10 + 50 son la misma forma.</p>
<p>Prueba a mano con <code>monedas = [1, 2]</code> y <code>monto = 4</code>: deberías llegar a 3 formas (1+1+1+1, 1+1+2 y 2+2).</p>`,
    enunciado: `<p>Imprime de cuántas formas distintas se puede juntar <code>monto</code> usando las monedas de la lista <code>monedas</code>, con tantas monedas de cada tipo como quieras. El orden no importa.</p>`,
    ejemplo: { monto: 100, monedas: [10, 50, 100] },
    bordes: [{ monto: 3, monedas: [5, 10] }, { monto: 10, monedas: [1] }, { monto: 200, monedas: [1, 2, 5, 10, 20, 50, 100, 200] }],
    plantilla: py`# Ya existen monto y monedas.
formas = [0] * (monto + 1)
formas[0] = 1

`,
    pistas: [
      "Usa dos ciclos: el de afuera recorre las monedas y el de adentro los montos x desde c hasta monto.",
      "La línea clave es formas[x] += formas[x - c]. La respuesta queda en formas[monto].",
    ],
    referencia: py`formas = [0] * (monto + 1)
formas[0] = 1
for c in monedas:
    for x in range(c, monto + 1):
        formas[x] += formas[x - c]
print(formas[monto])`,
    dato: "Richard Bellman bautizó la programación dinámica en los años 50. Contó después que eligió el nombre en parte porque sonaba impresionante y no asustaba a quienes financiaban su investigación.",
    generar() {
      const pool = [1, 2, 5, 10, 20, 50, 100, 200, 500];
      const monedas = pool.filter(() => Math.random() < 0.55);
      if (monedas.length < 2) monedas.push(...[5, 10].filter((c) => !monedas.includes(c)));
      monedas.sort((x, y) => x - y);
      const monto = azar.int(20, 1500);
      return { vars: { monto, monedas }, texto: `${monto}\n${monedas.join(" ")}` };
    },
    resolver: ({ monto, monedas }) => {
      const f = Array(monto + 1).fill(0n);
      f[0] = 1n;
      for (const c of monedas) for (let x = c; x <= monto; x++) f[x] += f[x - c];
      return String(f[monto]);
    },
  },

  {
    id: "ARQ",
    modulo: "algoritmos",
    titulo: "Jefe final: π como Arquímedes",
    xp: 50,
    leccion: `
<p>Hacia el año 250 a. C., Arquímedes acorraló a π entre dos polígonos: uno dibujado dentro de un círculo y otro por fuera. El perímetro de la circunferencia queda entre los dos perímetros, y mientras más lados tienen, más se acercan.</p>
<p>Si el círculo mide 1 de diámetro, su perímetro es exactamente π. Con hexágonos regulares:</p>
<ul>
<li>el hexágono de adentro tiene perímetro <i>p</i> = 3;</li>
<li>el de afuera tiene perímetro <i>P</i> = 2√3 ≈ 3.4641.</li>
</ul>
<p>Así que 3 &lt; π &lt; 3.4641. Para mejorar, Arquímedes <b>duplicó los lados</b> (de 6 a 12, a 24, a 48, a 96). Hay dos fórmulas para pasar de <i>n</i> lados a 2<i>n</i> lados. Primero se calcula el de afuera y después el de adentro, usando el nuevo:</p>
<p class="formula">P nuevo = 2 · p · P / (p + P)</p>
<p class="formula">p nuevo = √(p · P nuevo)</p>
<p>La primera es la media armónica y la segunda, la media geométrica.</p>
${codigo(py`
lados    adentro (p)     afuera (P)
6        3.0000000       3.4641016
12       3.1058285       3.2153903
24       3.1326286       3.1596599
48       3.1393502       3.1460862
96       3.1410320       3.1427146
`)}
<p>Arquímedes hizo estas cuentas a mano, sacando raíces cuadradas de números enormes, y concluyó que 3 10/71 &lt; π &lt; 3 1/7.</p>`,
    enunciado: `
<p>Partiendo de los hexágonos, duplica los lados <code>k</code> veces e imprime el perímetro del polígono de adentro y el del polígono de afuera, separados por un espacio. Si <code>k</code> es 0, son los hexágonos.</p>
<p>Imprime los números completos o con al menos 6 decimales: aquí la precisión es lo importante.</p>`,
    tolerancia: 0.000001,
    ejemplo: { k: 4 },
    bordes: [{ k: 0 }, { k: 25 }],
    plantilla: py`# Ya existe k.
p = 3
P = 2 * 3 ** 0.5

`,
    pistas: [
      "Repite k veces: for _ in range(k):",
      "Dentro del ciclo, primero P = 2 * p * P / (p + P) y después p = (p * P) ** 0.5. El orden importa.",
    ],
    referencia: py`p = 3
P = 2 * 3 ** 0.5
for _ in range(k):
    P = 2 * p * P / (p + P)
    p = (p * P) ** 0.5
print(p, P)`,
    dato: "Con 96 lados Arquímedes acertó 2 decimales de π. Con 25 duplicaciones, tu programa usa polígonos de más de 200 millones de lados y acierta unos 15.",
    generar() {
      const k = azar.int(0, 25);
      return { vars: { k }, texto: String(k) };
    },
    resolver: ({ k }) => {
      let p = 3, P = 2 * Math.sqrt(3);
      for (let i = 0; i < k; i++) {
        P = (2 * p * P) / (p + P);
        p = Math.sqrt(p * P);
      }
      return `${k === 0 ? "3" : pyFloat(p)} ${pyFloat(P)}`;
    },
  },
];

// Variables completas de un problema (por si alguno agrega tablas fijas).
export function variablesCompletas(problema, vars) {
  return { ...vars, ...(problema.variablesFijas || {}) };
}

// Cada problema resuelto revela un decimal de π.
export const DECIMALES = "14159265358979323846";
