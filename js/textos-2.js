// Textos de la unidad 2: Números y patrones.

const py = String.raw;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const codigo = (s) => `<pre class="code">${esc(s.replace(/^\n+/, "").trimEnd())}</pre>`;
const caja = (tipo, titulo, html) => `<div class="caja ${tipo}"><p class="caja-titulo">${titulo}</p>${html}</div>`;
const tabla = (cabeza, filas) =>
  `<div class="traza-scroll"><table class="traza"><thead><tr>${cabeza.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas
    .map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

export const TEXTOS_2 = {
  // ------------------------------------------------------------------ 2.1
  MCD: {
    leccion: `
${caja("situacion", "Situación", `<p>Tienes una cartulina de 252 × 105 cm y quieres cortarla en cuadrados iguales, lo más grandes posible y sin que sobre nada. El lado del cuadrado tiene que dividir a 252 y también a 105, y ser el mayor número que cumpla eso: es el <b>máximo común divisor</b>. La respuesta es 21 cm, y salen 12 × 5 = 60 cuadrados.</p>
<p>Otra situación: un bus pasa cada 12 minutos y otro cada 18. Si salen juntos, ¿cuándo vuelven a coincidir? Tiene que ser un múltiplo de 12 y de 18 a la vez, y el más chico posible: es el <b>mínimo común múltiplo</b>, 36 minutos.</p>`)}
<h3>La forma lenta</h3>
<p>Podrías listar los divisores de cada número y buscar el mayor que se repite. Funciona, pero con números de 7 cifras habría que probar millones de candidatos.</p>
<h3>La idea de Euclides</h3>
<p>Hace más de 2.300 años, Euclides se dio cuenta de algo: si un número divide a <i>a</i> y a <i>b</i>, también divide al resto de dividir <i>a</i> por <i>b</i>, porque ese resto es <i>a</i> menos un múltiplo de <i>b</i>. Así que se puede cambiar el par (a, b) por uno más chico sin cambiar el MCD:</p>
<p class="formula">MCD(a, b) = MCD(b, a % b)</p>
<p>Se repite hasta que el resto da 0. En ese momento, el otro número es el MCD.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>MCD de 1071 y 462, el ejemplo que aparece en los Elementos de Euclides:</p>
${tabla(["a", "b", "a % b"], [["1071", "462", "147"], ["462", "147", "21"], ["147", "21", "0"]])}
<p>El resto llegó a 0 cuando <i>b</i> valía 21, así que MCD(1071, 462) = 21. Solo hicieron falta 3 divisiones.</p>`)}
<h3>El ciclo while</h3>
<p><code>while</code> repite un bloque mientras una condición se cumpla. Es ideal cuando no sabes de antemano cuántas vueltas vas a dar, como aquí:</p>
${codigo(py`
x = 1
while x < 100:
    x = x * 2
