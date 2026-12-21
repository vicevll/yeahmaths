# yeahmaths

Curso de **programación aplicada a las matemáticas**, con Python desde cero: resolver problemas, crear algoritmos y entender los algoritmos clásicos.

**Sitio:** https://vicevll.github.io/yeahmaths/

## Cómo funciona

- 20 problemas en 3 capítulos: *Python con números*, *Números y patrones* y *Algoritmos clásicos*.
- Cada desafío trae teoría, un enunciado, un ejemplo y pistas, con una barra fija para ejecutar el ejemplo y comprobar.
- Tiene modo oscuro opcional (botón de la luna arriba a la derecha); la primera vez sigue el tema del sistema.
- El código se escribe y se ejecuta en el navegador: Python corre con [Pyodide](https://pyodide.org) dentro de un Web Worker, así que no hay que instalar nada. Un código que tarda más de 10 segundos se detiene.
- **Ejecutar con el ejemplo** prueba el código con los datos del ejemplo. **Enviar solución** lo prueba con datos nuevos generados al azar.
- Cada problema resuelto suma XP, desbloquea el siguiente y calcula un decimal más de π en la portada. Los niveles son los conjuntos de números: ℕ, ℤ, ℚ, ℝ, ℂ y ℍ.
- También se puede resolver cada problema con Python en el computador: el sitio genera los datos como texto y comprueba la respuesta pegada.
- El progreso (problemas resueltos, envíos, borradores de código y pistas vistas) se guarda en `localStorage` y se puede exportar e importar como archivo JSON.

## Estructura

```
index.html              página única
css/estilos.css         estilos
js/app.js               vistas, rutas, progreso y editor
js/problemas.js         teoría, problemas, generadores de datos y soluciones
js/verificar.js         comparación de la salida con la respuesta esperada
js/python-worker.js     Web Worker que carga Pyodide y ejecuta el código
js/python-setup.js      código Python que corre el programa del estudiante
```

## Agregar un problema

Cada problema en `js/problemas.js` tiene:

- `id` de 3 letras, `modulo` (el capítulo), `titulo` y `xp`
- `leccion` y `enunciado` (HTML)
- `ejemplo`: las variables del ejemplo fijo
- `generar()`: devuelve `{ vars, texto }` con datos nuevos al azar (`texto` es la versión para resolver en el computador)
- `resolver(vars)`: calcula la salida correcta en JavaScript
- `referencia`: una solución en Python que se muestra al resolverlo
- `pistas`, `dato` y opcionalmente `tolerancia` (para respuestas con decimales)

Si agregas problemas, agrega también los decimales de π que correspondan al final de `DECIMALES`.

Para probar localmente basta con servir la carpeta, por ejemplo con `python3 -m http.server`, y abrir `http://localhost:8000`.

Cada vez que publiques cambios, actualiza el número de versión (`?v=...`) en `index.html`, en los `import` de `js/app.js` y en `js/python-worker.js`. Así los navegadores cargan los archivos nuevos en vez de los guardados en caché.
