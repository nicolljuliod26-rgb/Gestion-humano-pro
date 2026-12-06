const BaseDatos = require('../config/db');
const { RedSocial } = require('../models/dominio');

/** Patrón Repository: catálogo de redes sociales. */
const redSocialRepository = {
  async listar() {
    const { rows } = await BaseDatos.consultar(
      `SELECT r.id, r.nombre, COUNT(p.usuario_id) AS total_perfiles
         FROM personal_management.red_social r
         LEFT JOIN personal_management.perfil_social p ON p.red_social_id = r.id
        GROUP BY r.id
        ORDER BY r.nombre`,
    );
    return rows.map(RedSocial.desdeFila);
  },

  async buscarPorId(id) {
    const { rows } = await BaseDatos.consultar('SELECT id, nombre FROM personal_management.red_social WHERE id = $1', [id]);
    return RedSocial.desdeFila(rows[0]);
  },

  async crear({ nombre }) {
    const { rows } = await BaseDatos.consultar(
      'INSERT INTO personal_management.red_social (nombre) VALUES ($1) RETURNING id, nombre',
      [nombre],
    );
    return RedSocial.desdeFila(rows[0]);
  },

  async actualizar(id, { nombre }) {
    const { rows } = await BaseDatos.consultar(
      'UPDATE personal_management.red_social SET nombre = $2 WHERE id = $1 RETURNING id, nombre',
      [id, nombre],
    );
    return RedSocial.desdeFila(rows[0]);
  },

  async eliminar(id) {
    const { rowCount } = await BaseDatos.consultar('DELETE FROM personal_management.red_social WHERE id = $1', [id]);
    return rowCount === 1;
  },
};

module.exports = redSocialRepository;
