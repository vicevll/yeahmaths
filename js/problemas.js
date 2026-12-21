// Contenido de yeahmaths: capítulos y problemas.
// Cada problema define un ejemplo fijo, casos borde, un generador de datos
// nuevos, una solución en JavaScript (para comprobar respuestas) y una
// solución de referencia en Python (que se muestra al resolverlo).
// Los textos (teoría, enunciado, datos, ejemplo explicado y "cuidado con")
// están en textos-1.js, textos-2.js y textos-3.js, uno por capítulo.

import { TEXTOS_1 } from "./textos-1.js?v=20261221h";
import { TEXTOS_2 } from "./textos-2.js?v=20261221h";
import { TEXTOS_3 } from "./textos-3.js?v=20261221h";

const py = String.raw;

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
    tolerancia: 0.01,
    ejemplo: { a: 3, b: 4 },
    bordes: [{ a: 1, b: 1 }, { a: 5, b: 12 }],
    normales: [{ a: 8, b: 15 }, { a: 10, b: 15 }],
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
    ejemplo: { segundos: 3725 },
    bordes: [{ segundos: 0 }, { segundos: 59 }, { segundos: 3600 }, { segundos: 86399 }],
    normales: [{ segundos: 5000 }, { segundos: 400000 }],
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
    ejemplo: { n: 4 },
    bordes: [{ n: 1 }],
    normales: [{ n: 10 }, { n: 3000 }],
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
    ejemplo: { n: 28 },
    bordes: [{ n: 2 }, { n: 7919 }, { n: 36 }],
    normales: [{ n: 100 }, { n: 1001 }],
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
    tolerancia: 0.01,
    ejemplo: { datos: [7, 1, 3, 10, 4, 3] },
    bordes: [{ datos: [4, 1, 3, 2, 5] }, { datos: [10, 2, 8, 4] }, { datos: [7, 7, 7, 7, 7, 7] }],
    normales: [{ datos: [9, 2, 8, 5, 7] }, { datos: [55, 70, 70, 85, 40, 100, 63, 91] }],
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
    ejemplo: { numeros: [2, 15, 17, 1, 91, 97, 100] },
    bordes: [{ numeros: [1, 2, 3, 4, 9, 25, 49, 97, 121, 169, 289, 361, 529, 841, 961] }],
    normales: [{ numeros: [11, 21, 33, 37, 51, 53, 57, 59, 87, 89, 1001, 7919] }, { numeros: [9973, 10000, 9999, 9991, 9967, 5, 6, 7, 8, 13] }],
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
    ejemplo: { a: 252, b: 105 },
    bordes: [{ a: 17, b: 31 }, { a: 12, b: 36 }, { a: 840, b: 840 }],
    normales: [{ a: 462, b: 1071 }, { a: 1000000, b: 999999 }],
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
    ejemplo: { n: 30 },
    bordes: [{ n: 31 }, { n: 97 }, { n: 961 }],
    normales: [{ n: 100 }, { n: 1000 }],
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
    ejemplo: { n: 6 },
    bordes: [{ n: 1 }, { n: 1024 }, { n: 27 }],
    normales: [{ n: 7 }, { n: 77031 }],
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
    ejemplo: { n: 13, b: 2 },
    bordes: [{ n: 1, b: 2 }, { n: 5, b: 7 }, { n: 64, b: 2 }, { n: 80, b: 9 }],
    normales: [{ n: 100, b: 3 }, { n: 1000000, b: 8 }],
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
    ejemplo: { n: 360 },
    bordes: [{ n: 2 }, { n: 9973 }, { n: 1048576 }, { n: 100140049 }],
    normales: [{ n: 84 }, { n: 600851475143 }],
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
    ejemplo: { n: 5 },
    bordes: [{ n: 0 }, { n: 1 }],
    normales: [{ n: 10 }, { n: 60 }],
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
    ejemplo: { a: 3, b: 200, m: 13 },
    bordes: [{ a: 999999000, b: 123456789012345, m: 999999 }, { a: 3, b: 1000000000001, m: 2 }, { a: 7, b: 1, m: 5 }],
    normales: [{ a: 2, b: 1000000000000, m: 1000000007 }, { a: 123456789, b: 1234567890123456, m: 1000000007 }],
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
    ejemplo: { lista: [5, 1, 4, 2, 8] },
    bordes: [{ lista: [1, 2, 3, 4, 5, 6] }, { lista: [9, 8, 7, 6, 5, 4, 3, 2, 1] }, { lista: [3, 1, 3, 1, 2] }],
    normales: [{ lista: [4, 2, 3, 1, 5] }, { lista: [42, 7, 19, 7, 88, 3, 56, 19, 0, 71, 25, 64] }],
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
    tolerancia: 0.0001,
    ejemplo: { k: 2 },
    bordes: [{ k: 0.25 }, { k: 0.002 }, { k: 1 }, { k: 1000000 }],
    normales: [{ k: 10 }, { k: 0.5 }],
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
    tolerancia: 0.01,
    ejemplo: { coef: [0, 0, 1], a: 0, b: 1, n: 4 },
    bordes: [{ coef: [1], a: 0, b: 5, n: 1 }, { coef: [0, 1], a: -2, b: 2, n: 3 }, { coef: [0, 0, 0, 1], a: -1, b: 2, n: 7 }],
    normales: [{ coef: [0, 0, 1], a: 0, b: 1, n: 1000 }, { coef: [3, -2, 1], a: -3, b: 2, n: 50 }],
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
    ejemplo: { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] },
    bordes: [{ A: [[5]], B: [[-3]] }, { A: [[1, 2, 3, 4, 5]], B: [[1], [2], [3], [4], [5]] }, { A: [[1], [2], [3]], B: [[4, 5, 6]] }],
    normales: [{ A: [[1, 0, 2], [-1, 3, 1]], B: [[3, 1], [2, 1], [1, 0]] }, { A: [[2, -1, 0], [0, 4, 3], [5, 5, -2], [1, 0, 1]], B: [[1, 2, 0, -1, 3], [4, 0, 1, 2, -2], [0, 1, 3, 1, 1]] }],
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
    ejemplo: { n: 2 },
    bordes: [{ n: 1 }, { n: 3 }],
    normales: [{ n: 4 }, { n: 6 }],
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
    ejemplo: { monto: 100, monedas: [10, 50, 100] },
    bordes: [{ monto: 3, monedas: [5, 10] }, { monto: 10, monedas: [1] }, { monto: 200, monedas: [1, 2, 5, 10, 20, 50, 100, 200] }],
    normales: [{ monto: 20, monedas: [1, 5, 10] }, { monto: 500, monedas: [1, 2, 5, 10, 20, 50, 100, 200, 500] }],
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
    tolerancia: 0.000001,
    ejemplo: { k: 4 },
    bordes: [{ k: 0 }, { k: 25 }],
    normales: [{ k: 1 }, { k: 10 }],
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

// Une cada problema con sus textos.
const TEXTOS = { ...TEXTOS_1, ...TEXTOS_2, ...TEXTOS_3 };
for (const p of PROBLEMAS) {
  if (!TEXTOS[p.id]) throw new Error(`Faltan los textos del desafío ${p.id}`);
  Object.assign(p, TEXTOS[p.id]);
}

// Las 2 pruebas de Comprobar: siempre las mismas y en el mismo orden, con
// datos distintos a los del ejemplo. Basta con que una dé bien.
// (Los casos borde quedan solo para las pruebas internas del curso.)
export function pruebasDe(problema) {
  return problema.normales.map((v) => {
    const vars = variablesCompletas(problema, v);
    return { vars, esperada: problema.resolver(vars) };
  });
}

// Variables completas de un problema (por si alguno agrega tablas fijas).
export function variablesCompletas(problema, vars) {
  return { ...vars, ...(problema.variablesFijas || {}) };
}

// Cada problema resuelto revela un decimal de π.
export const DECIMALES = "14159265358979323846";
