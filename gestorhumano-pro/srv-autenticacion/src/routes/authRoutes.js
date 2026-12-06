const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { requiereToken } = require('../middlewares/autenticacion');
const { manejarAsync: a } = require('../middlewares/errores');

const router = Router();

// Límite de peticiones para frenar fuerza bruta en las rutas sensibles.
const limite = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes. Intente de nuevo en unos minutos.', detalles: [] },
});

router.post('/registro', limite, a(authController.registro));
router.post('/verificar', limite, a(authController.verificar));
router.post('/reenviar-verificacion', limite, a(authController.reenviarVerificacion));
router.post('/login', limite, a(authController.login));

// Recuperación de contraseña (complementaria; no altera los endpoints obligatorios)
router.post('/recuperar-password', limite, a(authController.solicitarRecuperacion));
router.post('/recuperar-password/validar', limite, a(authController.validarCodigoRecuperacion));
router.post('/restablecer-password', limite, a(authController.restablecerPassword));

router.get('/google', a(authController.iniciarOAuth('google')));
router.get('/google/callback', a(authController.callbackOAuth('google')));
router.get('/facebook', a(authController.iniciarOAuth('facebook')));
router.get('/facebook/callback', a(authController.callbackOAuth('facebook')));

router.post('/oauth/token', limite, a(authController.canjearCodigo));
router.get('/oauth/resultado', authController.resultadoOAuth);

router.get('/perfil', requiereToken, a(authController.perfil));

module.exports = router;