print(x)   # 128  (1, 2, 4, …, 64 todavía cumplen x < 100; 128 ya no)
`)}
<h3>Asignar dos variables a la vez</h3>
<p>En cada paso de Euclides, el nuevo <i>a</i> es el <i>b</i> anterior y el nuevo <i>b</i> es el resto. Python permite hacer las dos cosas en una línea: primero calcula todo lo que está a la derecha y después asigna.</p>
${codigo(py`
x, y = 1071, 462
x, y = y, x % y
print(x, y)   # 462 147
`)}
<p>Si lo hicieras en dos líneas separadas (<code>x = y</code> y después <code>y = x % y</code>), la segunda ya usaría el <code>x</code> nuevo y el resultado saldría mal.</p>
<h3>Del MCD al MCM</h3>
<p>Una vez que tienes el MCD, el MCM sale con una fórmula:</p>
<p class="formula">MCM(a, b) = a · b / MCD(a, b)</p>
<p>Con los buses: MCD(12, 18) = 6, así que MCM = 12 · 18 / 6 = 36.</p>
${caja("error-comun", "Error común", `<p>Hacer el ciclo directamente sobre <code>a</code> y <code>b</code>. Al terminar ya no tienen sus valores originales (uno quedó en 0), y la fórmula del MCM da cualquier cosa. Trabaja con copias, como <code>x, y = a, b</code>.</p>`)}`,
    enunciado: `<p>Escribe un programa que calcule el <b>MCD</b> de dos números con el algoritmo de Euclides y, a partir de él, su <b>MCM</b>.</p>`,
    datos: [
      ["a", "número entero entre 1 y 1.500.000", "el primer número"],
      ["b", "número entero entre 1 y 1.500.000", "el segundo número (puede ser mayor, menor o igual que a)"],
    ],
    salida: "Dos números enteros separados por un espacio: primero el MCD y después el MCM.",
    explicacion: `
<p>En el ejemplo, <code>a = 252</code> y <code>b = 105</code>:</p>
${tabla(["x", "y", "x % y"], [["252", "105", "42"], ["105", "42", "21"], ["42", "21", "0"]])}
<p>El MCD es 21. Y el MCM es 252 · 105 / 21 = 26460 / 21 = 1260.</p>
<p>La salida es <code>21 1260</code>.</p>`,
    cuidado: [
      "Guarda copias de <code>a</code> y <code>b</code> para el ciclo: los originales los necesitas para el MCM.",
      "Calcula el MCM con <code>//</code> para que salga entero.",
      "Si los números son iguales (840 y 840), el MCD y el MCM son ese mismo número.",
      "Si no comparten divisores (17 y 31), el MCD es 1 y el MCM es su producto.",
    ],
  },

  // ------------------------------------------------------------------ 2.2
  CRI: {
    leccion: `
${caja("situacion", "Situación", `<p>Necesitas todos los primos hasta 1000 (son 168). Podrías revisar uno por uno con la función del desafío 1.6, pero hay una forma más ingeniosa, inventada hace unos 2.200 años por el griego Eratóstenes: en vez de revisar cada número, <b>tacha</b> los que sabes que no son primos.</p>`)}
<h3>La criba</h3>
<ol>
<li>Escribe todos los números del 2 al <i>n</i>.</li>
<li>El primero sin tachar es el 2: es primo. Tacha todos sus múltiplos: 4, 6, 8, 10…</li>
<li>El siguiente sin tachar es el 3: es primo. Tacha sus múltiplos.</li>
<li>Sigue así con el siguiente número sin tachar. Los que nunca se tachan son los primos.</li>
</ol>
<p>Una criba es un colador: los compuestos quedan atrapados y los primos pasan.</p>
<h3>Dos atajos</h3>
<ul>
<li><b>Empezar a tachar desde i².</b> Los múltiplos más chicos de <i>i</i> ya los tachó un primo anterior. Por ejemplo, al llegar al 5, el 10, el 15 y el 20 ya estaban tachados por el 2 y el 3; el primero nuevo es 25 = 5².</li>
<li><b>Parar en la raíz de n.</b> Si i² ya es mayor que <i>n</i>, ese <i>i</i> no tiene nada nuevo que tachar.</li>
</ul>
${caja("resuelto", "Ejemplo resuelto", `
<p>Criba hasta 30:</p>
${tabla(["Primo", "Tacha (desde su cuadrado)"], [["2", "4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30"], ["3", "9, 15, 21, 27 (6, 12, 18… ya estaban)"], ["5", "25 (10, 15, 20 y 30 ya estaban)"], ["7", "nada: 7² = 49 es mayor que 30, así que se termina"]])}
<p>Quedan sin tachar: 2, 3, 5, 7, 11, 13, 17, 19, 23 y 29.</p>`)}
<h3>La hoja en Python: una lista de True y False</h3>
<p>La "hoja" puede ser una lista donde la posición <code>k</code> dice si el número <code>k</code> sigue sin tachar. Así el número y su posición coinciden:</p>
${codigo(py`
n = 10
es_primo = [True] * (n + 1)   # 11 valores: posiciones 0 a 10
es_primo[0] = False
es_primo[1] = False
es_primo[4] = False           # tachar el 4
print(es_primo[4], es_primo[5])   # False True
`)}
<h3>range con salto</h3>
<p><code>range</code> acepta un tercer número: el salto. Es justo lo que necesitas para recorrer los múltiplos de un número:</p>
${codigo(py`
for j in range(9, 31, 3):
    print(j)    # 9, 12, 15, 18, 21, 24, 27, 30
`)}
<p>Para tachar los múltiplos de <code>i</code> desde su cuadrado: <code>range(i * i, n + 1, i)</code>.</p>
${caja("error-comun", "Error común", `<p>Que el ciclo de <code>i</code> no llegue a la raíz. Con <code>n = 961</code>, que es 31², si el ciclo se detiene en 30 nadie tacha el 961 y aparece como primo. Recorre <code>i</code> hasta <code>int(n ** 0.5) + 1</code>.</p>`)}`,
    enunciado: `<p>Escribe la <b>criba de Eratóstenes</b> para encontrar todos los primos hasta <code>n</code>.</p>`,
    datos: [["n", "número entero entre 30 y 3000", "hasta dónde buscar primos (n incluido)"]],
    salida: "Todos los números primos menores o iguales que n, de menor a mayor, separados por espacios.",
    explicacion: `
<p>En el ejemplo, <code>n = 30</code>. Es exactamente la criba de la teoría: el 2 tacha los pares, el 3 tacha 9, 15, 21 y 27, el 5 tacha el 25, y al llegar al 7 se termina porque 7² = 49 es mayor que 30.</p>
<p>La salida es <code>2 3 5 7 11 13 17 19 23 29</code>.</p>`,
    cuidado: [
      "La lista tiene que llegar hasta la posición <code>n</code>: si <code>n</code> es primo (como 31 o 97), tiene que aparecer al final.",
      "El ciclo de <code>i</code> tiene que incluir la raíz de <code>n</code>: con 961 = 31², el 31 es el que lo tacha.",
      "Marca el 0 y el 1 como no primos.",
    ],
  },

  // ------------------------------------------------------------------ 2.3
  COL: {
    leccion: `
${caja("situacion", "Situación", `<p>Un juego para hacer con cualquier número entero positivo: si es par, divídelo por 2; si es impar, multiplícalo por 3 y súmale 1. Repite con el resultado. Prueba con el 7:</p>
<p class="formula">7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1</p>
<p>Llegó a 1 en 16 pasos, después de subir hasta 52. Con el 27 es más impresionante: tarda 111 pasos y llega hasta 9232 antes de bajar.</p>`)}
<p>La <b>conjetura de Collatz</b> dice que, partas del número que partas, siempre terminas llegando a 1. Se ha comprobado con computadores para números gigantes, pero nadie ha logrado demostrarlo: es uno de los problemas sin resolver más famosos de las matemáticas.</p>
<h3>Repetir sin saber cuántas veces: while</h3>
<p>No sabes de antemano cuántos pasos va a dar cada número, así que no sirve un <code>for</code> con un range. Lo que sí sabes es cuándo parar: cuando llegues a 1. Para eso está <code>while</code>:</p>
${codigo(py`
n = 6
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    print(n)
# 3, 10, 5, 16, 8, 4, 2, 1
`)}
<p>Usa <code>//</code> y no <code>/</code>. La división normal siempre da un decimal (16 / 2 da 8.0), y conviene que <code>n</code> siga siendo un entero.</p>
<h3>Llevar la cuenta</h3>
<p>Para contar pasos, usa un contador que parte en 0 y suma 1 en cada vuelta. Para recordar el valor más alto, usa <code>max()</code>, que devuelve el mayor de los valores que le das:</p>
${codigo(py`
print(max(7, 12))   # 12

maximo = 6
maximo = max(maximo, 10)   # ahora vale 10
maximo = max(maximo, 5)    # sigue en 10
`)}
${caja("resuelto", "Ejemplo resuelto", `
<p>Partiendo del 7, al empezar <code>pasos = 0</code> y <code>maximo = 7</code>. Así cambian las variables en las primeras vueltas:</p>
${tabla(["n", "¿Par?", "n nuevo", "pasos", "maximo"], [["7", "no", "22", "1", "22"], ["22", "sí", "11", "2", "22"], ["11", "no", "34", "3", "34"], ["34", "sí", "17", "4", "34"], ["17", "no", "52", "5", "52"]])}
<p>Siguiendo hasta llegar a 1, el resultado es 16 pasos y máximo 52.</p>`)}
${caja("error-comun", "Error común", `<p>Partir el máximo en 0 y actualizarlo solo después de cada paso. Así el número inicial no cuenta: con <code>n = 8</code> el camino es 8 → 4 → 2 → 1 y el máximo es 8, pero ese código diría 4. Parte con <code>maximo = n</code>.</p>`)}`,
    enunciado: `<p>Aplica la regla de Collatz a un número hasta llegar a 1. Cuenta <b>cuántos pasos</b> tarda y cuál es el <b>valor más alto</b> que alcanza en el camino.</p>`,
    datos: [["n", "número entero entre 1 y 100000", "el número con el que empieza el juego"]],
    salida: "Dos números enteros separados por un espacio: la cantidad de pasos hasta llegar a 1 y el mayor valor que apareció, contando el número inicial.",
    explicacion: `
<p>En el ejemplo, <code>n = 6</code>:</p>
<p class="formula">6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1</p>
<p>Cada flecha es un paso, y hay 8. El valor más alto del camino es 16. La salida es <code>8 16</code>.</p>`,
    cuidado: [
      "Si <code>n = 1</code>, ya llegaste: son 0 pasos y el máximo es 1.",
      "El número inicial también cuenta para el máximo: con 8, la respuesta es <code>3 8</code>.",
      "Usa <code>//</code> para dividir, así <code>n</code> sigue siendo entero.",
    ],
  },

  // ------------------------------------------------------------------ 2.4
  BAS: {
    leccion: `
${caja("situacion", "Situación", `<p>Los computadores guardan todo con solo dos símbolos, 0 y 1, porque es fácil construir circuitos con dos estados: pasa corriente o no pasa. Eso es escribir los números en <b>base 2</b> o <b>binario</b>. Con los cinco dedos de una mano, usando dedo arriba = 1 y dedo abajo = 0, se puede contar en binario hasta 31 (11111).</p>`)}
<h3>Notación posicional</h3>
<p>En base 10, cada posición vale 10 veces más que la de su derecha: en 347, el 3 vale 300, el 4 vale 40 y el 7 vale 7. En base 2 cada posición vale el doble que la anterior (1, 2, 4, 8, 16…) y solo se usan las cifras 0 y 1. En base 3, las posiciones valen 1, 3, 9, 27… y se usan 0, 1 y 2.</p>
${codigo(py`
1101 en base 2   =  1·8 + 1·4 + 0·2 + 1·1           =  13
10201 en base 3  =  1·81 + 0·27 + 2·9 + 0·3 + 1·1    =  100
`)}
<h3>Cómo convertir: divisiones sucesivas</h3>
<p>Para pasar <i>n</i> a base <i>b</i>, divide por <i>b</i> una y otra vez y anota los restos. El primer resto es la última cifra, el segundo es la penúltima, y así. Se sigue hasta que el cociente llega a 0.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Pasar 45 a base 2:</p>
${tabla(["n", "n // 2", "resto"], [["45", "22", "1"], ["22", "11", "0"], ["11", "5", "1"], ["5", "2", "1"], ["2", "1", "0"], ["1", "0", "1"]])}
<p>Leyendo los restos de abajo hacia arriba: <b>101101</b>. Comprobación: 32 + 8 + 4 + 1 = 45.</p>
<p>Pasar 100 a base 3: los restos son 1, 0, 2, 0, 1 (de 100, 33, 11, 3 y 1), y al revés dan <b>10201</b>.</p>`)}
<h3>Construir un texto cifra por cifra</h3>
<p><code>str()</code> convierte un número en texto, y <code>+</code> pega textos. Como las cifras salen de la última a la primera, cada cifra nueva va <b>adelante</b> de las que ya tienes:</p>
${codigo(py`
cifras = ""
cifras = str(1) + cifras    # "1"
cifras = str(0) + cifras    # "01"
cifras = str(1) + cifras    # "101"
print(cifras)               # 101
`)}
<p>Ojo: <code>"1" + "0"</code> da <code>"10"</code> (pega textos), mientras que <code>1 + 0</code> da 1 (suma números).</p>
${caja("error-comun", "Error común", `<p>Pegar cada cifra nueva al final, con <code>cifras = cifras + str(resto)</code>. El número sale al revés: 13 quedaría <code>1011</code> en vez de <code>1101</code>.</p>`)}`,
    enunciado: `<p>Escribe un número en otra base usando el método de las <b>divisiones sucesivas</b>.</p>`,
    datos: [
      ["n", "número entero entre 1 y 1.000.000", "el número que hay que convertir (está escrito en base 10)"],
      ["b", "número entero entre 2 y 9", "la base a la que hay que convertirlo"],
    ],
    salida: "El número n escrito en base b, todo junto y sin espacios (por ejemplo 1101). No uses bin() ni otras funciones que lo hagan por ti.",
    explicacion: `
