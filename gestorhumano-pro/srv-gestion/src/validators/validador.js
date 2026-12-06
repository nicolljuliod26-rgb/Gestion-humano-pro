const { errores } = require('../utils/errores');

const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

/** Hoy en Colombia como 'AAAA-MM-DD' (la fecha de nacimiento no puede ser futura). */
function hoyColombia() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

/**
 * Validador acumulativo: aplica todas las reglas, normaliza los valores
 * y lanza un 400 con el detalle de cada campo inválido.
 */
class Validador {
  #detalles = [];
  #entrada;
  #salida = {};

  constructor(datos) {
    this.#entrada = datos && typeof datos === 'object' && !Array.isArray(datos) ? datos : {};
  }

  #error(campo, mensaje) {
    this.#detalles.push({ campo, mensaje });
    return this;
  }

  #presente(campo) {
    const v = this.#entrada[campo];
    return !(v === undefined || v === null || (typeof v === 'string' && v.trim() === ''));
  }

  texto(campo, etiqueta, max) {
    if (!this.#presente(campo)) return this.#error(campo, `${etiqueta}: campo obligatorio`);
    const v = this.#entrada[campo];
    if (typeof v !== 'string') return this.#error(campo, `${etiqueta} debe ser texto`);
    const limpio = v.trim().replace(/\s+/g, ' ');
    if (limpio.length > max) return this.#error(campo, `${etiqueta} no puede superar ${max} caracteres`);
    this.#salida[campo] = limpio;
    return this;
  }

  fechaPasada(campo, etiqueta) {
    if (!this.#presente(campo)) return this.#error(campo, `${etiqueta}: campo obligatorio`);
    const v = String(this.#entrada[campo]).trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    const fecha = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    const real = fecha && fecha.getUTCFullYear() === +m[1] && fecha.getUTCMonth() === +m[2] - 1 && fecha.getUTCDate() === +m[3];
    if (!real) return this.#error(campo, `${etiqueta} debe ser una fecha real con formato AAAA-MM-DD`);
    if (v > hoyColombia()) return this.#error(campo, `${etiqueta} no puede ser futura`);
    if (+m[1] < 1900) return this.#error(campo, `${etiqueta} no puede ser anterior a 1900`);
    this.#salida[campo] = v;
    return this;
  }

  entero(campo, etiqueta) {
    const v = this.#entrada[campo];
    const n = typeof v === 'string' && /^\d+$/.test(v.trim()) ? Number(v) : v;
    if (!Number.isInteger(n) || n <= 0 || n > 2_147_483_647) return this.#error(campo, `${etiqueta} debe ser un entero positivo`);
    this.#salida[campo] = n;
    return this;
  }

  telefono(campo) {
    if (!this.#presente(campo)) return this.#error(campo, 'El número es obligatorio');
    const limpio = String(this.#entrada[campo]).replace(/[\s()-]/g, '');
    if (!/^\+?\d{7,15}$/.test(limpio)) return this.#error(campo, 'El número debe tener entre 7 y 15 dígitos (admite + inicial)');
    this.#salida[campo] = limpio;
    return this;
  }

  tipoTelefono(campo) {
    const v = this.#entrada[campo];
    const encontrado = TIPOS_TELEFONO.find((t) => t.toLowerCase() === String(v ?? '').trim().toLowerCase());
    if (!encontrado) return this.#error(campo, `El tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
    this.#salida[campo] = encontrado;
    return this;
  }

  booleanoOpcional(campo, porDefecto) {
    const v = this.#entrada[campo];
    if (v === undefined || v === null) { this.#salida[campo] = porDefecto; return this; }
    if (typeof v === 'boolean') { this.#salida[campo] = v; return this; }
    if (v === 1 || v === 0 || v === '1' || v === '0' || v === 'true' || v === 'false') {
      this.#salida[campo] = v === 1 || v === '1' || v === 'true';
      return this;
    }
    return this.#error(campo, `${campo} debe ser verdadero o falso`);
  }

  url(campo, etiqueta, max) {
    if (!this.#presente(campo)) return this.#error(campo, `${etiqueta}: campo obligatorio`);
    const v = String(this.#entrada[campo]).trim();
    let valida = /^https?:\/\//i.test(v);
    try { new URL(v); } catch { valida = false; }
    if (!valida) return this.#error(campo, `${etiqueta} debe empezar por http:// o https:// y ser una dirección válida`);
    if (v.length > max) return this.#error(campo, `${etiqueta} no puede superar ${max} caracteres`);
    this.#salida[campo] = v;
    return this;
  }

  validar() {
    if (this.#detalles.length) throw errores.datosInvalidos([...this.#detalles]);
    return { ...this.#salida };
  }
}

const validar = (datos) => new Validador(datos);

/** Valida un identificador de la URL. */
function idDeRuta(valor, campo = 'id') {
  return validar({ [campo]: valor }).entero(campo, `El parámetro ${campo}`).validar()[campo];
}

module.exports = { validar, idDeRuta, TIPOS_TELEFONO };
