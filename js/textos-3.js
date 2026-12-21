// Textos de la unidad 3: Algoritmos clásicos.

const py = String.raw;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const codigo = (s) => `<pre class="code">${esc(s.replace(/^\n+/, "").trimEnd())}</pre>`;
const caja = (tipo, titulo, html) => `<div class="caja ${tipo}"><p class="caja-titulo">${titulo}</p>${html}</div>`;
const tabla = (cabeza, filas) =>
  `<div class="traza-scroll"><table class="traza"><thead><tr>${cabeza.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas
    .map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

export const TEXTOS_3 = {
  // ------------------------------------------------------------------ 3.1
  ORD: {
    leccion: `
${caja("situacion", "Situación", `<p>Te reparten cartas y quieres ordenarlas en la mano de menor a mayor. Una forma muy simple: miras las dos primeras y, si están al revés, las cambias de lugar; después miras la segunda y la tercera, y así hasta el final. Si en una pasada completa no tuviste que cambiar nada, ya están ordenadas.</p>`)}
<p>Ordenar es de las tareas más comunes de un computador: los resultados de una búsqueda, los mensajes por fecha, una tabla de puntajes. Python lo hace con <code>sorted()</code>, pero vale la pena saber cómo se hace por dentro. El método de la situación se llama <b>ordenamiento de burbuja</b>, porque en cada pasada el número más grande "sube" hasta el final, como una burbuja.</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>Ordenar las cartas 4, 2, 3, 1:</p>
${tabla(["Pasada", "Comparo", "¿Cambio?", "Queda"], [["1", "4 y 2", "sí", "2 4 3 1"], ["1", "4 y 3", "sí", "2 3 4 1"], ["1", "4 y 1", "sí", "2 3 1 4"], ["2", "2 y 3", "no", "2 3 1 4"], ["2", "3 y 1", "sí", "2 1 3 4"], ["2", "3 y 4", "no", "2 1 3 4"], ["3", "2 y 1", "sí", "1 2 3 4"], ["3", "2 y 3, 3 y 4", "no", "1 2 3 4"], ["4", "todos los pares", "no", "1 2 3 4: terminé"]])}
<p>Fueron 5 intercambios. Fíjate en que después de la pasada 1 el 4 ya quedó al final, y después de la 2 el 3 quedó en su lugar.</p>`)}
<h3>Recorrer pares de vecinos</h3>
<p>En una lista de largo <i>L</i>, los pares de vecinos son <code>lista[i]</code> y <code>lista[i + 1]</code> para <code>i</code> desde 0 hasta <i>L</i> − 2. Por eso el range es <code>range(len(lista) - 1)</code>: si llegara a <i>L</i> − 1, <code>lista[i + 1]</code> se saldría de la lista.</p>
<h3>Intercambiar dos elementos</h3>
<p>Igual que en Euclides, la asignación doble calcula primero todo lo de la derecha, así que sirve para intercambiar sin perder nada:</p>
${codigo(py`
cartas = [4, 2, 3, 1]
cartas[0], cartas[1] = cartas[1], cartas[0]
print(cartas)   # [2, 4, 3, 1]
`)}
<h3>Repetir hasta que no haya cambios</h3>
<p>No sabes cuántas pasadas vas a necesitar, así que usa un <code>while</code> y una variable que recuerde si en la pasada hubo algún cambio. Esa variable vale <code>True</code> o <code>False</code>, y a ese tipo de variable se le suele llamar <b>bandera</b>:</p>
${codigo(py`
hubo_cambio = True
while hubo_cambio:
    hubo_cambio = False            # parto suponiendo que no habrá cambios
    for i in range(len(lista) - 1):
        if lista[i] > lista[i + 1]:
            ...                    # intercambiar y anotar que hubo cambio
