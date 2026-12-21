// Textos de la unidad 1: Python con números.
// Cada desafío tiene: teoría (leccion), enunciado, datos que recibe,
// qué debe imprimir (salida), el ejemplo explicado y "cuidado con".

const py = String.raw;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const codigo = (s) => `<pre class="code">${esc(s.replace(/^\n+/, "").trimEnd())}</pre>`;
const caja = (tipo, titulo, html) => `<div class="caja ${tipo}"><p class="caja-titulo">${titulo}</p>${html}</div>`;
const tabla = (cabeza, filas) =>
  `<div class="traza-scroll"><table class="traza"><thead><tr>${cabeza.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas
    .map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

export const TEXTOS_1 = {
  // ------------------------------------------------------------------ 1.1
  PIT: {
    leccion: `
${caja("situacion", "Situación", `<p>Estás en una esquina de una cancha de fútbol de 100 metros de largo y 64 de ancho, y quieres llegar a la esquina opuesta. Si caminas por los bordes recorres 100 + 64 = 164 metros. Si cruzas en diagonal, ¿cuánto caminas?</p>`)}
<p>El largo, el ancho y la diagonal forman un <b>triángulo rectángulo</b>, un triángulo con un ángulo de 90°. Los dos lados que forman ese ángulo se llaman <b>catetos</b>, y el lado más largo, el que queda enfrente, se llama <b>hipotenusa</b>.</p>
<h3>El teorema de Pitágoras</h3>
<p>En todo triángulo rectángulo se cumple:</p>
<p class="formula">a² + b² = c²</p>
<p>donde <i>a</i> y <i>b</i> son los catetos y <i>c</i> es la hipotenusa. Para despejar <i>c</i> se saca raíz cuadrada a los dos lados:</p>
<p class="formula">c = √(a² + b²)</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Si los catetos miden 6 y 8:</p>
<ol>
<li>Elevas cada uno al cuadrado: 6² = 36 y 8² = 64.</li>
<li>Sumas: 36 + 64 = 100.</li>
<li>Sacas la raíz: √100 = 10.</li>
</ol>
<p>La hipotenusa mide 10. Y en la cancha: √(100² + 64²) = √14096 ≈ 118,73 metros. Cruzando en diagonal te ahorras unos 45 metros.</p>`)}
<h3>Cómo funciona este curso</h3>
<p>Cada desafío tiene teoría, un enunciado y un editor donde escribes Python. Con <b>Ejecutar ejemplo</b>, tu código corre con los datos del ejemplo para que veas si va bien. Con <b>Comprobar</b>, corre una vez por cada prueba de la lista que aparece en la pestaña Desafío: el ejemplo y algunos datos más. Las pruebas son siempre las mismas, así que la respuesta correcta de cada una no cambia. Si todas dan bien, el desafío queda resuelto y se desbloquea el siguiente.</p>
<p>Al comprobar se revisan los números que imprime tu programa y su orden. Puedes acompañarlos de texto si quieres, pero no imprimas números de más.</p>
<h3>Variables</h3>
<p>Una variable es un nombre que guarda un valor. Se crea con un signo igual, y después puedes usar el nombre en vez del valor:</p>
${codigo(py`
largo = 100
ancho = 64
print(largo + ancho)   # 164
`)}
<p>En los desafíos, las variables con los datos <b>ya existen</b> cuando tu código empieza. En este se llaman <code>a</code> y <code>b</code>, y tú solo tienes que usarlas. Como en cada prueba traen otros valores, tu código tiene que calcular con los nombres, nunca con los números del ejemplo:</p>
${codigo(py`
# Bien: sirve para cualquier valor de a y b
suma = a + b
print(suma)

