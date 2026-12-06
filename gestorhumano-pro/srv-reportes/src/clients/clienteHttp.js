/**
 * Patrón Decorator: el cliente HTTP base hace una sola petición; los decoradores
 * le añaden comportamiento sin modificarlo:
 *   - ConReintentos: reintenta ante caídas de red o respuestas 502/503/504.
 *   - ConRegistroTiempos: registra cuánto tarda cada llamada entre servicios.
 * Todos comparten la interfaz obtenerJson(url, opciones).
 */
class ErrorDependencia extends Error {
  constructor(mensaje, { status = null, causa = null } = {}) {
    super(mensaje);
    this.name = 'ErrorDependencia';
    this.status = status; // status HTTP devuelto por el otro servicio (si respondió)
    this.causa = causa;
  }
}

class ClienteHttp {
  #timeoutMs;

  constructor({ timeoutMs = 30_000 } = {}) {
    this.#timeoutMs = timeoutMs;
  }

  async obtenerJson(url, opciones = {}) {
    let respuesta;
    try {
      respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(this.#timeoutMs) });
    } catch (err) {
      const tipo = err.name === 'TimeoutError' ? 'no respondió a tiempo' : 'no está disponible';
      throw new ErrorDependencia(`El servicio de gestión de personal ${tipo}`, { causa: err });
    }
    let cuerpo = null;
    try { cuerpo = await respuesta.json(); } catch { /* sin JSON */ }
    if (!respuesta.ok) {
      throw new ErrorDependencia(cuerpo?.error || `El servicio de gestión respondió ${respuesta.status}`, { status: respuesta.status });
    }
    return cuerpo;
  }
}

class DecoradorCliente {
  constructor(cliente) {
    this.cliente = cliente;
  }

  obtenerJson(url, opciones) {
    return this.cliente.obtenerJson(url, opciones);
  }
}

class ConReintentos extends DecoradorCliente {
  #reintentos;
  #esperaMs;

  constructor(cliente, { reintentos = 1, esperaMs = 1_000 } = {}) {
    super(cliente);
    this.#reintentos = reintentos;
    this.#esperaMs = esperaMs;
  }

  static #reintentable(err) {
    return err instanceof ErrorDependencia && (err.status === null || [502, 503, 504].includes(err.status));
  }

  async obtenerJson(url, opciones) {
    for (let intento = 0; ; intento += 1) {
      try {
        return await super.obtenerJson(url, opciones);
      } catch (err) {
        if (intento >= this.#reintentos || !ConReintentos.#reintentable(err)) throw err;
        const espera = this.#esperaMs * (intento + 1);
        console.warn(`[http] Reintento ${intento + 1}/${this.#reintentos} en ${espera} ms: ${err.message}`);
        await new Promise((r) => setTimeout(r, espera));
      }
    }
  }
}

class ConRegistroTiempos extends DecoradorCliente {
  async obtenerJson(url, opciones) {
    const inicio = performance.now();
    try {
      return await super.obtenerJson(url, opciones);
    } finally {
      console.log(`[http] GET ${new URL(url).pathname} - ${Math.round(performance.now() - inicio)} ms`);
    }
  }
}

module.exports = { ClienteHttp, ConReintentos, ConRegistroTiempos, ErrorDependencia };
