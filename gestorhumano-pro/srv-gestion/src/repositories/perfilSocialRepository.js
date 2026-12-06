const BaseDatos = require('../config/db');
const { PerfilSocial } = require('../models/dominio');

/** Patrón Repository: perfiles sociales (llave compuesta red_social_id + usuario_id). */
const SELECT = `
  SELECT p.red_social_id, p.usuario_id, p.url_perfil, r.nombre AS red_nombre,
         u.nombres || ' ' || u.apellidos AS persona_nombre
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    JOIN personal_management.usuario u ON u.id = p.usuario_id AND u.estado = 1`;

const perfilSocialRepository = {
  async listar() {
    const { rows } = await BaseDatos.consultar(`${SELECT} ORDER BY u.apellidos, u.nombres, r.nombre`);
    return rows.map(PerfilSocial.desdeFila);
  },

  async listarPorUsuario(usuarioId) {
    const { rows } = await BaseDatos.consultar(`${SELECT} WHERE p.usuario_id = $1 ORDER BY r.nombre`, [usuarioId]);
    return rows.map(PerfilSocial.desdeFila);
  },

  async listarPorUsuarios(ids) {
    const { rows } = await BaseDatos.consultar(`${SELECT} WHERE p.usuario_id = ANY($1::int[]) ORDER BY r.nombre`, [ids]);
    return rows.map(PerfilSocial.desdeFila);
  },

  async buscar(redSocialId, usuarioId) {
    const { rows } = await BaseDatos.consultar(`${SELECT} WHERE p.red_social_id = $1 AND p.usuario_id = $2`, [redSocialId, usuarioId]);
    return PerfilSocial.desdeFila(rows[0]);
  },

  async crear({ redSocialId, usuarioId, urlPerfil }) {
    await BaseDatos.consultar(
      'INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil) VALUES ($1, $2, $3)',
      [redSocialId, usuarioId, urlPerfil],
    );
    return perfilSocialRepository.buscar(redSocialId, usuarioId);
  },

  async actualizar(redSocialId, usuarioId, { urlPerfil }) {
    const { rowCount } = await BaseDatos.consultar(
      'UPDATE personal_management.perfil_social SET url_perfil = $3 WHERE red_social_id = $1 AND usuario_id = $2',
      [redSocialId, usuarioId, urlPerfil],
    );
    return rowCount ? perfilSocialRepository.buscar(redSocialId, usuarioId) : null;
  },

  async eliminar(redSocialId, usuarioId) {
    const { rowCount } = await BaseDatos.consultar(
      'DELETE FROM personal_management.perfil_social WHERE red_social_id = $1 AND usuario_id = $2',
      [redSocialId, usuarioId],
    );
    return rowCount === 1;
  },
};

module.exports = perfilSocialRepository;
