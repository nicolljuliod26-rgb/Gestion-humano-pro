const personaRepository = require('../repositories/personaRepository');
const telefonoRepository = require('../repositories/telefonoRepository');
const perfilSocialRepository = require('../repositories/perfilSocialRepository');
const { validar, idDeRuta } = require('../validators/validador');
const { errores } = require('../utils/errores');
const { conTraduccion } = require('../utils/erroresPg');

/** Solo se aceptan los campos editables; edad y estado nunca se toman del cliente. */
const validarPersona = (datos) => validar(datos)
  .texto('nombres', 'Nombres', 60)
  .texto('apellidos', 'Apellidos', 60)
  .fechaPasada('fechaNacimiento', 'La fecha de nacimiento')
  .texto('ciudad', 'Ciudad', 60)
  .validar();

/** Agrega a cada persona sus teléfonos y perfiles con dos consultas (evita N+1). */
async function conRelaciones(personas) {
  if (!personas.length) return personas;
  const ids = personas.map((p) => p.id);
  const [telefonos, perfiles] = await Promise.all([
    telefonoRepository.listarPorUsuarios(ids),
    perfilSocialRepository.listarPorUsuarios(ids),
  ]);
  personas.forEach((p) => {
    p.telefonos = telefonos.filter((t) => t.usuarioId === p.id);
    p.perfiles = perfiles.filter((pf) => pf.usuarioId === p.id);
  });
  return personas;
}

const personaService = {
  listar: () => personaRepository.listarActivas(),

  /** Todas las personas activas con teléfonos y perfiles (lo consume srv-reportes). */
  async listarCompleto() {
    return conRelaciones(await personaRepository.listarActivas());
  },

  async obtener(idParam) {
    const persona = await personaRepository.buscarActiva(idDeRuta(idParam));
    if (!persona) throw errores.noEncontrado('La persona no existe');
    const [p] = await conRelaciones([persona]);
    return p;
  },

  async crear(datos) {
    return conTraduccion(() => personaRepository.crear(validarPersona(datos)));
  },

  async actualizar(idParam, datos) {
    const id = idDeRuta(idParam);
    const persona = await conTraduccion(() => personaRepository.actualizar(id, validarPersona(datos)));
    if (!persona) throw errores.noEncontrado('La persona no existe');
    return persona;
  },

  async eliminar(idParam) {
    if (!(await personaRepository.eliminarLogico(idDeRuta(idParam)))) throw errores.noEncontrado('La persona no existe');
  },

  /** Usado por teléfonos y perfiles: la persona referenciada debe existir y estar activa. */
  async exigirActiva(usuarioId, campo = 'usuarioId') {
    const persona = await personaRepository.buscarActiva(usuarioId);
    if (!persona) throw errores.datosInvalidos([{ campo, mensaje: 'La persona indicada no existe' }], 'Referencia inexistente');
    return persona;
  },
};

module.exports = personaService;
