const { Router } = require('express');
const { requiereToken } = require('../middlewares/autenticacion');
const { manejarAsync: a } = require('../middlewares/errores');
const {
  estadisticaController: ec, personaController: pc, telefonoController: tc, redSocialController: rc, perfilSocialController: psc,
} = require('../controllers/gestionControllers');

const router = Router();
router.use(requiereToken); // todas las rutas de /api exigen token

// Resumen para el panel (web y móvil): conteos y actividad reales
router.get('/estadisticas', a(ec.resumen));

// Personas
router.get('/usuarios', a(pc.listar));
router.get('/usuarios/completo', a(pc.listarCompleto)); // personas + teléfonos + perfiles (para reportes)
router.get('/usuarios/:id', a(pc.obtener));
router.post('/usuarios', a(pc.crear));
router.put('/usuarios/:id', a(pc.actualizar));
router.delete('/usuarios/:id', a(pc.eliminar));

// Teléfonos
router.get('/telefonos', a(tc.listar));
router.get('/telefonos/usuario/:usuarioId', a(tc.listarPorUsuario));
router.post('/telefonos', a(tc.crear));
router.put('/telefonos/:id', a(tc.actualizar));
router.delete('/telefonos/:id', a(tc.eliminar));

// Redes sociales
router.get('/redes-sociales', a(rc.listar));
router.post('/redes-sociales', a(rc.crear));
router.put('/redes-sociales/:id', a(rc.actualizar));
router.delete('/redes-sociales/:id', a(rc.eliminar));

// Perfiles sociales
router.get('/perfiles-sociales', a(psc.listar));
router.get('/perfiles-sociales/usuario/:usuarioId', a(psc.listarPorUsuario));
router.post('/perfiles-sociales', a(psc.crear));
router.put('/perfiles-sociales/:redSocialId/:usuarioId', a(psc.actualizar));
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', a(psc.eliminar));

module.exports = router;
