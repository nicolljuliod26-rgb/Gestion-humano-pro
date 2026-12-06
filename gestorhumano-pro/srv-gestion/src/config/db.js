const { Pool, types } = require('pg');
const env = require('./env');

// Las columnas DATE se leen como texto 'AAAA-MM-DD' para evitar corrimientos por zona horaria.
types.setTypeParser(1082, (valor) => valor);

/**
 * Patrón Singleton: un único pool de conexiones para todo el servicio.
 */
class BaseDatos {
  static #instancia = null;

  static obtener() {
    if (!BaseDatos.#instancia) {
      BaseDatos.#instancia = new Pool({
        connectionString: env.DATABASE_URL,
        ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
        max: 5,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 15_000,
      });
      BaseDatos.#instancia.on('error', (err) => console.error('[db] Error inesperado en el pool:', err.message));
    }
    return BaseDatos.#instancia;
  }

  static async consultar(texto, parametros = []) {
    return BaseDatos.obtener().query(texto, parametros);
  }
}

module.exports = BaseDatos;