<p>En el ejemplo, <code>n = 13</code> y <code>b = 2</code>:</p>
${tabla(["n", "n // 2", "resto"], [["13", "6", "1"], ["6", "3", "0"], ["3", "1", "1"], ["1", "0", "1"]])}
<p>De abajo hacia arriba, los restos forman <code>1101</code>. Comprobación: 8 + 4 + 0 + 1 = 13.</p>`,
    cuidado: [
      "Las cifras salen al revés: agrega cada una adelante de las anteriores.",
      "Si <code>n</code> es menor que <code>b</code>, el resultado es una sola cifra: 5 en base 7 es 5, y 1 en base 2 es 1.",
      "Las potencias de la base dan un 1 seguido de ceros: 64 en base 2 es 1000000.",
    ],
  },

  // ------------------------------------------------------------------ 2.5
  FAC: {
    leccion: `
${caja("situacion", "Situación", `<p>Así como las moléculas se arman con átomos, los números enteros se arman multiplicando primos: 84 = 2 · 2 · 3 · 7, y 1001 = 7 · 11 · 13. Encontrar esos "átomos" se llama <b>factorizar</b>, y es la base de la criptografía que protege tus contraseñas en internet.</p>`)}
<h3>El teorema fundamental de la aritmética</h3>
<p>Todo entero mayor que 1 se puede escribir como producto de primos, y de una sola forma (sin contar el orden). Por eso se habla de <b>la</b> factorización de un número.</p>
<p class="formula">360 = 2 · 2 · 2 · 3 · 3 · 5 = 2³ · 3² · 5</p>
<h3>División de prueba</h3>
<p>Empieza con <i>d</i> = 2. Mientras <i>d</i> divida a <i>n</i>, anótalo y divide <i>n</i> por <i>d</i>. Cuando ya no lo divida, prueba con <i>d</i> + 1.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Factorizar 360:</p>
${tabla(["n", "d", "¿d divide a n?", "Qué hago"], [["360", "2", "sí", "anoto 2, n = 180"], ["180", "2", "sí", "anoto 2, n = 90"], ["90", "2", "sí", "anoto 2, n = 45"], ["45", "2", "no", "paso a d = 3"], ["45", "3", "sí", "anoto 3, n = 15"], ["15", "3", "sí", "anoto 3, n = 5"], ["5", "3", "no", "paso a d = 4"], ["5", "4", "no", "4 · 4 = 16 es mayor que 5: paro"]])}
<p>Quedó n = 5, que es mayor que 1, así que también es un factor primo. Resultado: 2 2 2 3 3 5.</p>`)}
<p>Fíjate en dos cosas del ejemplo:</p>
<ul>
<li>Nunca se anota un número compuesto, como el 4: para cuando <i>d</i> llega a 4, ya se sacaron todos los 2.</li>
<li>Se puede parar cuando <i>d</i> · <i>d</i> es mayor que <i>n</i> (por el mismo argumento de la raíz del desafío 1.6). Si en ese momento <i>n</i> todavía es mayor que 1, lo que queda es un primo y hay que anotarlo.</li>
</ul>
<p>Ese último punto importa mucho. Con 19946 = 2 · 9973: se saca el 2, queda n = 9973, y como ningún <i>d</i> hasta 99 lo divide, el ciclo termina con n = 9973, que es el otro factor.</p>
<h3>Un while dentro de otro</h3>
<p>El <code>while</code> de afuera recorre los candidatos <i>d</i>, y el de adentro saca ese <i>d</i> todas las veces que aparezca:</p>
${codigo(py`
while d * d <= n:
    while n % d == 0:
        ...           # anotar d y dividir n
    d += 1
