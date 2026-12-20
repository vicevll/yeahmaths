# Codón

Curso para aprender **bioinformática y Python desde cero**, inspirado en [Rosalind](https://rosalind.info) pero pensado para quienes recién empiezan.

**Sitio:** https://vicevll.github.io/codon/

## Cómo funciona

- 19 problemas en 3 módulos: *Python desde cero*, *Primeros pasos con ADN* y *Bioinformática de verdad*.
- Cada problema trae una lección corta, una misión, un ejemplo y pistas.
- El código se escribe y se ejecuta en el navegador: Python corre con [Pyodide](https://pyodide.org) dentro de un Web Worker, así que no hay que instalar nada.
- **Ejecutar con el ejemplo** prueba el código con datos chicos. **Enviar solución** lo prueba con datos nuevos generados al azar.
- Cada problema resuelto suma XP, desbloquea el siguiente y agrega una base a tu "lectura", un cromatograma que al completarse revela un gen real.
- También se puede resolver cada problema con Python en el computador: el sitio genera los datos como texto y comprueba la respuesta pegada.
- El progreso (problemas resueltos, envíos, borradores de código y pistas vistas) se guarda en `localStorage` y se puede exportar e importar como archivo JSON.

## Estructura

```
index.html              página única
css/estilos.css         estilos
js/app.js               vistas, rutas, progreso y editor
js/problemas.js         lecciones, problemas, generadores de datos y soluciones
js/verificar.js         comparación de la salida con la respuesta esperada
js/python-worker.js     Web Worker que carga Pyodide y ejecuta el código
js/python-setup.js      código Python que corre el programa del estudiante
```

## Agregar un problema

Cada problema en `js/problemas.js` tiene:

- `id` de 3 letras, `modulo`, `titulo` y `xp`
- `leccion` y `enunciado` (HTML)
- `ejemplo`: las variables del ejemplo fijo
- `generar()`: devuelve `{ vars, texto }` con datos nuevos al azar (`texto` es la versión para resolver en el computador)
- `resolver(vars)`: calcula la salida correcta en JavaScript
- `referencia`: una solución en Python que se muestra al resolverlo
- `pistas`, `dato` y opcionalmente `tolerancia` (para respuestas con decimales)

Si agregas problemas, agrega también una letra al final de `LECTURA` para que el cromatograma tenga la misma cantidad de posiciones.

Para probar localmente basta con servir la carpeta, por ejemplo con `python3 -m http.server`, y abrir `http://localhost:8000`.
