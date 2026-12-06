const { errores } = require('../utils/errores');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/**
 * Validador acumulativo: revisa todas las reglas y, si alguna falla,
 * lanza un 400 con el detalle de cada campo.
 */
class Validador {
  #detalles = [];
  #datos;

  constructor(datos) {
    this.#datos = datos && typeof datos === 'object' ? datos : {};
  }

  #agregar(campo, mensaje) {
    this.#detalles.push({ campo, mensaje });
    return this;
  }

  valor(campo) {
    return this.#datos[campo];
  }

  correo(campo = 'correo') {
    const v = this.#datos[campo];
    if (typeof v !== 'string' || !v.trim()) return this.#agregar(campo, 'El correo es obligatorio');
    const limpio = v.trim().toLowerCase();
    if (limpio.length > 254 || !REGEX_CORREO.test(limpio)) return this.#agregar(campo, 'El correo no tiene un formato válido');
    this.#datos[campo] = limpio;
    return this;
  }

  passwordSegura(campo = 'password') {
    const v = this.#datos[campo];
    if (typeof v !== 'string' || !v) return this.#agregar(campo, 'La contraseña es obligatoria');
    if (v.length > 128) return this.#agregar(campo, 'La contraseña no puede superar 128 caracteres');
    if (!REGEX_PASSWORD.test(v)) {
      return this.#agregar(campo, 'Mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número');
    }
    return this;
  }

  requerido(campo, etiqueta = campo) {
    const v = this.#datos[campo];
    if (v === undefined || v === null || (typeof v === 'string' && !v.trim())) {
      return this.#agregar(campo, `${etiqueta} es obligatorio`);
    }
    return this;
  }

  texto(campo, { etiqueta = campo, max, min = 1 } = {}) {
    const v = this.#datos[campo];
    if (typeof v !== 'string' || v.trim().length < min) return this.#agregar(campo, `${etiqueta} es obligatorio`);
    const limpio = v.trim().replace(/\s+/g, ' ');
    if (max && limpio.length > max) return this.#agregar(campo, `${etiqueta} no puede superar ${max} caracteres`);
    this.#datos[campo] = limpio;
    return this;
  }

  patron(campo, regex, mensaje) {
    const v = this.#datos[campo];
    if (typeof v !== 'string' || !regex.test(v.trim())) return this.#agregar(campo, mensaje);
    this.#datos[campo] = v.trim();
    return this;
  }

  /** Lanza 400 si hubo errores; si no, devuelve los datos normalizados. */
  validar() {
    if (this.#detalles.length) throw errores.datosInvalidos([...this.#detalles]);
    return { ...this.#datos };
  }
}

const validar = (datos) => new Validador(datos);

module.exports = { validar };