`)}
${caja("error-comun", "Error común", `<p>Usar <code>if</code> en vez del <code>while</code> de adentro. Así cada factor se saca una sola vez: 360 daría 2 3 4 5 … en vez de 2 2 2 3 3 5.</p>`)}`,
    enunciado: `<p>Descompón un número en sus <b>factores primos</b> usando división de prueba.</p>`,
    datos: [["n", "número entero entre 2 y 1.000.000.000.000 (un billón)", "el número que hay que factorizar"]],
    salida: "Los factores primos de n, de menor a mayor, separados por espacios y repetidos tantas veces como aparecen. Si n es primo, la salida es solo n.",
    explicacion: `
<p>En el ejemplo, <code>n = 360</code>. Es la tabla de la teoría: se sacan tres 2, después dos 3, y queda un 5 que también se anota.</p>
<p>La salida es <code>2 2 2 3 3 5</code>, y efectivamente 2 · 2 · 2 · 3 · 3 · 5 = 360.</p>`,
    cuidado: [
      "Usa un <code>while</code> para sacar cada factor todas las veces que aparece: 1048576 = 2²⁰ son veinte 2.",
      "Al terminar el ciclo, si <code>n</code> es mayor que 1, agrégalo: es el último factor primo.",
      "Si <code>n</code> es primo, como 9973, la salida es solo <code>9973</code>.",
    ],
  },

  // ------------------------------------------------------------------ 2.6
  PAS: {
    leccion: `
${caja("situacion", "Situación", `<p>En una heladería hay 5 sabores y quieres elegir 2 distintos. ¿Cuántas combinaciones posibles hay? Son 10. Y si lanzas 4 monedas, ¿de cuántas formas puede salir 0, 1, 2, 3 o 4 caras? 1, 4, 6, 4 y 1. Los dos resultados están en el <b>triángulo de Pascal</b>.</p>`)}
<h3>Cómo se arma</h3>
<p>Cada fila empieza y termina en 1, y cada número del medio es la suma de los dos que tiene justo arriba:</p>
${codigo(py`
fila 0:            1
fila 1:           1 1
fila 2:          1 2 1
fila 3:         1 3 3 1
fila 4:        1 4 6 4 1
fila 5:      1 5 10 10 5 1
`)}
<p>Las filas se cuentan desde 0, y la fila <i>n</i> tiene <i>n</i> + 1 números. El número en la posición <i>k</i> de la fila <i>n</i> (contando también desde 0) dice de cuántas formas puedes elegir <i>k</i> cosas entre <i>n</i>. Por eso la posición 2 de la fila 5 es 10: las formas de elegir 2 helados entre 5 sabores.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Armar la fila 6 a partir de la fila 5 (1 5 10 10 5 1):</p>
${tabla(["Posición", "Cuenta", "Valor"], [["0", "siempre 1", "1"], ["1", "1 + 5", "6"], ["2", "5 + 10", "15"], ["3", "10 + 10", "20"], ["4", "10 + 5", "15"], ["5", "5 + 1", "6"], ["6", "siempre 1", "1"]])}
<p>Fila 6: 1 6 15 20 15 6 1.</p>`)}
<h3>Construir una fila en Python</h3>
<p>Cada par de vecinos de la fila anterior, <code>fila[i]</code> y <code>fila[i + 1]</code>, da un número de la fila nueva. Si la fila anterior tiene <i>L</i> números, hay <i>L</i> − 1 pares:</p>
${codigo(py`
fila = [1, 3, 3, 1]
nueva = [1]
for i in range(len(fila) - 1):
    nueva.append(fila[i] + fila[i + 1])
nueva.append(1)
print(nueva)    # [1, 4, 6, 4, 1]
`)}
<p>Para llegar a la fila <i>n</i>, parte con <code>fila = [1]</code> (la fila 0) y repite ese paso <i>n</i> veces, reemplazando cada vez <code>fila = nueva</code>. Cuando la variable del <code>for</code> no se usa, se suele llamar <code>_</code>: <code>for _ in range(n):</code>.</p>
<p>Los números crecen rápido: en la fila 60, el del medio tiene 18 cifras. A Python no le importa, porque sus enteros no tienen límite.</p>
${caja("error-comun", "Error común", `<p>Confundirse con la numeración: la fila 0 es solo <code>1</code>, y la fila 5 es <code>1 5 10 10 5 1</code>. Si repites el paso una vez de más, imprimes la fila siguiente.</p>`)}`,
    enunciado: `<p>Calcula una <b>fila del triángulo de Pascal</b>.</p>`,
    datos: [["n", "número entero entre 0 y 60", "el número de la fila que hay que imprimir (la de arriba es la fila 0)"]],
    salida: "Los n + 1 números de esa fila, separados por espacios.",
    explicacion: `
