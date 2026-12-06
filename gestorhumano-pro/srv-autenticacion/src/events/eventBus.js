/**
 * Patrón Observer: bus de eventos de dominio.
 * El servicio de autenticación publica "cuenta.registrada" o "verificacion.reenviada"
 * sin saber quién reacciona; el observador de correo (listeners.js) envía el código.
 * publicar() espera a los observadores y devuelve si alguno falló, para informar
 * el error de envío sin detener el servicio.
 */
class EventBus {
  #suscriptores = new Map();

  suscribir(evento, observador) {
    if (!this.#suscriptores.has(evento)) this.#suscriptores.set(evento, []);
    this.#suscriptores.get(evento).push(observador);
    return () => this.desuscribir(evento, observador);
  }

  desuscribir(evento, observador) {
    const lista = this.#suscriptores.get(evento) || [];
    this.#suscriptores.set(evento, lista.filter((o) => o !== observador));
  }

  async publicar(evento, datos) {
    const observadores = this.#suscriptores.get(evento) || [];
    const resultados = await Promise.allSettled(observadores.map((o) => o(datos)));
    const fallos = resultados.filter((r) => r.status === 'rejected').map((r) => r.reason);
    fallos.forEach((err) => console.error(`[eventos] Falló un observador de "${evento}":`, err?.message || err));
    return { ok: fallos.length === 0, fallos };
  }
}

const EVENTOS = Object.freeze({
  CUENTA_REGISTRADA: 'cuenta.registrada',
  VERIFICACION_REENVIADA: 'verificacion.reenviada',
  RECUPERACION_SOLICITADA: 'recuperacion.solicitada',
});

module.exports = { eventBus: new EventBus(), EVENTOS, EventBus };
