const personaService = require('../services/personaService');
const telefonoService = require('../services/telefonoService');
const redSocialService = require('../services/redSocialService');
const perfilSocialService = require('../services/perfilSocialService');
const estadisticaService = require('../services/estadisticaService');

/** Los controladores solo traducen HTTP <-> servicios: no contienen SQL ni reglas de negocio. */
const personaController = {
  listar: async (_req, res) => res.json(await personaService.listar()),
  listarCompleto: async (_req, res) => res.json(await personaService.listarCompleto()),
  obtener: async (req, res) => res.json(await personaService.obtener(req.params.id)),
  crear: async (req, res) => res.status(201).json(await personaService.crear(req.body)),
  actualizar: async (req, res) => res.json(await personaService.actualizar(req.params.id, req.body)),
  eliminar: async (req, res) => {
    await personaService.eliminar(req.params.id);
    res.json({ mensaje: 'Persona eliminada' });
  },
};

const telefonoController = {
  listar: async (_req, res) => res.json(await telefonoService.listar()),
  listarPorUsuario: async (req, res) => res.json(await telefonoService.listarPorUsuario(req.params.usuarioId)),
  crear: async (req, res) => res.status(201).json(await telefonoService.crear(req.body)),
  actualizar: async (req, res) => res.json(await telefonoService.actualizar(req.params.id, req.body)),
  eliminar: async (req, res) => {
    await telefonoService.eliminar(req.params.id);
    res.json({ mensaje: 'Teléfono eliminado' });
  },
};

const redSocialController = {
  listar: async (_req, res) => res.json(await redSocialService.listar()),
  crear: async (req, res) => res.status(201).json(await redSocialService.crear(req.body)),
  actualizar: async (req, res) => res.json(await redSocialService.actualizar(req.params.id, req.body)),
  eliminar: async (req, res) => {
    await redSocialService.eliminar(req.params.id);
    res.json({ mensaje: 'Red social eliminada' });
  },
};

const perfilSocialController = {
  listar: async (_req, res) => res.json(await perfilSocialService.listar()),
  listarPorUsuario: async (req, res) => res.json(await perfilSocialService.listarPorUsuario(req.params.usuarioId)),
  crear: async (req, res) => res.status(201).json(await perfilSocialService.crear(req.body)),
  actualizar: async (req, res) => res.json(
    await perfilSocialService.actualizar(req.params.redSocialId, req.params.usuarioId, req.body),
  ),
  eliminar: async (req, res) => {
    await perfilSocialService.eliminar(req.params.redSocialId, req.params.usuarioId);
    res.json({ mensaje: 'Perfil social eliminado' });
  },
};

const estadisticaController = {
  resumen: async (_req, res) => res.json(await estadisticaService.resumen()),
};

module.exports = { estadisticaController, personaController, telefonoController, redSocialController, perfilSocialController };
