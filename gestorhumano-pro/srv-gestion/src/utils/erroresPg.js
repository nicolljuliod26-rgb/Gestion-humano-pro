const { errores } = require('./errores');

/**
 * Traduce errores de PostgreSQL a errores HTTP.
 *  23505 (duplicado)          -> 409
 *  23503 (llave foránea)      -> 400 si se insertaba/actualizaba (referencia inexistente)
 *                                409 si se borraba (registro relacionado con otros datos)
 *  23514 / 22001 / 22P02 / 22007 -> 400
 */
function traducirErrorPg(err, { operacion = 'guardar', duplicado, relacionado, referencia } = {}) {
  switch (err?.code) {
    case '23505':
      return errores.conflicto(duplicado || 'El registro ya existe');
    case '23503':
      return operacion === 'eliminar'
        ? errores.conflicto(relacionado || 'No se puede eliminar: el registro tiene datos relacionados')
        : errores.datosInvalidos([], referencia || 'La referencia indicada no existe');
    case '23514':
    case '22001':
    case '22P02':
    case '22007':
    case '22008':
      return errores.datosInvalidos([], 'Los datos no cumplen las restricciones de la base de datos');
    default:
      return err;
  }
}

/** Ejecuta una operación del repositorio y traduce sus errores de base de datos. */
async function conTraduccion(fn, opciones) {
  try {
    return await fn();
  } catch (err) {
    throw traducirErrorPg(err, opciones);
  }
}

module.exports = { traducirErrorPg, conTraduccion };
