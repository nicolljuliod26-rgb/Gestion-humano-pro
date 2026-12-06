const BaseDatos = require('../config/db');

/** Patrón Repository: solicitudes de recuperación de contraseña (solo hashes). */
const recuperacionRepository = {
  async ultimaSolicitud(cuentaId) {
    const { rows } = await BaseDatos.consultar(
      `SELECT creada_en FROM authentication.recuperacion_password
        WHERE cuenta_id = $1 ORDER BY creada_en DESC LIMIT 1`,
      [cuentaId],
    );
    return rows[0] || null;
  },

  /** Una nueva solicitud (o un cambio de contraseña) anula las anteriores. */
  async anularActivas(cuentaId) {
    await BaseDatos.consultar(
      `UPDATE authentication.recuperacion_password SET anulado = TRUE
        WHERE cuenta_id = $1 AND anulado = FALSE AND token_usado = FALSE`,
      [cuentaId],
    );
  },

  async crear(cuentaId, codigoHash, expiraEn) {
    await BaseDatos.consultar(
      `INSERT INTO authentication.recuperacion_password (cuenta_id, codigo_hash, expira_en)
       VALUES ($1, $2, $3)`,
      [cuentaId, codigoHash, expiraEn],
    );
  },

  async obtenerActiva(cuentaId) {
    const { rows } = await BaseDatos.consultar(
      `SELECT id, codigo_hash, expira_en, intentos
         FROM authentication.recuperacion_password
        WHERE cuenta_id = $1 AND usado = FALSE AND anulado = FALSE
        ORDER BY creada_en DESC LIMIT 1`,
      [cuentaId],
    );
    return rows[0] || null;
  },

  async incrementarIntentos(id) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE authentication.recuperacion_password SET intentos = LEAST(intentos + 1, 5)
        WHERE id = $1 RETURNING intentos`,
      [id],
    );
    return rows[0]?.intentos ?? 5;
  },

  /** Marca el código como usado y guarda el hash del token temporal, en una sola sentencia atómica. */
  async canjearPorToken(id, tokenHash, tokenExpiraEn) {
    const { rowCount } = await BaseDatos.consultar(
      `UPDATE authentication.recuperacion_password
          SET usado = TRUE, token_hash = $2, token_expira_en = $3
        WHERE id = $1 AND usado = FALSE AND anulado = FALSE`,
      [id, tokenHash, tokenExpiraEn],
    );
    return rowCount === 1;
  },

  /** Consume el token temporal: un solo uso, sin vencer y sin anular. Devuelve la cuenta. */
  async consumirToken(tokenHash) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE authentication.recuperacion_password SET token_usado = TRUE
        WHERE token_hash = $1 AND token_usado = FALSE AND anulado = FALSE AND token_expira_en > NOW()
        RETURNING cuenta_id`,
      [tokenHash],
    );
    return rows[0]?.cuenta_id ?? null;
  },
};

module.exports = recuperacionRepository;
