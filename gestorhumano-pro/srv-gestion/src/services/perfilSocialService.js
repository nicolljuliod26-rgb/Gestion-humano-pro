const perfilSocialRepository = require('../repositories/perfilSocialRepository');
const personaService = require('./personaService');
const redSocialService = require('./redSocialService');
const { validar, idDeRuta } = require('../validators/validador');
const { errores } = require('../utils/errores');
const { conTraduccion } = require('../utils/erroresPg');

const perfilSocialService = {
  listar: () => perfilSocialRepository.listar(),

  async listarPorUsuario(usuarioIdParam) {
    const usuarioId = idDeRuta(usuarioIdParam, 'usuarioId');
    const persona = await personaService.exigirActiva(usuarioId).catch(() => null);
    if (!persona) throw errores.noEncontrado('La persona no existe');
    return perfilSocialRepository.listarPorUsuario(usuarioId);
  },

  async crear(datos) {
    const p = validar(datos)
      .entero('redSocialId', 'redSocialId')
      .entero('usuarioId', 'usuarioId')
      .url('urlPerfil', 'La dirección del perfil', 255)
      .validar();
    await Promise.all([redSocialService.exigirExistente(p.redSocialId), personaService.exigirActiva(p.usuarioId)]);
    // Llave primaria compuesta: una persona no puede tener dos perfiles en la misma red (409)
    return conTraduccion(() => perfilSocialRepository.crear(p), {
      duplicado: 'La persona ya tiene un perfil en esa red social',
    });
  },

  async actualizar(redParam, usuarioParam, datos) {
    const redSocialId = idDeRuta(redParam, 'redSocialId');
    const usuarioId = idDeRuta(usuarioParam, 'usuarioId');
    const { urlPerfil } = validar(datos).url('urlPerfil', 'La dirección del perfil', 255).validar();
    const perfil = await perfilSocialRepository.actualizar(redSocialId, usuarioId, { urlPerfil });
    if (!perfil) throw errores.noEncontrado('El perfil social no existe');
    return perfil;
  },

  async eliminar(redParam, usuarioParam) {
    const eliminado = await perfilSocialRepository.eliminar(idDeRuta(redParam, 'redSocialId'), idDeRuta(usuarioParam, 'usuarioId'));
    if (!eliminado) throw errores.noEncontrado('El perfil social no existe');
  },
};

module.exports = perfilSocialService;
