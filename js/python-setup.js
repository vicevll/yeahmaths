// Código Python que prepara el intérprete: ejecuta el código del estudiante
// en un espacio limpio, con los datos ya cargados como variables, y captura
// la salida y los errores.

export const PY_SETUP = String.raw`
import json, sys, io, traceback

class _Salida(io.StringIO):
    LIMITE = 200_000
    def write(self, s):
        if self.tell() < self.LIMITE:
            return super().write(s)
        return len(s)

def _sin_input(*args, **kwargs):
    raise RuntimeError("Aquí no se usa input(): los datos ya están guardados en variables. Úsalas directamente.")

def _codon_ejecutar(codigo, variables_json):
    ns = {"__name__": "__main__", "input": _sin_input}
    ns.update(json.loads(variables_json))
    buf = _Salida()
    viejo_out, viejo_err = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = buf
    error = None
    try:
        exec(compile(codigo, "<tu código>", "exec"), ns)
    except SystemExit:
        pass
    except SyntaxError as e:
        error = {"tipo": type(e).__name__, "mensaje": e.msg, "linea": e.lineno}
    except BaseException as e:
        linea = None
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == "<tu código>":
                linea = fr.lineno
        error = {"tipo": type(e).__name__, "mensaje": str(e), "linea": linea}
    finally:
        sys.stdout, sys.stderr = viejo_out, viejo_err
    return json.dumps({
        "salida": buf.getvalue(),
        "error": error,
        "truncada": buf.tell() >= _Salida.LIMITE,
    })
`;