# Mal: solo sirve cuando a vale 3 y b vale 4
print(3 + 4)
`)}
<h3>Operaciones</h3>
<p>Python funciona como una calculadora:</p>
${codigo(py`
print(7 + 3)     # 10    suma
print(7 - 3)     # 4     resta
print(7 * 3)     # 21    multiplicación
print(7 / 2)     # 3.5   división
print(2 ** 10)   # 1024  potencia: 2 elevado a 10
print(9 ** 0.5)  # 3.0   elevar a 0.5 es sacar raíz cuadrada
`)}
<p>¿Por qué elevar a 0.5 es sacar raíz? Porque √x · √x = x, y también x<sup>0.5</sup> · x<sup>0.5</sup> = x<sup>1</sup> = x. Si prefieres, el módulo <code>math</code> trae una función para la raíz:</p>
${codigo(py`
import math
print(math.sqrt(9))   # 3.0
`)}
<h3>El orden de las operaciones</h3>
<p>Python respeta la prioridad de las matemáticas: primero las potencias, después multiplicaciones y divisiones, y al final sumas y restas. Cuando quieras otro orden, usa paréntesis:</p>
${codigo(py`
print(2 + 3 * 4)         # 14
print((2 + 3) * 4)       # 20
print(9 + 16 ** 0.5)     # 13.0  (saca la raíz solo del 16)
print((9 + 16) ** 0.5)   # 5.0   (saca la raíz de la suma)
`)}
${caja("error-comun", "Error común", `<p>En Python, <code>^</code> <b>no</b> es potencia: es otra operación, que trabaja con los bits del número. <code>3 ^ 2</code> da 1, no 9. Para elevar usa siempre <code>**</code>.</p>`)}
<p>Lo que va después de <code>#</code> es un comentario: Python lo ignora. Sirve para dejar notas en tu código.</p>`,
    enunciado: `<p>Una escalera apoyada en la pared, una rampa, la diagonal de una pantalla: muchas veces conoces dos lados de un triángulo rectángulo y necesitas el tercero. Escribe un programa que calcule la <b>hipotenusa</b> a partir de los dos catetos.</p>`,
    datos: [
      ["a", "número entero entre 1 y 200", "lo que mide el primer cateto"],
      ["b", "número entero entre 1 y 200", "lo que mide el segundo cateto"],
    ],
    salida: "Un solo número: lo que mide la hipotenusa. Basta con 2 decimales: puedes imprimir el número completo o redondearlo.",
    explicacion: `
<p>En el ejemplo, los catetos son <code>a = 3</code> y <code>b = 4</code>:</p>
<ol>
<li>3² + 4² = 9 + 16 = 25</li>
<li>√25 = 5</li>
</ol>
<p>Python escribe <code>5.0</code> porque elevar a 0.5 siempre da un número decimal. Imprimir <code>5</code> o <code>5.00</code> también cuenta como correcto.</p>`,
    cuidado: [
      "Usa las variables <code>a</code> y <code>b</code>. Si escribes 3 y 4, tu programa solo funciona en el ejemplo.",
      "La raíz se saca de la suma completa, así que necesitas paréntesis. Sin ellos, Python saca la raíz solo del último término.",
      "Para elevar se usa <code>**</code>, no <code>^</code>.",
    ],
  },

  // ------------------------------------------------------------------ 1.2
  RES: {
    leccion: `
${caja("situacion", "Situación", `<p>Una partida de un videojuego duró 5000 segundos. Dicho así cuesta imaginarlo: ¿es harto o poco? Se entiende mucho mejor si lo pasas a horas, minutos y segundos.</p>`)}
<h3>Dividir con resto</h3>
<p>Cuando repartes 17 dulces entre 5 amigos, a cada uno le tocan 3 y sobran 2. Eso es una división con resto:</p>
<p class="formula">17 = 5 · 3 + 2</p>
<p>El 3 es el <b>cociente</b> (cuántas veces cabe el 5 en el 17) y el 2 es el <b>resto</b> (lo que sobra). El resto siempre es menor que el número por el que divides: si fuera mayor, todavía cabría otra vez.</p>
<h3>En Python: // y %</h3>
${codigo(py`
print(17 // 5)   # 3     cociente (división entera)
print(17 % 5)    # 2     resto
print(17 / 5)    # 3.4   división normal, con decimales
`)}
<p>El resto aparece en muchos lugares. <code>n % 2</code> vale 0 si <code>n</code> es par y 1 si es impar. <code>n % 10</code> es la última cifra de <code>n</code>, y <code>n // 10</code> es <code>n</code> sin su última cifra:</p>
${codigo(py`
print(2026 % 10)    # 6
print(2026 // 10)   # 202
print(7 % 2)        # 1   (7 es impar)
`)}
${caja("resuelto", "Ejemplo resuelto", `
<p>¿Cuánto son 5000 segundos? Un minuto tiene 60 segundos y una hora tiene 60 · 60 = 3600.</p>
<ol>
<li>Horas completas: 5000 // 3600 = 1.</li>
<li>Segundos que sobran después de sacar esa hora: 5000 % 3600 = 1400.</li>
<li>Minutos completos en esos 1400 segundos: 1400 // 60 = 23.</li>
<li>Segundos que sobran al final: 1400 % 60 = 20.</li>
</ol>
<p>La partida duró 1 hora, 23 minutos y 20 segundos. Para comprobarlo: 1 · 3600 + 23 · 60 + 20 = 5000.</p>`)}
<h3>Guardar pasos intermedios</h3>
<p>Para no repetir cuentas, guarda los resultados intermedios en variables con nombres claros:</p>
${codigo(py`
total = 5000
horas = total // 3600
resto = total % 3600      # los segundos que quedan sin las horas
print(horas, resto)       # 1 1400
`)}
<p>Si le pasas varias cosas a <code>print()</code> separadas por comas, las imprime con un espacio entre ellas.</p>
${caja("error-comun", "Error común", `<p>Calcular los minutos como <code>total // 60</code>. Eso da el total de minutos (con 5000 segundos, 83), no los minutos que sobran después de sacar las horas (23). Los minutos se calculan con lo que <b>sobra</b> de las horas.</p>`)}`,
    enunciado: `<p>Un cronómetro solo cuenta segundos. Escribe un programa que pase esa cantidad a <b>horas, minutos y segundos</b>, como lo mostraría un reloj.</p>`,
    datos: [["segundos", "número entero entre 0 y 400000", "la cantidad total de segundos que marcó el cronómetro"]],
    salida: "Tres números enteros separados por espacios: las horas, los minutos (de 0 a 59) y los segundos (de 0 a 59). Las horas pueden pasar de 24: no hay que contar días.",
    explicacion: `
<p>En el ejemplo, <code>segundos = 3725</code>:</p>
<ol>
<li>Horas: 3725 // 3600 = 1. Sobran 3725 % 3600 = 125 segundos.</li>
<li>Minutos: 125 // 60 = 2. Sobran 125 % 60 = 5 segundos.</li>
</ol>
<p>Por eso la salida es <code>1 2 5</code>: 1 hora, 2 minutos y 5 segundos.</p>`,
    cuidado: [
      "Los minutos salen de lo que sobra después de sacar las horas, no del total de segundos.",
      "Usa <code>//</code> y <code>%</code>. La división normal <code>/</code> da decimales.",
      "Con 0 segundos la respuesta es <code>0 0 0</code>, y con 3600 es <code>1 0 0</code>.",
    ],
  },

  // ------------------------------------------------------------------ 1.3
  SUM: {
    leccion: `
${caja("situacion", "Situación", `<p>En una pirámide de cubos, el piso de arriba tiene 1 cubo, el siguiente es un cuadrado de 2 × 2 = 4 cubos, el siguiente de 3 × 3 = 9, y así hacia abajo. ¿Cuántos cubos necesitas para una pirámide de 10 pisos? ¿Y de 1000?</p>`)}
<p>Hay que sumar 1² + 2² + 3² + … hasta el último piso. Con 10 pisos todavía se puede a mano (son 385 cubos), pero con 1000 nadie quiere hacerlo. Un computador lo hace en una fracción de segundo con un <b>ciclo</b>: un bloque de código que se repite.</p>
<h3>Gauss y la suma del 1 al 100</h3>
<p>Cuenta la historia que a Gauss, con unos 9 años, su profesor le pidió sumar los números del 1 al 100 para tenerlo ocupado. Gauss respondió casi de inmediato: 5050. Se había dado cuenta de que 1 + 100, 2 + 99, 3 + 98… siempre suman 101, y que hay 50 de esos pares. Un computador no necesita el truco: suma uno por uno, muy rápido.</p>
<h3>range: una secuencia de números</h3>
<p><code>range(inicio, fin)</code> genera los números desde <code>inicio</code> hasta <b>antes</b> de <code>fin</code>. Si le das un solo número, parte desde 0:</p>
${codigo(py`
range(5)       # 0, 1, 2, 3, 4
range(1, 5)    # 1, 2, 3, 4
range(1, 6)    # 1, 2, 3, 4, 5
`)}
<p>Por eso, para recorrer del 1 al <code>n</code> incluido se escribe <code>range(1, n + 1)</code>.</p>
<h3>El ciclo for</h3>
<p>Un <code>for</code> repite un bloque para cada número del range. La variable (aquí <code>i</code>) toma un valor distinto en cada vuelta:</p>
${codigo(py`
for i in range(1, 5):
    print(i, "al cuadrado es", i ** 2)
# 1 al cuadrado es 1
# 2 al cuadrado es 4
# 3 al cuadrado es 9
# 4 al cuadrado es 16
`)}
<p>La línea del <code>for</code> termina con dos puntos <code>:</code>, y lo que se repite va corrido 4 espacios a la derecha (eso se llama <b>sangría</b>). En el editor, la tecla Tab pone los 4 espacios. Lo que vuelve a quedar pegado a la izquierda se ejecuta una sola vez, después del ciclo.</p>
<h3>Acumular</h3>
<p>Para sumar muchos números, parte con un total en 0 y súmale algo en cada vuelta:</p>
${codigo(py`
total = 0
for i in range(1, 5):
    total = total + i
print(total)   # 10
`)}
${caja("resuelto", "Ejemplo resuelto: el ciclo paso a paso", `
<p>Así cambia <code>total</code> en cada vuelta del código de arriba:</p>
${tabla(["Vuelta", "i", "total después de la vuelta"], [["1", "1", "0 + 1 = 1"], ["2", "2", "1 + 2 = 3"], ["3", "3", "3 + 3 = 6"], ["4", "4", "6 + 4 = 10"]])}
<p>Cuando el ciclo termina, <code>print(total)</code> se ejecuta una vez y muestra 10. La línea <code>total = total + i</code> también se puede escribir más corta: <code>total += i</code>.</p>`)}
${caja("error-comun", "Error común", `<p>Poner el <code>print</code> dentro del ciclo (con sangría) imprime el total en cada vuelta, no solo al final. Y poner <code>total = 0</code> dentro del ciclo lo vuelve a cero en cada vuelta, así que al final solo queda el último número.</p>`)}`,
    enunciado: `<p>Calcula cuántos cubos tiene una pirámide de <code>n</code> pisos como la de la teoría. Es decir, suma los cuadrados de todos los números del 1 al <code>n</code>:</p>
<p class="formula">1² + 2² + 3² + … + n²</p>`,
    datos: [["n", "número entero entre 1 y 3000", "la cantidad de pisos: hay que sumar los cuadrados desde 1 hasta n, incluido n"]],
    salida: "Un número entero: el resultado de la suma 1² + 2² + … + n².",
    explicacion: `
<p>En el ejemplo, <code>n = 4</code>:</p>
<p class="formula">1² + 2² + 3² + 4² = 1 + 4 + 9 + 16 = 30</p>
<p>Una pirámide de 4 pisos tiene 30 cubos, así que la salida es <code>30</code>.</p>`,
    cuidado: [
      "<code>range(1, n)</code> llega solo hasta n − 1. Para incluir <code>n</code> usa <code>range(1, n + 1)</code>.",
      "Parte el total en 0, antes del ciclo.",
      "Imprime después del ciclo, sin sangría, para que salga una sola vez.",
      "Con <code>n = 1</code> la respuesta es 1.",
    ],
  },

  // ------------------------------------------------------------------ 1.4
  DIV: {
    leccion: `
${caja("situacion", "Situación", `<p>Tienes 12 sillas y quieres ordenarlas en filas iguales, sin que sobre ninguna. Puedes hacer 1 fila de 12, 2 filas de 6, 3 de 4, 4 de 3, 6 de 2 o 12 filas de 1. Esos números, 1, 2, 3, 4, 6 y 12, son los <b>divisores</b> de 12.</p>`)}
<p>Un número <i>d</i> es divisor de <i>n</i> si la división de <i>n</i> por <i>d</i> es exacta, es decir, si no sobra nada. Con lo que viste en el desafío anterior, eso es lo mismo que pedir que el resto sea 0:</p>
${codigo(py`
print(12 % 4)   # 0   → 4 es divisor de 12
print(12 % 5)   # 2   → 5 no es divisor de 12
`)}
<h3>Decidir con if</h3>
<p><code>if</code> ejecuta un bloque solo si se cumple una condición. Con <code>else</code> puedes decir qué hacer cuando no se cumple:</p>
${codigo(py`
edad = 17
if edad >= 18:
    print("puede votar")
else:
    print("todavía no")
`)}
<p>Para comparar se usan <code>==</code> (igual), <code>!=</code> (distinto), <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code> y <code>&gt;=</code>. Ojo con la diferencia: un solo <code>=</code> guarda un valor en una variable, y dos <code>==</code> preguntan si dos cosas son iguales.</p>
<h3>Listas</h3>
<p>Una lista guarda varios valores en orden, entre corchetes. Puedes partir con una lista vacía e ir agregando valores al final con <code>append</code>:</p>
${codigo(py`
pares = []
for i in range(1, 9):
    if i % 2 == 0:
        pares.append(i)
print(pares)        # [2, 4, 6, 8]
print(*pares)       # 2 4 6 8
print(len(pares))   # 4   (cuántos elementos tiene)
`)}
<p>El asterisco de <code>print(*lista)</code> imprime los elementos separados por espacios, sin corchetes. Fíjate también en la sangría: el <code>append</code> está dentro del <code>if</code>, que a su vez está dentro del <code>for</code>.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Para encontrar los divisores de 12, pruebo cada número del 1 al 12 y miro el resto:</p>
${tabla(["d", "12 % d", "¿Divisor?"], [["1", "0", "sí"], ["2", "0", "sí"], ["3", "0", "sí"], ["4", "0", "sí"], ["5", "2", "no"], ["6", "0", "sí"], ["7", "5", "no"], ["8", "4", "no"], ["9", "3", "no"], ["10", "2", "no"], ["11", "1", "no"], ["12", "0", "sí"]])}
<p>Los divisores de 12 son 1, 2, 3, 4, 6 y 12.</p>`)}
${caja("error-comun", "Error común", `<p>Escribir <code>range(1, n)</code>: el propio <code>n</code> queda fuera, y siempre es divisor de sí mismo.</p>`)}`,
    enunciado: `<p>Escribe un programa que encuentre <b>todos los divisores</b> de un número, como las formas de ordenar las sillas de la teoría.</p>`,
    datos: [["n", "número entero entre 2 y 20000", "el número cuyos divisores tienes que encontrar"]],
    salida: "Todos los divisores de n, de menor a mayor, separados por espacios (o uno por línea). Incluye el 1 y el propio n.",
    explicacion: `
<p>En el ejemplo, <code>n = 28</code>. Al probar del 1 al 28, las divisiones exactas son las de 1, 2, 4, 7, 14 y 28. Por ejemplo, 28 % 7 = 0, pero 28 % 5 = 3.</p>
<p>Por eso la salida es <code>1 2 4 7 14 28</code>.</p>`,
    cuidado: [
      "El 1 y el propio <code>n</code> siempre son divisores: no te los saltes.",
      "Para llegar hasta <code>n</code>, el range tiene que ir hasta <code>n + 1</code>.",
      "Si <code>n</code> es primo, como 7919, sus únicos divisores son 1 y él mismo.",
    ],
  },

  // ------------------------------------------------------------------ 1.5
  MED: {
    leccion: `
${caja("situacion", "Situación", `<p>Cinco personas trabajan en una empresa. Cuatro ganan 500, 550, 600 y 700 mil pesos al mes, y el dueño gana 10 millones. Si alguien pregunta "¿cuánto se gana en promedio ahí?", la respuesta es 2,47 millones… aunque cuatro de las cinco personas ganan 700 mil o menos.</p>`)}
<p>Hay dos formas comunes de resumir un grupo de datos con un solo número:</p>
<ul>
<li>La <b>media</b>, o promedio: sumas todos los datos y divides por la cantidad.</li>
<li>La <b>mediana</b>: ordenas los datos y tomas el del medio. La mitad de los datos queda por debajo y la otra mitad por encima.</li>
</ul>
<p>En la empresa, la media es (500 + 550 + 600 + 700 + 10000) / 5 = 2470 mil, pero la mediana es 600 mil, que representa mucho mejor lo que gana la mayoría. La media se deja arrastrar por los valores extremos; la mediana casi no.</p>
<h3>Cantidad par de datos</h3>
<p>Si hay una cantidad impar de datos, hay uno justo al medio. Si es par, hay dos en el medio, y la mediana es el promedio de esos dos:</p>
${codigo(py`
impar:  2  5 [7] 8  9          mediana = 7
par:    1  3 [3  4] 7  10      mediana = (3 + 4) / 2 = 3.5
`)}
<h3>Herramientas para listas</h3>
${codigo(py`
datos = [7, 1, 3]
print(len(datos))      # 3          cantidad de elementos
print(sum(datos))      # 11         suma de todos
print(sorted(datos))   # [1, 3, 7]  una copia ordenada
print(datos[0])        # 7          el primero (se cuenta desde 0)
print(datos[-1])       # 3          el último
`)}
<h3>Encontrar el centro</h3>
<p>Las posiciones de una lista parten en 0. En una lista ordenada de largo <code>n</code>:</p>
<ul>
<li>si <code>n</code> es impar, el del medio está en la posición <code>n // 2</code>. Con 5 datos, es la posición 2, que es el tercero;</li>
<li>si <code>n</code> es par, los dos del medio están en las posiciones <code>n // 2 - 1</code> y <code>n // 2</code>. Con 6 datos, son las posiciones 2 y 3.</li>
</ul>
<p>Para saber si <code>n</code> es par o impar, usa el resto: <code>n % 2 == 0</code> significa par.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Datos: 9, 2, 8, 5, 7.</p>
<ol>
<li>Media: la suma es 31 y hay 5 datos, así que 31 / 5 = 6.2.</li>
<li>Ordenados: 2, 5, 7, 8, 9. Como 5 es impar, el del medio está en la posición 5 // 2 = 2, que es el 7.</li>
</ol>
<p>Media 6.2, mediana 7.</p>`)}
${caja("error-comun", "Error común", `<p>Tomar el del medio sin ordenar primero. En [9, 2, 8, 5, 7], el que está en la posición 2 es el 8, pero la mediana es 7.</p>`)}`,
    enunciado: `<p>Te dan los puntajes que sacó un grupo de personas en una prueba. Calcula su <b>media</b> y su <b>mediana</b>.</p>`,
    datos: [["datos", "lista de entre 4 y 21 números enteros, cada uno entre 0 y 100", "los puntajes, en cualquier orden y con posibles repetidos. La cantidad puede ser par o impar"]],
    salida: "Dos números separados por un espacio: primero la media y después la mediana. Basta con 2 decimales.",
    explicacion: `
<p>En el ejemplo, <code>datos = [7, 1, 3, 10, 4, 3]</code>:</p>
<ol>
<li>Media: la suma es 28 y hay 6 datos, así que 28 / 6 = 4.666…</li>
<li>Mediana: ordenados quedan 1, 3, 3, 4, 7, 10. Como 6 es par, los del medio son el 3 y el 4 (posiciones 2 y 3), y la mediana es (3 + 4) / 2 = 3.5.</li>
</ol>
<p>La salida es <code>4.666666666666667 3.5</code>. También vale <code>4.67 3.5</code>.</p>`,
    cuidado: [
      "Ordena antes de buscar el del medio: <code>sorted(datos)</code> te da una copia ordenada.",
      "La cantidad de datos puede ser par o impar: tu código tiene que funcionar en los dos casos.",
      "Imprime primero la media y después la mediana.",
    ],
  },

  // ------------------------------------------------------------------ 1.6
  PRI: {
    leccion: `
${caja("situacion", "Situación", `<p>En Norteamérica hay cigarras que pasan 13 o 17 años bajo tierra y después salen todas juntas. Una de las explicaciones que se proponen es que 13 y 17 son números primos: así sus apariciones casi nunca coinciden con los ciclos de los animales que se las comen.</p>`)}
<p>Un número es <b>primo</b> si es mayor que 1 y sus únicos divisores son el 1 y él mismo. Los primeros son 2, 3, 5, 7, 11, 13, 17, 19, 23… El 1 no se considera primo, y el 2 es el único primo par.</p>
<h3>Cómo saber si un número es primo</h3>
<p>La forma directa es probar si algún número entre 2 y n − 1 divide a n. Si ninguno lo divide, n es primo.</p>
<p>Pero hay un atajo: si n = d · e, uno de los dos factores tiene que ser como máximo √n, porque si los dos fueran más grandes, el producto se pasaría de n. Así que basta con probar los divisores hasta la raíz de n.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p><b>¿Es primo 91?</b> Su raíz es 9,5…, así que pruebo del 2 al 9:</p>
${tabla(["d", "2", "3", "4", "5", "6", "7"], [["91 % d", "1", "1", "3", "1", "1", "0"]])}
<p>El 7 lo divide (91 = 7 · 13), así que 91 no es primo. Apenas encuentro un divisor puedo dejar de buscar.</p>
<p><b>¿Es primo 97?</b> Su raíz es 9,8…, pruebo del 2 al 9 y ningún resto da 0. Es primo.</p>`)}
<h3>Funciones</h3>
<p>Con <code>def</code> creas tu propia función: un pedazo de código con nombre que recibe valores (parámetros) y con <code>return</code> devuelve un resultado:</p>
${codigo(py`
def cuadrado(x):
    return x * x

print(cuadrado(5))    # 25
print(cuadrado(12))   # 144
`)}
<p>Una función puede tener varios <code>return</code>. Apenas llega a uno, termina y devuelve ese valor. Eso sirve para responder "sí" apenas encuentras lo que buscas:</p>
${codigo(py`
def tiene_divisor_chico(n):
    for d in range(2, 5):
        if n % d == 0:
            return True    # encontré uno: termino aquí
    return False           # revisé todos y ninguno sirvió

print(tiene_divisor_chico(15))   # True  (lo divide el 3)
print(tiene_divisor_chico(49))   # False (ni 2, ni 3, ni 4)
`)}
<p><code>True</code> y <code>False</code> son los valores de verdad de Python, y se pueden usar directo en un <code>if</code>: <code>if tiene_divisor_chico(x):</code>.</p>
<h3>La raíz como límite del range</h3>
<p><code>int()</code> convierte un número a entero cortando los decimales. Con eso armas el range hasta la raíz:</p>
${codigo(py`
n = 49
print(n ** 0.5)                              # 7.0
print(int(n ** 0.5))                         # 7
print(list(range(2, int(n ** 0.5) + 1)))     # [2, 3, 4, 5, 6, 7]
`)}
${caja("error-comun", "Error común", `<p>Olvidar el <code>+ 1</code>. <code>range(2, int(n ** 0.5))</code> se detiene antes de la raíz: para 49 probaría del 2 al 6, no encontraría al 7 y diría que 49 es primo.</p>`)}`,
    enunciado: `<p>Te dan una lista de números. Escribe una función que decida si un número es primo y úsala para quedarte solo con los <b>primos</b> de la lista.</p>`,
    datos: [["numeros", "lista de hasta 25 números enteros, cada uno entre 1 y 10000", "los números que tienes que revisar. Puede incluir el 1 y números repetidos"]],
    salida: "Los números de la lista que son primos, en el mismo orden en que aparecen, separados por espacios.",
    explicacion: `
<p>En el ejemplo, <code>numeros = [2, 15, 17, 1, 91, 97, 100]</code>:</p>
<ul>
<li>2: primo (el único primo par).</li>
<li>15 = 3 · 5: no es primo.</li>
<li>17: primo.</li>
<li>1: no es primo, por definición.</li>
<li>91 = 7 · 13: no es primo.</li>
<li>97: primo.</li>
<li>100 = 2 · 50: no es primo.</li>
</ul>
<p>La salida es <code>2 17 97</code>.</p>`,
    cuidado: [
      "El 1 no es primo: tu función tiene que devolver <code>False</code> para él.",
      "Incluye la raíz en el range (con <code>+ 1</code>): 49 = 7 · 7 no es primo.",
      "El <code>return True</code> va después del <code>for</code>, cuando ya revisaste todos los divisores.",
    ],
  },
};