`)}
${caja("error-comun", "Error común", `<p>Intercambiar en dos líneas separadas:</p>
${codigo(py`
lista[i] = lista[i + 1]
lista[i + 1] = lista[i]   # lista[i] ya cambió: los dos quedan iguales
`)}
<p>Con [4, 2], eso deja [2, 2] y el 4 se pierde. Usa la asignación doble.</p>`)}`,
    enunciado: `<p>Ordena una lista de menor a mayor con el <b>ordenamiento de burbuja</b>, sin usar <code>sort()</code> ni <code>sorted()</code>, y cuenta cuántos intercambios hiciste.</p>`,
    datos: [["lista", "lista de entre 5 y 60 números enteros, cada uno entre 0 y 999", "los números que hay que ordenar. Puede tener repetidos, o venir ya ordenada"]],
    salida: "Dos líneas. En la primera, cuántos intercambios hiciste. En la segunda, la lista ordenada, con los números separados por espacios.",
    explicacion: `
<p>En el ejemplo, <code>lista = [5, 1, 4, 2, 8]</code>:</p>
<ul>
<li>Pasada 1: 5 y 1 se cambian, 5 y 4 se cambian, 5 y 2 se cambian, y 5 y 8 quedan igual. Van 3 intercambios y la lista queda [1, 4, 2, 5, 8].</li>
<li>Pasada 2: 4 y 2 se cambian. Van 4 intercambios y la lista queda [1, 2, 4, 5, 8].</li>
<li>Pasada 3: no hay cambios, así que termina.</li>
</ul>
<p>La salida es <code>4</code> en la primera línea y <code>1 2 4 5 8</code> en la segunda.</p>`,
    cuidado: [
      "Cuenta solo los intercambios que de verdad haces, no todas las comparaciones.",
      "Si dos números son iguales, no los cambies: compara con <code>&gt;</code>, no con <code>&gt;=</code>. Si no, el ciclo nunca termina.",
      "Si la lista ya viene ordenada, la respuesta tiene 0 intercambios.",
      "El range de los pares es <code>range(len(lista) - 1)</code>.",
    ],
  },

  // ------------------------------------------------------------------ 3.2
  BIS: {
    leccion: `
${caja("situacion", "Situación", `<p>Un amigo piensa un número del 1 al 100 y tú tienes que adivinarlo. Solo te puede responder "más alto" o "más bajo". Si siempre dices el número del medio de lo que queda posible (50, después 25 o 75, …), en cada pregunta descartas la mitad de las opciones, y nunca necesitas más de 7 preguntas, porque 2⁷ = 128 ya es más que 100.</p>`)}
<p>La misma idea sirve para calcular cosas que no sabes calcular directamente, como √2. Se llama <b>método de bisección</b>.</p>
<h3>La idea</h3>
<p>Buscamos el <i>x</i> tal que <i>x</i>² = 2. Sabemos que está entre 1 y 2, porque 1² = 1 es menor que 2 y 2² = 4 es mayor. Ese intervalo [1, 2] es el "rango de números posibles" del juego.</p>
<ol>
<li>Prueba el punto medio del intervalo.</li>
<li>Si su cuadrado es menor que 2, la raíz está más arriba: el medio pasa a ser el nuevo límite de abajo.</li>
<li>Si no, la raíz está más abajo: el medio pasa a ser el nuevo límite de arriba.</li>
<li>Repite hasta que el intervalo sea tan chico como la precisión que necesitas.</li>
</ol>
${caja("resuelto", "Ejemplo resuelto: √2", `
<p>Si <code>medio²</code> se pasa de 2, el medio pasa a ser <code>alto</code>; si se queda corto, pasa a ser <code>bajo</code>.</p>
${tabla(["Intervalo", "medio", "medio²", "¿Se pasa?"], [["1 a 2", "1.5", "2.25", "sí"], ["1 a 1.5", "1.25", "1.5625", "no"], ["1.25 a 1.5", "1.375", "1.8906…", "no"], ["1.375 a 1.5", "1.4375", "2.0664…", "sí"], ["1.375 a 1.4375", "1.40625", "1.9775…", "no"]])}
<p>Después de 5 vueltas ya sabes que √2 está entre 1.40625 y 1.4375. El valor real es 1.41421…</p>`)}
<h3>¿Cuántas vueltas?</h3>
<p>Cada vuelta parte el intervalo por la mitad. Partiendo de un intervalo de largo 1, después de 20 vueltas mide menos de una millonésima (2²⁰ ≈ 1.000.000). Aunque partas de un intervalo de largo un millón, bastan unas 40 vueltas. En código, se repite mientras el intervalo sea más largo que la precisión:</p>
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
<h3>¿Dónde empezar a buscar?</h3>
<p>El intervalo inicial tiene que contener la raíz con seguridad. Si <i>k</i> ≥ 1, la raíz de <i>k</i> está entre 0 y <i>k</i>: por ejemplo, √9 = 3 está entre 0 y 9. Pero si <i>k</i> es menor que 1 pasa algo curioso: la raíz es <b>mayor</b> que <i>k</i>. √0.25 = 0.5, que es más que 0.25. En ese caso la raíz está entre 0 y 1. Un intervalo que sirve para los dos casos es [0, max(1, k)].</p>
<p>Esta forma de pensar funciona porque <i>x</i>² − <i>k</i> es negativo en un extremo del intervalo y positivo en el otro, así que en algún punto entre ellos vale 0. Eso es el <b>teorema del valor intermedio</b>, y con la misma idea se pueden resolver casi todas las ecuaciones.</p>
${caja("error-comun", "Error común", `<p>Empezar con <code>bajo, alto = 0, k</code>. Para <code>k = 0.25</code> el intervalo es [0, 0.25] y la raíz, 0.5, no está adentro: el programa termina con un número cercano a 0.25, que está mal.</p>`)}`,
    enunciado: `<p>Calcula la <b>raíz cuadrada</b> de un número con el método de bisección. La gracia es hacerlo tú, así que no uses <code>** 0.5</code> ni <code>math.sqrt</code>.</p>`,
    datos: [["k", "número entre 0.001 y 1.000.000. Casi siempre es un entero, pero a veces es un decimal como 0.25", "el número cuya raíz cuadrada tienes que encontrar"]],
    salida: "Un número: la raíz cuadrada de k, con un error menor que 0.0001 (al menos 4 decimales correctos).",
    explicacion: `
<p>En el ejemplo, <code>k = 2</code>. Es el mismo cálculo de la tabla de la teoría, pero sin detenerse a las 5 vueltas: después de unas 20, el intervalo mide menos de una millonésima y ambos extremos valen 1.41421…</p>
<p>La salida esperada es <code>1.4142135623730951</code>. Cualquier número que se aleje menos de 0.0001 de ese valor cuenta como correcto: <code>1.41421</code> sirve, pero <code>1.41</code> no.</p>`,
    cuidado: [
      "Si <code>k</code> es menor que 1, la raíz es mayor que <code>k</code>: el intervalo [0, k] no la contiene.",
      "Con <code>k = 1</code>, la respuesta es 1, y con <code>k = 1000000</code> es 1000.",
      "Repite hasta que el intervalo mida menos de 0.000001, así te sobra precisión.",
    ],
  },

  // ------------------------------------------------------------------ 3.3
  TRA: {
    leccion: `
${caja("situacion", "Situación", `<p>Un auto parte detenido y acelera. Cada 10 segundos anotas lo que marca su velocímetro: 0, 10, 16 y 20 metros por segundo. ¿Cuántos metros avanzó en esos 30 segundos?</p>`)}
<p>Si la velocidad fuera siempre la misma, bastaría con multiplicar: distancia = velocidad · tiempo. Eso es el área de un rectángulo en el gráfico de velocidad. Cuando la velocidad cambia, la distancia sigue siendo el <b>área bajo la curva</b> de la velocidad. En matemáticas, esa área se llama <b>integral</b>.</p>
<h3>El método de los trapecios</h3>
<p>Si solo conoces algunos puntos de la curva, puedes unir cada punto con el siguiente mediante una línea recta. Debajo de cada tramo queda un trapecio, y su área es fácil de calcular:</p>
<p class="formula">área de un trapecio = ancho · (altura izquierda + altura derecha) / 2</p>
${caja("resuelto", "Ejemplo resuelto", `
<p>En el auto, cada tramo mide 10 segundos de ancho:</p>
${tabla(["Tramo", "Velocidades", "Área del trapecio"], [["0 a 10 s", "0 y 10", "10 · (0 + 10) / 2 = 50"], ["10 a 20 s", "10 y 16", "10 · (10 + 16) / 2 = 130"], ["20 a 30 s", "16 y 20", "10 · (16 + 20) / 2 = 180"]])}
<p>En total, el auto avanzó unos 50 + 130 + 180 = 360 metros.</p>`)}
<h3>Una sola fórmula</h3>
<p>Si divides el intervalo de <i>a</i> a <i>b</i> en <i>n</i> tramos, cada uno mide <i>h</i> = (<i>b</i> − <i>a</i>) / <i>n</i>, y los puntos de corte son <i>a</i>, <i>a</i> + <i>h</i>, <i>a</i> + 2<i>h</i>, … hasta <i>b</i>. Al sumar todos los trapecios, cada punto interior aparece en dos trapecios (una vez como lado derecho y otra como izquierdo), y los extremos aparecen en uno solo. Por eso:</p>
<p class="formula">área ≈ h · ( f(a)/2 + f(a+h) + f(a+2h) + … + f(b−h) + f(b)/2 )</p>
<p>Con el auto: 10 · (0/2 + 10 + 16 + 20/2) = 10 · 36 = 360. El mismo resultado.</p>
<p>Mientras más tramos uses, más se parecen los trapecios a la curva y mejor es la aproximación.</p>
<h3>Polinomios como listas</h3>
<p>En el desafío la curva es un polinomio, guardado como la lista de sus coeficientes, empezando por el término constante. Por ejemplo, <code>[1, 0, 3]</code> es 1 + 0·x + 3x², y <code>[0, 0, 1]</code> es x². La plantilla ya trae la función que lo evalúa:</p>
${codigo(py`
coef = [1, 0, 3]

def f(x):
    total = 0
    for i in range(len(coef)):
        total += coef[i] * x ** i
    return total

print(f(2))   # 13, porque 1 + 0·2 + 3·4 = 13
`)}
${caja("error-comun", "Error común", `<p>Sumar todos los puntos completos, con <code>range(n + 1)</code>, olvidando que los extremos van divididos por 2. Con el auto daría 10 · 46 = 460 metros en vez de 360. Los puntos interiores son los de <code>range(1, n)</code>.</p>`)}`,
    enunciado: `<p>Aproxima el <b>área bajo la curva</b> de un polinomio entre dos valores de <i>x</i> usando el método de los trapecios.</p>`,
    datos: [
      ["coef", "lista de 1 a 4 números enteros, cada uno entre −5 y 5", "los coeficientes del polinomio, empezando por el término constante"],
      ["a", "número entero entre −3 y 1", "dónde empieza el intervalo"],
      ["b", "número entero mayor que a (a lo más 5 unidades más)", "dónde termina el intervalo"],
      ["n", "número entero entre 1 y 300", "en cuántos trapecios hay que dividir el intervalo"],
    ],
    salida: "Un número: el área aproximada que da el método de los trapecios con exactamente n trapecios. Basta con 2 decimales. Si la curva queda bajo el eje x, el área cuenta como negativa.",
    explicacion: `
<p>En el ejemplo, <code>coef = [0, 0, 1]</code> (la curva es x²), <code>a = 0</code>, <code>b = 1</code> y <code>n = 4</code>. Entonces h = (1 − 0) / 4 = 0.25:</p>
${tabla(["x", "0", "0.25", "0.5", "0.75", "1"], [["f(x) = x²", "0", "0.0625", "0.25", "0.5625", "1"]])}
<p class="formula">0.25 · (0/2 + 0.0625 + 0.25 + 0.5625 + 1/2) = 0.25 · 1.375 = 0.34375</p>
<p>La salida es <code>0.34375</code>. El área exacta es 1/3 = 0.333…: con solo 4 trapecios ya está bastante cerca.</p>`,
    cuidado: [
      "Los extremos <code>f(a)</code> y <code>f(b)</code> van divididos por 2.",
      "Los puntos interiores son <code>a + i * h</code> con <code>i</code> en <code>range(1, n)</code>. Si <code>n = 1</code>, no hay ninguno.",
      "Usa exactamente <code>n</code> trapecios: con más, el resultado se acerca al área exacta y ya no coincide con el que se pide.",
    ],
  },

  // ------------------------------------------------------------------ 3.4
  MAT: {
    leccion: `
${caja("situacion", "Situación", `<p>Una tienda vende poleras y polerones. El lunes vendió 2 poleras y 1 polerón; el martes, 4 poleras y 3 polerones. Cada polera se vende a $5.000 y le cuesta $3.000 a la tienda; cada polerón se vende a $12.000 y cuesta $7.000. ¿Cuánto entró y cuánto se gastó cada día?</p>`)}
<p>Una <b>matriz</b> es una tabla de números. La situación tiene dos tablas:</p>
${codigo(py`
ventas (A)          poleras  polerones        precios (B)    venta    costo
lunes                  2         1            polera          5000     3000
martes                 4         3            polerón        12000     7000
`)}
<p>Lo que entró el lunes es 2 · 5000 + 1 · 12000 = 22000: la fila del lunes de A, multiplicada elemento a elemento por la columna "venta" de B, y sumada. Así funciona la <b>multiplicación de matrices</b>: cada casilla del resultado combina una fila de la primera matriz con una columna de la segunda.</p>
<p class="formula">C[i][j] = A[i][0]·B[0][j] + A[i][1]·B[1][j] + … + A[i][n−1]·B[n−1][j]</p>
${caja("resuelto", "Ejemplo resuelto", `
${tabla(["Casilla", "Fila de A · columna de B", "Resultado"], [["lunes, venta", "2 · 5000 + 1 · 12000", "22000"], ["lunes, costo", "2 · 3000 + 1 · 7000", "13000"], ["martes, venta", "4 · 5000 + 3 · 12000", "56000"], ["martes, costo", "4 · 3000 + 3 · 7000", "33000"]])}
<p>El lunes entraron $22.000 y se gastaron $13.000; el martes, $56.000 y $33.000.</p>`)}
<h3>Las medidas tienen que calzar</h3>
<p>Si A tiene <i>m</i> filas y <i>n</i> columnas, B tiene que tener <i>n</i> filas (una por cada columna de A, como los productos en la situación). Si B tiene <i>p</i> columnas, el resultado tiene <i>m</i> filas y <i>p</i> columnas. Las matrices no tienen que ser cuadradas: una de 1 × 5 por una de 5 × 1 da una de 1 × 1.</p>
<h3>Matrices en Python</h3>
<p>Una matriz es una lista de filas, y cada fila es una lista. <code>A[i][j]</code> es el número de la fila <code>i</code> y la columna <code>j</code>, contando desde 0:</p>
${codigo(py`
A = [[2, 1], [4, 3]]
print(A[1][0])            # 4   (fila 1, columna 0)
print(len(A), len(A[0]))  # 2 2   (filas, columnas)

C = [[0] * 3 for _ in range(2)]
print(C)                  # [[0, 0, 0], [0, 0, 0]]
`)}
<p>Para llenar el resultado necesitas tres ciclos, uno dentro del otro: uno recorre las filas <code>i</code>, otro las columnas <code>j</code>, y el de más adentro recorre <code>k</code> para sumar los productos <code>A[i][k] * B[k][j]</code>.</p>
<p>Para imprimir una matriz con una fila por línea: <code>for fila in C: print(*fila)</code>.</p>
${caja("error-comun", "Error común", `<p>Crear el resultado con <code>[[0] * p] * m</code>. Eso no crea <i>m</i> filas distintas, sino la misma fila repetida <i>m</i> veces: al cambiar una casilla cambian todas las filas. Usa <code>[[0] * p for _ in range(m)]</code>, como en la plantilla.</p>`)}`,
    enunciado: `<p>Multiplica dos <b>matrices</b>, <code>A</code> y <code>B</code>, como en la tienda de la teoría.</p>`,
    datos: [
      ["A", "matriz de 1 a 5 filas y de 1 a 5 columnas, con enteros entre −9 y 9", "la primera matriz (una lista de filas)"],
      ["B", "matriz con tantas filas como columnas tiene A, y de 1 a 5 columnas", "la segunda matriz"],
    ],
    salida: "La matriz A · B: una fila por línea, con los números separados por espacios.",
    explicacion: `
<p>En el ejemplo, <code>A = [[1, 2], [3, 4]]</code> y <code>B = [[5, 6], [7, 8]]</code>:</p>
${codigo(py`
| 1 2 |   | 5 6 |   | 1·5 + 2·7   1·6 + 2·8 |   | 19 22 |
| 3 4 | · | 7 8 | = | 3·5 + 4·7   3·6 + 4·8 | = | 43 50 |
`)}
<p>La salida es <code>19 22</code> en la primera línea y <code>43 50</code> en la segunda.</p>`,
    cuidado: [
      "Las matrices pueden no ser cuadradas: usa <code>len(A)</code>, <code>len(B)</code> y <code>len(B[0])</code> para las medidas, como en la plantilla.",
      "El ciclo de más adentro recorre las columnas de A, que son las filas de B.",
      "Puede haber números negativos.",
    ],
  },

  // ------------------------------------------------------------------ 3.5
  HAN: {
    leccion: `
${caja("situacion", "Situación", `<p>Un juego de 1883: hay tres palos y varios discos de distintos tamaños apilados en el palo 1, del más grande abajo al más chico arriba. Hay que pasarlos todos al palo 3 con dos reglas: se mueve un disco a la vez, y nunca se puede poner un disco sobre otro más chico.</p>`)}
<p>Con 1 disco es trivial y con 2 todavía es fácil, pero con 5 o 6 discos es difícil no perderse. El truco es no pensar en todos los movimientos, sino solo en el <b>disco más grande</b>.</p>
<h3>La idea recursiva</h3>
<p>Para mover el disco grande del palo 1 al 3, el palo 3 tiene que estar vacío y todos los demás discos tienen que estar encima de otro palo: el 2. Entonces, para mover <i>n</i> discos del 1 al 3:</p>
<ol>
<li>Mueve los <i>n</i> − 1 discos de arriba del palo 1 al 2, usando el 3 de apoyo.</li>
<li>Mueve el disco grande del 1 al 3.</li>
<li>Mueve los <i>n</i> − 1 discos del palo 2 al 3, usando el 1 de apoyo.</li>
</ol>
<p>Los pasos 1 y 3 son el mismo problema, pero con un disco menos. Y ese se resuelve igual, con uno menos todavía, hasta llegar a 0 discos, donde no hay nada que hacer.</p>
${caja("resuelto", "Ejemplo resuelto: 3 discos", `
${tabla(["Movimiento", "De → a", "Qué está pasando"], [["1", "1 → 3", "paso 1: mover los 2 discos de arriba al palo 2…"], ["2", "1 → 2", "…"], ["3", "3 → 2", "…listo: el palo 2 tiene los 2 discos chicos"], ["4", "1 → 3", "paso 2: el disco grande va al palo 3"], ["5", "2 → 1", "paso 3: mover los 2 discos chicos al palo 3…"], ["6", "2 → 3", "…"], ["7", "1 → 3", "…listo: todos los discos están en el palo 3"]])}
<p>Mover 3 discos toma 7 movimientos: 3 para mover 2 discos, 1 para el grande, y otros 3 para los 2 discos. Con 4 discos serían 7 + 1 + 7 = 15. En general, se necesitan 2ⁿ − 1 movimientos.</p>`)}
<h3>Funciones recursivas</h3>
<p>Una función que se llama a sí misma con un problema más chico es <b>recursiva</b>. Siempre necesita un <b>caso base</b>: un caso tan simple que se responde sin volver a llamarse. Sin él, la función se llamaría a sí misma para siempre.</p>
${codigo(py`
def cuenta_regresiva(n):
    if n == 0:            # caso base
        print("¡despegue!")
        return
    print(n)
    cuenta_regresiva(n - 1)

cuenta_regresiva(3)   # 3, 2, 1, ¡despegue!
`)}
<p>En Hanói, la función recibe cuántos discos mover y tres palos: de dónde salen (<code>origen</code>), adónde van (<code>destino</code>) y cuál queda libre (<code>apoyo</code>). En las llamadas para los <i>n</i> − 1 discos, los papeles de los palos cambian: en el paso 1, el destino es el palo de apoyo.</p>
${caja("error-comun", "Error común", `<p>Olvidar el caso base. La función se llama con −1 discos, −2, −3… hasta que Python se detiene con un <code>RecursionError</code>.</p>`)}`,
    enunciado: `<p>Escribe una función recursiva que muestre todos los movimientos para resolver las <b>torres de Hanói</b>, pasando los discos del palo 1 al palo 3.</p>`,
    datos: [["n", "número entero entre 1 y 8", "cuántos discos hay en el palo 1 al empezar"]],
    salida: "Los 2ⁿ − 1 movimientos, uno por línea. Cada línea tiene dos números separados por un espacio: el palo de donde sale el disco y el palo adonde va.",
    explicacion: `
<p>En el ejemplo, <code>n = 2</code>. Siguiendo los tres pasos:</p>
<ol>
<li>El disco chico va del palo 1 al 2 (para dejar libre el grande): <code>1 2</code>.</li>
<li>El disco grande va del 1 al 3: <code>1 3</code>.</li>
<li>El disco chico va del 2 al 3, encima del grande: <code>2 3</code>.</li>
</ol>
<p>La salida son esas 3 líneas, en ese orden.</p>`,
    cuidado: [
      "El caso base es cuando no quedan discos: ahí la función no hace nada.",
      "En la primera llamada recursiva el destino es el palo de apoyo, y en la segunda el origen es el palo de apoyo.",
      "Con <code>n = 1</code> la respuesta es un solo movimiento: <code>1 3</code>.",
    ],
  },

  // ------------------------------------------------------------------ 3.6
  MON: {
    leccion: `
${caja("situacion", "Situación", `<p>En una caja tienes que dar $20 de vuelto y tienes monedas de $1, $5 y $10, todas las que quieras. ¿De cuántas formas distintas puedes hacerlo? Por ejemplo, 10 + 10, o 10 + 5 + 5, o veinte monedas de 1… Son 9 formas, y contarlas a mano ya cuesta. Con $1.000 y más tipos de monedas, es imposible.</p>`)}
<h3>Programación dinámica</h3>
<p>La idea es resolver primero los problemas chicos, guardar sus respuestas en una lista, y usarlas para resolver los grandes. Sea <code>formas[x]</code> la cantidad de maneras de juntar <i>x</i> pesos:</p>
<ul>
<li><code>formas[0] = 1</code>: hay exactamente una forma de juntar 0 pesos, que es no usar ninguna moneda.</li>
<li>Se agregan los tipos de moneda de a uno. Al agregar la moneda <i>c</i>, cada forma de juntar <i>x</i> − <i>c</i> se convierte en una forma nueva de juntar <i>x</i>: le pones una moneda <i>c</i> encima.</li>
</ul>
<p>Eso da una sola línea de código, que se repite para cada moneda y cada monto:</p>
${codigo(py`
formas[x] += formas[x - c]
`)}
${caja("resuelto", "Ejemplo resuelto", `
<p>¿De cuántas formas se juntan 4 pesos con monedas de 1 y 2? Así va cambiando la lista <code>formas</code> (las posiciones son los montos de 0 a 4):</p>
${tabla(["", "0", "1", "2", "3", "4"], [["al empezar", "1", "0", "0", "0", "0"], ["con monedas de 1", "1", "1", "1", "1", "1"], ["con monedas de 1 y 2", "1", "1", "2", "2", "3"]])}
<p>Con solo monedas de 1 hay una forma para cada monto. Al agregar la de 2, por ejemplo, <code>formas[4]</code> = 1 + <code>formas[2]</code> = 1 + 2 = 3. Las 3 formas son 1+1+1+1, 1+1+2 y 2+2.</p>`)}
<h3>El orden de los ciclos importa</h3>
<p>El ciclo de afuera recorre las monedas y el de adentro los montos:</p>
${codigo(py`
for c in monedas:
    for x in range(c, monto + 1):
        formas[x] += formas[x - c]
`)}
<p>Así, cada combinación se cuenta una sola vez: 1+1+2 y 2+1+1 son la misma forma de pagar, porque el orden en que entregas las monedas no importa.</p>
<p>El range parte en <code>c</code> porque con un monto menor que la moneda no se puede usar esa moneda (y <code>x - c</code> sería negativo).</p>
${caja("error-comun", "Error común", `<p>Poner los montos afuera y las monedas adentro. Así se cuentan los distintos órdenes como formas distintas: para 4 pesos con monedas de 1 y 2 da 5 (1+1+2, 1+2+1 y 2+1+1 se cuentan por separado) en vez de 3.</p>`)}`,
    enunciado: `<p>Cuenta de <b>cuántas formas distintas</b> se puede juntar un monto usando ciertos tipos de monedas, con tantas monedas de cada tipo como quieras. El orden no importa: 10 + 50 y 50 + 10 son la misma forma.</p>`,
    datos: [
      ["monto", "número entero entre 3 y 1500", "la cantidad de pesos que hay que juntar"],
      ["monedas", "lista de 1 a 9 valores distintos, de menor a mayor, elegidos entre 1, 2, 5, 10, 20, 50, 100, 200 y 500", "los tipos de moneda disponibles"],
    ],
    salida: "Un número entero: la cantidad de formas distintas de juntar el monto. Puede ser 0, y también puede ser gigante.",
    explicacion: `
<p>En el ejemplo, <code>monto = 100</code> y <code>monedas = [10, 50, 100]</code>. Las formas son:</p>
<ul>
<li>una moneda de 100;</li>
<li>dos de 50;</li>
<li>una de 50 y cinco de 10;</li>
<li>diez de 10.</li>
</ul>
<p>La salida es <code>4</code>.</p>`,
    cuidado: [
      "Recorre las monedas en el ciclo de afuera y los montos en el de adentro.",
      "Si no hay ninguna forma (por ejemplo, juntar 3 con monedas de 5 y 10), la respuesta es 0.",
      "La respuesta queda en <code>formas[monto]</code>, así que la lista tiene que llegar hasta esa posición.",
    ],
  },

  // ------------------------------------------------------------------ 3.7
  ARQ: {
    leccion: `
${caja("situacion", "Situación", `<p>Hacia el año 250 a. C., sin calculadora ni decimales, Arquímedes quiso saber cuánto vale π. Su idea fue encerrar la circunferencia entre dos polígonos: uno dibujado por dentro y otro por fuera. El perímetro de la circunferencia queda entre los dos perímetros, y mientras más lados tienen los polígonos, más se parecen al círculo y más apretado queda π.</p>`)}
<h3>Empezar con hexágonos</h3>
<p>Si el círculo mide 1 de diámetro, su perímetro es exactamente π. Con hexágonos regulares:</p>
<ul>
<li>El hexágono de adentro está formado por 6 triángulos equiláteros de lado 0.5, así que su perímetro es <i>p</i> = 6 · 0.5 = 3.</li>
<li>El hexágono de afuera tiene perímetro <i>P</i> = 2√3 ≈ 3.4641.</li>
</ul>
<p>Con eso ya se sabe que 3 &lt; π &lt; 3.4641. Es poco preciso, pero es un comienzo.</p>
<h3>Duplicar los lados</h3>
<p>Arquímedes pasó de 6 lados a 12, después a 24, 48 y 96. Para pasar de <i>n</i> lados a 2<i>n</i> lados hay dos fórmulas. Primero se calcula el de afuera, y después el de adentro usando el <b>nuevo</b> de afuera:</p>
<p class="formula">P nuevo = 2 · p · P / (p + P)</p>
<p class="formula">p nuevo = √(p · P nuevo)</p>
<p>La primera fórmula es la <b>media armónica</b> de p y P, y la segunda es la <b>media geométrica</b> de p y el nuevo P. Las dos dan un número entre los dos que combinan, y por eso los perímetros se van acercando.</p>
${caja("resuelto", "Ejemplo resuelto: de 6 a 12 lados", `
<ol>
<li>P nuevo = 2 · 3 · 3.4641016 / (3 + 3.4641016) = 20.7846097 / 6.4641016 ≈ 3.2153903</li>
<li>p nuevo = √(3 · 3.2153903) = √9.6461709 ≈ 3.1058285</li>
</ol>
<p>Con dodecágonos: 3.1058 &lt; π &lt; 3.2154. Ya se sabe que π empieza con 3.1.</p>`)}
<h3>Calcular con decimales</h3>
<p>En Python, los números con decimales tienen unas 16 cifras significativas, más que suficientes aquí. Para repetir algo <i>k</i> veces sin usar el número de la vuelta, se escribe <code>for _ in range(k):</code>. Y recuerda que el orden de las líneas importa: si calculas primero <code>p</code>, usará el <code>P</code> viejo.</p>
${codigo(py`
x = 10
y = 20
x = x + y    # x vale 30
y = x - y    # usa el x nuevo: y vale 10
print(x, y)  # 30 10
`)}
${caja("error-comun", "Error común", `<p>Calcular primero el nuevo <code>p</code>, o calcular los dos con la asignación doble <code>p, P = …, …</code>. En los dos casos, <code>p</code> se calcula con el <code>P</code> viejo, los números se desvían y ya no se acercan a π como deberían.</p>`)}
<p>Arquímedes hizo todo esto a mano, aproximando raíces de números enormes, y llegó a que 3 10/71 &lt; π &lt; 3 1/7, es decir, 3.1408 &lt; π &lt; 3.1429.</p>`,
    enunciado: `<p>Es el último desafío: repite el método de Arquímedes. Parte de los hexágonos, <b>duplica los lados <code>k</code> veces</b> y muestra entre qué dos números queda encerrado π.</p>`,
    datos: [["k", "número entero entre 0 y 25", "cuántas veces hay que duplicar los lados. Con k = 0 se quedan los hexágonos; con k = 4, son polígonos de 96 lados"]],
    salida: "Dos números separados por un espacio: el perímetro del polígono de adentro (p) y el del polígono de afuera (P). Imprímelos completos o con al menos 6 decimales: aquí la precisión importa.",
    explicacion: `
<p>En el ejemplo, <code>k = 4</code>. Así cambian los perímetros con cada duplicación:</p>
${tabla(["Vez", "Lados", "Adentro (p)", "Afuera (P)"], [["0", "6", "3.0000000", "3.4641016"], ["1", "12", "3.1058285", "3.2153903"], ["2", "24", "3.1326286", "3.1596599"], ["3", "48", "3.1393502", "3.1460862"], ["4", "96", "3.1410320", "3.1427146"]])}
<p>La salida es <code>3.1410319508905093 3.1427145996453683</code>. Con 96 lados, π queda entre 3.1410 y 3.1427, igual que lo calculó Arquímedes.</p>`,
    cuidado: [
      "Calcula primero el nuevo <code>P</code> y después el nuevo <code>p</code>, usando ese nuevo <code>P</code>.",
      "Con <code>k = 0</code> no se duplica nada: la respuesta es <code>3 3.4641016151377544</code>.",
      "Imprime al menos 6 decimales: si redondeas a 2, la respuesta no alcanza la precisión pedida.",
    ],
  },
};
