const telefonoRepository = require('../repositories/telefonoRepository');
const personaService = require('./personaService');
const { validar, idDeRuta } = require('../validators/validador');
const { errores } = require('../utils/errores');
const { conTraduccion } = require('../utils/erroresPg');

const validarTelefono = (datos, activoPorDefecto) => validar(datos)
  .telefono('numero')
  .tipoTelefono('tipo')
  .entero('usuarioId', 'usuarioId')
  .booleanoOpcional('activo', activoPorDefecto)
  .validar();

const telefonoService = {
  listar: () => telefonoRepository.listar(),

  async listarPorUsuario(usuarioIdParam) {
    const usuarioId = idDeRuta(usuarioIdParam, 'usuarioId');
    const persona = await personaService.exigirActiva(usuarioId).catch(() => null);
    if (!persona) throw errores.noEncontrado('La persona no existe');
    return telefonoRepository.listarPorUsuario(usuarioId);
  },

  async crear(datos) {
    const t = validarTelefono(datos, true);
    await personaService.exigirActiva(t.usuarioId);
    return conTraduccion(() => telefonoRepository.crear(t), { referencia: 'La persona indicada no existe' });
  },

  async actualizar(idParam, datos) {
    const id = idDeRuta(idParam);
    const actual = await telefonoRepository.buscarPorId(id);
    if (!actual) throw errores.noEncontrado('El teléfono no existe');
    const t = validarTelefono(datos, actual.activo); // si no se envía "activo" se conserva
    await personaService.exigirActiva(t.usuarioId);
    return conTraduccion(() => telefonoRepository.actualizar(id, t), { referencia: 'La persona indicada no existe' });
  },

  async eliminar(idParam) {
    if (!(await telefonoRepository.eliminar(idDeRuta(idParam)))) throw errores.noEncontrado('El teléfono no existe');
  },
};

module.exports = telefonoService;
