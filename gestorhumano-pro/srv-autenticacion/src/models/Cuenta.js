/**
 * Clase de dominio Cuenta (quien inicia sesión). Campos privados con acceso controlado.
 * El hash de la contraseña nunca sale en toJSON().
 */
class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #verificada;
  #creadaEn;
  #proveedores;

  constructor({ id = null, correo, nombre, passwordHash = null, verificada = false, creadaEn = null, proveedores = [] }) {
    this.#id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.#passwordHash = passwordHash;
    this.#verificada = Boolean(verificada);
    this.#creadaEn = creadaEn;
    this.#proveedores = Array.isArray(proveedores) ? proveedores.filter(Boolean) : [];
  }

  get id() { return this.#id; }

  get correo() { return this.#correo; }
  set correo(valor) {
    if (typeof valor !== 'string' || !valor.includes('@')) throw new Error('Correo inválido');
    this.#correo = valor.trim().toLowerCase();
  }

  get nombre() { return this.#nombre; }
  set nombre(valor) {
    const limpio = String(valor || '').trim();
    if (!limpio) throw new Error('El nombre es obligatorio');
    this.#nombre = limpio.slice(0, 100);
  }

  /** Solo lo usan los servicios internos para comparar la contraseña. */
  get passwordHash() { return this.#passwordHash; }
  get verificada() { return this.#verificada; }
  get proveedores() { return [...this.#proveedores]; }
  tienePassword() { return Boolean(this.#passwordHash); }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      verificada: fila.verificada,
      creadaEn: fila.creada_en,
      proveedores: fila.proveedores,
    });
  }

  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada,
      metodos: [...(this.#passwordHash ? ['correo'] : []), ...this.#proveedores],
      creadaEn: this.#creadaEn,
    };
  }
}

module.exports = Cuenta;
