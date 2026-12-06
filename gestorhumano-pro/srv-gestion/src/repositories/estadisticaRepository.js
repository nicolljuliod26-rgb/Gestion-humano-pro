const BaseDatos = require('../config/db');

/** Patrón Repository: consultas agregadas para el panel (solo lectura, datos reales). */
const estadisticaRepository = {
  async conteoPersonas() {
    const { rows } = await BaseDatos.consultar(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE estado = 1)::int AS activas,
              COUNT(*) FILTER (WHERE estado = 0)::int AS eliminadas
         FROM personal_management.usuario`,
    );
    return rows[0];
  },

  async telefonosPorTipo() {
    const { rows } = await BaseDatos.consultar(
      `SELECT t.tipo, COUNT(*)::int AS total, COUNT(*) FILTER (WHERE t.activo)::int AS activos
         FROM personal_management.telefono t
         JOIN personal_management.usuario u ON u.id = t.usuario_id AND u.estado = 1
        GROUP BY t.tipo ORDER BY total DESC`,
    );
    return rows;
  },

  async perfilesPorRed() {
    const { rows } = await BaseDatos.consultar(
      `SELECT r.id, r.nombre, COUNT(u.id)::int AS total
         FROM personal_management.red_social r
         LEFT JOIN personal_management.perfil_social p ON p.red_social_id = r.id
         LEFT JOIN personal_management.usuario u ON u.id = p.usuario_id AND u.estado = 1
        GROUP BY r.id ORDER BY total DESC, r.nombre`,
    );
    return rows;
  },

  async personasPorCiudad() {
    const { rows } = await BaseDatos.consultar(
      `SELECT ciudad, COUNT(*)::int AS total FROM personal_management.usuario
        WHERE estado = 1 GROUP BY ciudad ORDER BY total DESC, ciudad`,
    );
    return rows;
  },

  async fechasNacimientoActivas() {
    const { rows } = await BaseDatos.consultar(
      'SELECT fecha_nacimiento FROM personal_management.usuario WHERE estado = 1',
    );
    return rows.map((r) => r.fecha_nacimiento);
  },

  /** Personas registradas por mes en los últimos meses (incluye meses sin registros). */
  async registrosPorMes(meses = 6) {
    const { rows } = await BaseDatos.consultar(
      `SELECT TO_CHAR(m.mes, 'YYYY-MM') AS mes, COUNT(u.id)::int AS total
         FROM GENERATE_SERIES(
                DATE_TRUNC('month', NOW() AT TIME ZONE 'America/Bogota') - ($1::int - 1) * INTERVAL '1 month',
                DATE_TRUNC('month', NOW() AT TIME ZONE 'America/Bogota'),
                INTERVAL '1 month') AS m(mes)
         LEFT JOIN personal_management.usuario u
                ON DATE_TRUNC('month', u.creado_en AT TIME ZONE 'America/Bogota') = m.mes
        GROUP BY m.mes ORDER BY m.mes`,
      [meses],
    );
    return rows;
  },

  /** Últimos movimientos sobre personas, a partir de las fechas reales de creación y edición. */
  async actividadReciente(limite = 8) {
    const { rows } = await BaseDatos.consultar(
      `SELECT id, nombres, apellidos, estado, creado_en, actualizado_en
         FROM personal_management.usuario
        ORDER BY GREATEST(creado_en, actualizado_en) DESC
        LIMIT $1`,
      [limite],
    );
    return rows;
  },
};

module.exports = estadisticaRepository;
