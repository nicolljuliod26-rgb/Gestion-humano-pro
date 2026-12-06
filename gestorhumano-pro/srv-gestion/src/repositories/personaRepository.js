const BaseDatos = require('../config/db');
const { Persona } = require('../models/dominio');

/** Patrón Repository: SQL de personas (tabla usuario). Los listados muestran solo activas (estado = 1). */
const COLUMNAS = 'id, nombres, apellidos, fecha_nacimiento, ciudad, estado';

const personaRepository = {
  async listarActivas() {
    const { rows } = await BaseDatos.consultar(
      `SELECT ${COLUMNAS} FROM personal_management.usuario WHERE estado = 1 ORDER BY apellidos, nombres`,
    );
    return rows.map(Persona.desdeFila);
  },

  async buscarActiva(id) {
    const { rows } = await BaseDatos.consultar(
      `SELECT ${COLUMNAS} FROM personal_management.usuario WHERE id = $1 AND estado = 1`,
      [id],
    );
    return Persona.desdeFila(rows[0]);
  },

  async crear({ nombres, apellidos, fechaNacimiento, ciudad }) {
    const { rows } = await BaseDatos.consultar(
      `INSERT INTO personal_management.usuario (nombres, apellidos, fecha_nacimiento, ciudad)
       VALUES ($1, $2, $3, $4) RETURNING ${COLUMNAS}`,
      [nombres, apellidos, fechaNacimiento, ciudad],
    );
    return Persona.desdeFila(rows[0]);
  },

  async actualizar(id, { nombres, apellidos, fechaNacimiento, ciudad }) {
    const { rows } = await BaseDatos.consultar(
      `UPDATE personal_management.usuario
          SET nombres = $2, apellidos = $3, fecha_nacimiento = $4, ciudad = $5, actualizado_en = NOW()
        WHERE id = $1 AND estado = 1
        RETURNING ${COLUMNAS}`,
      [id, nombres, apellidos, fechaNacimiento, ciudad],
    );
    return Persona.desdeFila(rows[0]);
  },

  /** Borrado lógico: estado = 0. */
  async eliminarLogico(id) {
    const { rowCount } = await BaseDatos.consultar(
      'UPDATE personal_management.usuario SET estado = 0, actualizado_en = NOW() WHERE id = $1 AND estado = 1',
      [id],
    );
    return rowCount === 1;
  },
};

module.exports = personaRepository;
