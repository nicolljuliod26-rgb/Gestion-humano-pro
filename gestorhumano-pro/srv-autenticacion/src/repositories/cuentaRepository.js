const BaseDatos = require('../config/db');
const Cuenta = require('../models/Cuenta');

/**
 * Patrón Repository: todo el SQL de cuentas e identidades vive aquí.
 * Consultas siempre parametrizadas ($1, $2...). Esquema: authentication.
 */
const SELECT_CUENTA = `
  SELECT c.id, c.correo, c.nombre, c.password_hash, c.verificada, c.creada_en,
         COALESCE(ARRAY_AGG(i.proveedor ORDER BY i.proveedor) FILTER (WHERE i.proveedor IS NOT NULL), '{}') AS proveedores
    FROM authentication.cuenta c
    LEFT JOIN authentication.identidad_proveedor i ON i.cuenta_id = c.id`;

const cuentaRepository = {
  async buscarPorCorreo(correo) {
    const { rows } = await BaseDatos.consultar(`${SELECT_CUENTA} WHERE c.correo = $1 GROUP BY c.id`, [correo]);
    return Cuenta.desdeFila(rows[0]);
  },

  async buscarPorId(id) {
    const { rows } = await BaseDatos.consultar(`${SELECT_CUENTA} WHERE c.id = $1 GROUP BY c.id`, [id]);
    return Cuenta.desdeFila(rows[0]);
  },

  async buscarPorIdentidad(proveedor, idProveedor) {
    const { rows } = await BaseDatos.consultar(
      `${SELECT_CUENTA}
        WHERE c.id = (SELECT cuenta_id FROM authentication.identidad_proveedor
                       WHERE proveedor = $1 AND id_proveedor = $2)
        GROUP BY c.id`,
      [proveedor, idProveedor],
    );
    return Cuenta.desdeFila(rows[0]);
  },

  async crear({ correo, nombre, passwordHash = null, verificada = false }) {
    const { rows } = await BaseDatos.consultar(
      `INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
       VALUES ($1, $2, $3, $4)
       RETURNING id, correo, nombre, password_hash, verificada, creada_en`,
      [correo, nombre, passwordHash, verificada],
    );
    return Cuenta.desdeFila(rows[0]);
  },

  async marcarVerificada(id) {
    await BaseDatos.consultar(
      'UPDATE authentication.cuenta SET verificada = TRUE, actualizada_en = NOW() WHERE id = $1',
      [id],
    );
  },

  /** Al vincular un proveedor a una cuenta NO verificada se anula su contraseña. */
  async anularPasswordYVerificar(id) {
    await BaseDatos.consultar(
      `UPDATE authentication.cuenta
          SET password_hash = NULL, verificada = TRUE, actualizada_en = NOW()
        WHERE id = $1`,
      [id],
    );
  },

  /**
   * Fija una nueva contraseña tras la recuperación. Quien recibió el código demostró
   * que el correo es suyo, así que la cuenta queda verificada.
   */
  async actualizarPassword(id, passwordHash) {
    await BaseDatos.consultar(
      `UPDATE authentication.cuenta
          SET password_hash = $2, verificada = TRUE, actualizada_en = NOW()
        WHERE id = $1`,
      [id, passwordHash],
    );
  },

  async vincularIdentidad(cuentaId, proveedor, idProveedor) {
    await BaseDatos.consultar(
      `INSERT INTO authentication.identidad_proveedor (cuenta_id, proveedor, id_proveedor)
       VALUES ($1, $2, $3)
       ON CONFLICT (cuenta_id, proveedor) DO UPDATE SET id_proveedor = EXCLUDED.id_proveedor`,
      [cuentaId, proveedor, idProveedor],
    );
  },
};

module.exports = cuentaRepository;