<p>En el ejemplo, <code>n = 5</code>. Partiendo de la fila 0 y aplicando el paso 5 veces:</p>
<p class="formula">1 → 1 1 → 1 2 1 → 1 3 3 1 → 1 4 6 4 1 → 1 5 10 10 5 1</p>
<p>La salida es <code>1 5 10 10 5 1</code>.</p>`,
    cuidado: [
      "Si <code>n = 0</code>, la respuesta es solo <code>1</code>; si <code>n = 1</code>, es <code>1 1</code>.",
      "La fila <code>n</code> tiene <code>n + 1</code> números.",
      "Repite el paso exactamente <code>n</code> veces.",
    ],
  },

  // ------------------------------------------------------------------ 2.7
  POT: {
    leccion: `
${caja("situacion", "Situación", `<p>¿En qué cifra termina 7²⁰²⁶? Ese número tiene 1713 cifras, así que calcularlo entero es un despropósito. Pero para saber su última cifra no hace falta: basta con mirar los restos al dividir por 10.</p>`)}
<h3>Aritmética modular</h3>
<p>Trabajar "módulo <i>m</i>" es quedarse solo con el resto de dividir por <i>m</i>. Ya lo haces con el reloj: 10 + 5 horas son las 3, porque (10 + 5) % 12 = 3. Lo útil es que puedes tomar el resto en cualquier momento de una cuenta de sumas y multiplicaciones, y el resultado final no cambia:</p>
<p class="formula">(x · y) % m = ((x % m) · (y % m)) % m</p>
${caja("resuelto", "Ejemplo resuelto: la última cifra de 7²⁰²⁶", `
<p>Las últimas cifras de las potencias de 7 son:</p>
${tabla(["Potencia", "7¹", "7²", "7³", "7⁴", "7⁵", "7⁶"], [["Última cifra", "7", "9", "3", "1", "7", "9"]])}
<p>Se repiten cada 4. Como 2026 = 4 · 506 + 2, la última cifra de 7²⁰²⁶ es la misma que la de 7², o sea, 9.</p>`)}
<p>Ese truco del ciclo no siempre es fácil de ver. Lo que sí sirve siempre es un algoritmo.</p>
<h3>El problema de las potencias gigantes</h3>
<p>Si el exponente es enorme, como 10¹⁵, no puedes calcular <code>a ** b</code>: el resultado tendría billones de cifras. Tampoco sirve multiplicar <i>a</i> por sí mismo 10¹⁵ veces tomando el resto en cada paso, porque tomaría años.</p>
<h3>Exponenciación rápida</h3>
<p>La idea es usar cuadrados. Por ejemplo, a⁸ = ((a²)²)²: son 3 multiplicaciones en vez de 7. En general:</p>
<ul>
<li>si <i>b</i> es par, a<sup>b</sup> = (a²)<sup>b/2</sup>;</li>
<li>si <i>b</i> es impar, a<sup>b</sup> = a · a<sup>b−1</sup>.</li>
</ul>
<p>En cada paso el exponente se parte por la mitad, así que para <i>b</i> = 10¹⁵ bastan unos 50 pasos. En código, tomando el resto después de cada multiplicación:</p>
${codigo(py`
resultado = 1
base = a % m
while b > 0:
    if b % 2 == 1:                      # si b es impar
        resultado = resultado * base % m
    base = base * base % m              # la base se eleva al cuadrado
    b = b // 2                          # el exponente se parte a la mitad
`)}
${caja("resuelto", "Ejemplo resuelto: 3¹³ % 7", `
<p>Al empezar, <code>resultado = 1</code> y <code>base = 3</code>. En cada vuelta:</p>
${tabla(["b", "¿Impar?", "resultado", "base", "b // 2"], [["13", "sí", "1 · 3 % 7 = 3", "3 · 3 % 7 = 2", "6"], ["6", "no", "sigue en 3", "2 · 2 % 7 = 4", "3"], ["3", "sí", "3 · 4 % 7 = 5", "4 · 4 % 7 = 2", "1"], ["1", "sí", "5 · 2 % 7 = 3", "2 · 2 % 7 = 4", "0"]])}
<p>El resultado es 3. Comprobación: 3¹³ = 1594323, y 1594323 % 7 = 3.</p>`)}
<p>Python ya trae esto incorporado: <code>pow(a, b, m)</code> calcula lo mismo. Úsalo para comprobar, pero escribe tú el algoritmo: es uno de los más útiles que existen.</p>
${caja("error-comun", "Error común", `<p>Escribir <code>a ** b % m</code>. Python intenta calcular primero la potencia completa, que es gigantesca, y el programa se queda pegado hasta que se detiene a los 10 segundos.</p>`)}`,
    enunciado: `<p>Calcula el <b>resto de dividir una potencia gigante</b> por un número, sin calcular la potencia completa.</p>`,
    datos: [
      ["a", "número entero entre 2 y 1.000.000.000", "la base"],
      ["b", "número entero de hasta 16 cifras (puede ser 1)", "el exponente"],
      ["m", "número entero entre 2 y 1.000.000.000", "el número por el que se divide"],
    ],
    salida: "Un número entero entre 0 y m − 1: el resto de dividir a elevado a b por m.",
    explicacion: `
<p>En el ejemplo, <code>a = 3</code>, <code>b = 200</code> y <code>m = 13</code>. Hay un atajo para verlo a mano: 3³ = 27 = 2 · 13 + 1, así que 3³ deja resto 1. Como 200 = 3 · 66 + 2:</p>
<p class="formula">3²⁰⁰ = (3³)⁶⁶ · 3² → resto 1⁶⁶ · 9 = 9</p>
<p>La salida es <code>9</code>. Tu programa no necesita ese atajo: la exponenciación rápida llega al mismo resultado.</p>`,
    cuidado: [
      "No calcules <code>a ** b</code>: con exponentes de 16 cifras el programa no termina nunca.",
      "Toma <code>% m</code> después de cada multiplicación, para que los números no crezcan.",
      "Si <code>a</code> es múltiplo de <code>m</code>, la respuesta es 0.",
    ],
  },
};
