const { TIPOS_TELEFONO } = require('../validators/validador');

/** Edad cumplida a hoy (Colombia), calculada en el servidor desde la fecha de nacimiento. */
function calcularEdad(fechaNacimiento) {
  const [a, m, d] = String(fechaNacimiento).split('-').map(Number);
  const [ha, hm, hd] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' })
    .format(new Date()).split('-').map(Number);
  let edad = ha - a;
  if (hm < m || (hm === m && hd < d)) edad -= 1;
  return Math.max(edad, 0);
}

/**
 * Persona administrada (tabla usuario). Campos privados con setters que validan.
 * La edad y el estado no se reciben del cliente: la edad se calcula y el estado lo controla el servidor.
 */
class Persona {
  #id; #nombres; #apellidos; #fechaNacimiento; #ciudad; #estado;
  #telefonos = []; #perfiles = [];

  constructor({ id = null, nombres, apellidos, fechaNacimiento, ciudad, estado = 1 }) {
    this.#id = id;
    this.nombres = nombres;
    this.apellidos = apellidos;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
    this.#estado = Number(estado) === 1 ? 1 : 0;
  }

  get id() { return this.#id; }
  get nombres() { return this.#nombres; }
  set nombres(v) { this.#nombres = Persona.#texto(v, 'nombres', 60); }
  get apellidos() { return this.#apellidos; }
  set apellidos(v) { this.#apellidos = Persona.#texto(v, 'apellidos', 60); }
  get ciudad() { return this.#ciudad; }
  set ciudad(v) { this.#ciudad = Persona.#texto(v, 'ciudad', 60); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v))) throw new Error('fechaNacimiento inválida');
    this.#fechaNacimiento = String(v);
  }
  get edad() { return calcularEdad(this.#fechaNacimiento); }
  get estado() { return this.#estado; }
  get nombreCompleto() { return `${this.#nombres} ${this.#apellidos}`; }

  set telefonos(lista) { this.#telefonos = lista; }
  set perfiles(lista) { this.#perfiles = lista; }

  static #texto(v, campo, max) {
    const limpio = String(v ?? '').trim();
    if (!limpio || limpio.length > max) throw new Error(`${campo} inválido`);
    return limpio;
  }

  static desdeFila(f) {
    return f ? new Persona({ id: f.id, nombres: f.nombres, apellidos: f.apellidos, fechaNacimiento: f.fecha_nacimiento, ciudad: f.ciudad, estado: f.estado }) : null;
  }

  toJSON() {
    return {
      id: this.#id,
      nombres: this.#nombres,
      apellidos: this.#apellidos,
      nombreCompleto: this.nombreCompleto,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
      estado: this.#estado,
      telefonos: this.#telefonos,
      perfiles: this.#perfiles,
    };
  }
}

class Telefono {
  #id; #numero; #tipo; #activo; #usuarioId; #persona;

  constructor({ id = null, numero, tipo, activo = true, usuarioId, persona = null }) {
    this.#id = id;
    this.numero = numero;
    this.tipo = tipo;
    this.#activo = Boolean(activo);
    this.#usuarioId = Number(usuarioId);
    this.#persona = persona;
  }

  get id() { return this.#id; }
  get numero() { return this.#numero; }
  set numero(v) {
    if (!/^\+?\d{7,15}$/.test(String(v))) throw new Error('Número de teléfono inválido');
    this.#numero = String(v);
  }
  get tipo() { return this.#tipo; }
  set tipo(v) {
    if (!TIPOS_TELEFONO.includes(v)) throw new Error('Tipo de teléfono inválido');
    this.#tipo = v;
  }
  get activo() { return this.#activo; }
  get usuarioId() { return this.#usuarioId; }

  static desdeFila(f) {
    return f ? new Telefono({ id: f.id, numero: f.numero, tipo: f.tipo, activo: f.activo, usuarioId: f.usuario_id, persona: f.persona_nombre ?? null }) : null;
  }

  toJSON() {
    const json = { id: this.#id, numero: this.#numero, tipo: this.#tipo, activo: this.#activo, usuarioId: this.#usuarioId };
    if (this.#persona) json.persona = this.#persona;
    return json;
  }
}

class RedSocial {
  #id; #nombre; #totalPerfiles;

  constructor({ id = null, nombre, totalPerfiles = null }) {
    this.#id = id;
    this.nombre = nombre;
    this.#totalPerfiles = totalPerfiles;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(v) {
    const limpio = String(v ?? '').trim();
    if (!limpio || limpio.length > 45) throw new Error('Nombre de red inválido');
    this.#nombre = limpio;
  }

  static desdeFila(f) {
    return f ? new RedSocial({ id: f.id, nombre: f.nombre, totalPerfiles: f.total_perfiles ?? null }) : null;
  }

  toJSON() {
    const json = { id: this.#id, nombre: this.#nombre };
    if (this.#totalPerfiles !== null) json.totalPerfiles = Number(this.#totalPerfiles);
    return json;
  }
}

class PerfilSocial {
  #redSocialId; #usuarioId; #urlPerfil; #redSocial; #persona;

  constructor({ redSocialId, usuarioId, urlPerfil, redSocial = null, persona = null }) {
    this.#redSocialId = Number(redSocialId);
    this.#usuarioId = Number(usuarioId);
    this.urlPerfil = urlPerfil;
    this.#redSocial = redSocial;
    this.#persona = persona;
  }

  get redSocialId() { return this.#redSocialId; }
  get usuarioId() { return this.#usuarioId; }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(v) {
    if (!/^https?:\/\//i.test(String(v)) || String(v).length > 255) throw new Error('URL de perfil inválida');
    this.#urlPerfil = String(v);
  }

  static desdeFila(f) {
    return f ? new PerfilSocial({
      redSocialId: f.red_social_id, usuarioId: f.usuario_id, urlPerfil: f.url_perfil,
      redSocial: f.red_nombre ?? null, persona: f.persona_nombre ?? null,
    }) : null;
  }

  toJSON() {
    const json = { redSocialId: this.#redSocialId, usuarioId: this.#usuarioId, urlPerfil: this.#urlPerfil };
    if (this.#redSocial) json.redSocial = this.#redSocial;
    if (this.#persona) json.persona = this.#persona;
    return json;
  }
}

module.exports = { Persona, Telefono, RedSocial, PerfilSocial, calcularEdad };
