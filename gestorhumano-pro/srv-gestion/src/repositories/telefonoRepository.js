const BaseDatos = require('../config/db');
const { Telefono } = require('../models/dominio');

/** Patrón Repository: SQL de teléfonos. Solo se listan los de personas activas. */
const SELECT = `
  SELECT t.id, t.numero, t.tipo, t.activo, t.usuario_id,
         u.nombres || ' ' || u.apellidos AS persona_nombre
    FROM personal_management.telefono t
    JOIN personal_management.usuario u ON u.id = t.usuario_id AND u.estado = 1`;

const telefonoRepository = {
  async listar() {
    const { rows } = await BaseDatos.consultar(`${SELECT} ORDER BY u.apellidos, u.nombres, t.id`);
    return rows.map(Telefono.desdeFila);
  },

  async listarPorUsuario(usuarioId) {
    const { rows } = await BaseDatos.consultar(`${SELECT} WHERE t.usuario_id = $1 ORDER BY t.id`, [usuarioId]);
    return rows.map(Telefono.desdeFila);
  },

  async listarPorUsuarios(ids) {
    const { rows } = await BaseDatos.consultar(`${SELECT} WHERE t.usuario_id = ANY($1::int[]) ORDER BY t.id`, [ids]);
    return rows.map(Telefono.desdeFila);
  },

  async buscarPorId(id) {
    const { rows } = await BaseDatos.consultar(`${SELECT} WHERE t.id = $1`, [id]);
    return Telefono.desdeFila(rows[0]);
  },

  async crear({ numero, tipo, activo, usuarioId }) {
    const { rows } = await BaseDatos.consultar(
      `INSERT INTO personal_management.telefono (numero, tipo, activo, usuario_id)
       VALUES ($1, $2, $3, $4) RETURNING id, numero, tipo, activo, usuario_id`,
      [numero, tipo, activo, usuarioId],
    );
    return Telefono.desdeFila(rows[0]);
  },

  async actualizar(id, { numero, tipo, activo, usuarioId }) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE personal_management.telefono SET numero = $2, tipo = $3, activo = $4, usuario_id = $5
        WHERE id = $1 RETURNING id, numero, tipo, activo, usuario_id`,
      [id, numero, tipo, activo, usuarioId],
    );
    return Telefono.desdeFila(rows[0]);
  },

  async eliminar(id) {
    const { rowCount } = await BaseDatos.consultar('DELETE FROM personal_management.telefono WHERE id = $1', [id]);
    return rowCount === 1;
  },
};

module.exports = telefonoRepository;
