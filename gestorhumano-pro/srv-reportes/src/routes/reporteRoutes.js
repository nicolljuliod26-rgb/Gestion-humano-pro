const { Router } = require('express');
const reporteController = require('../controllers/reporteController');
const { requiereToken } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../middlewares/errores');

const router = Router();
router.get('/personas', requiereToken, manejarAsync(reporteController.personas));

module.exports = router;
