const redSocialRepository = require('../repositories/redSocialRepository');
const { validar, idDeRuta } = require('../validators/validador');
const { errores } = require('../utils/errores');
const { conTraduccion } = require('../utils/erroresPg');

const validarRed = (datos) => validar(datos).texto('nombre', 'El nombre de la red', 45).validar();
const DUPLICADA = 'Ya existe una red social con ese nombre';

const redSocialService = {
  listar: () => redSocialRepository.listar(),

  crear(datos) {
    const red = validarRed(datos);
    return conTraduccion(() => redSocialRepository.crear(red), { duplicado: DUPLICADA });
  },

  async actualizar(idParam, datos) {
    const id = idDeRuta(idParam);
    const red = validarRed(datos);
    const actualizada = await conTraduccion(() => redSocialRepository.actualizar(id, red), { duplicado: DUPLICADA });
    if (!actualizada) throw errores.noEncontrado('La red social no existe');
    return actualizada;
  },

  /** No se puede eliminar una red con perfiles asociados (409, por la llave foránea RESTRICT). */
  async eliminar(idParam) {
    const id = idDeRuta(idParam);
    const eliminada = await conTraduccion(() => redSocialRepository.eliminar(id), {
      operacion: 'eliminar',
      relacionado: 'No se puede eliminar la red social porque tiene perfiles asociados',
    });
    if (!eliminada) throw errores.noEncontrado('La red social no existe');
  },

  async exigirExistente(redSocialId) {
    const red = await redSocialRepository.buscarPorId(redSocialId);
    if (!red) throw errores.datosInvalidos([{ campo: 'redSocialId', mensaje: 'La red social indicada no existe' }], 'Referencia inexistente');
    return red;
  },
};

module.exports = redSocialService;
