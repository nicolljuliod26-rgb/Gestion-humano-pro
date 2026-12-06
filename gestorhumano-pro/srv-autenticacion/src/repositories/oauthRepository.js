const BaseDatos = require('../config/db');

/** Patrón Repository: state de OAuth y códigos de intercambio, persistidos en la base. */
const oauthRepository = {
  /** Guarda el state con la dirección de retorno elegida por el cliente (ya validada contra la lista permitida). */
  async guardarState(stateHash, proveedor, expiraEn, redirectUrl = null) {
    await BaseDatos.consultar(
      'INSERT INTO authentication.oauth_state (state_hash, proveedor, expira_en, redirect_url) VALUES ($1, $2, $3, $4)',
      [stateHash, proveedor, expiraEn, redirectUrl],
    );
  },

  /**
   * Consume el state de forma atómica: solo sirve una vez, para ese proveedor y sin vencer.
   * Devuelve { valido, redirectUrl }.
   */
  async consumirState(stateHash, proveedor) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE authentication.oauth_state SET usado = TRUE
        WHERE state_hash = $1 AND proveedor = $2 AND usado = FALSE AND expira_en > NOW()
        RETURNING redirect_url`,
      [stateHash, proveedor],
    );
    return { valido: rows.length === 1, redirectUrl: rows[0]?.redirect_url ?? null };
  },

  async guardarCodigoIntercambio(codigoHash, cuentaId, expiraEn) {
    await BaseDatos.consultar(
      'INSERT INTO authentication.codigo_intercambio (codigo_hash, cuenta_id, expira_en) VALUES ($1, $2, $3)',
      [codigoHash, cuentaId, expiraEn],
    );
  },

  /** Devuelve el id de la cuenta si el código es válido, y lo marca como usado en la misma sentencia. */
  async consumirCodigoIntercambio(codigoHash) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE authentication.codigo_intercambio SET usado = TRUE
        WHERE codigo_hash = $1 AND usado = FALSE AND expira_en > NOW()
        RETURNING cuenta_id`,
      [codigoHash],
    );
    return rows[0]?.cuenta_id ?? null;
  },

  /** Limpieza de registros vencidos (se ejecuta de forma oportunista). */
  async limpiarVencidos() {
    await BaseDatos.consultar("DELETE FROM authentication.oauth_state WHERE expira_en < NOW() - INTERVAL '1 day'");
    await BaseDatos.consultar("DELETE FROM authentication.codigo_intercambio WHERE expira_en < NOW() - INTERVAL '1 day'");
  },
};

module.exports = oauthRepository;
