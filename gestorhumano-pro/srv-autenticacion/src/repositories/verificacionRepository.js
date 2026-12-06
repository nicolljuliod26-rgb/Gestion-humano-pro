const BaseDatos = require('../config/db');

/** Patrón Repository: códigos de verificación de correo (solo hashes). */
const verificacionRepository = {
  /** Un reenvío anula los códigos anteriores. */
  async anularActivos(cuentaId) {
    await BaseDatos.consultar(
      `UPDATE authentication.verificacion_correo SET anulado = TRUE
        WHERE cuenta_id = $1 AND usado = FALSE AND anulado = FALSE`,
      [cuentaId],
    );
  },

  async crear(cuentaId, codigoHash, expiraEn) {
    await BaseDatos.consultar(
      `INSERT INTO authentication.verificacion_correo (cuenta_id, codigo_hash, expira_en)
       VALUES ($1, $2, $3)`,
      [cuentaId, codigoHash, expiraEn],
    );
  },

  async obtenerActivo(cuentaId) {
    const { rows } = await BaseDatos.consultar(
      `SELECT id, codigo_hash, expira_en, intentos, creada_en
         FROM authentication.verificacion_correo
        WHERE cuenta_id = $1 AND usado = FALSE AND anulado = FALSE
        ORDER BY creada_en DESC
        LIMIT 1`,
      [cuentaId],
    );
    return rows[0] || null;
  },

  async incrementarIntentos(id) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE authentication.verificacion_correo
          SET intentos = LEAST(intentos + 1, 5)
        WHERE id = $1
        RETURNING intentos`,
      [id],
    );
    return rows[0]?.intentos ?? 5;
  },

  /** Marca el código como usado solo si sigue disponible (un solo uso, a prueba de carreras). */
  async marcarUsado(id) {
    const { rowCount } = await BaseDatos.consultar(
      `UPDATE authentication.verificacion_correo SET usado = TRUE
        WHERE id = $1 AND usado = FALSE AND anulado = FALSE`,
      [id],
    );
    return rowCount === 1;
  },
};

module.exports = verificacionRepository;
