const { ErrorHttp } = require('../utils/errores');

/** Envuelve controladores async para que cualquier error llegue al manejador central. */
const manejarAsync = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`, detalles: [] });
}

/** Manejador central: traduce errores a códigos HTTP sin exponer trazas ni SQL. */
// eslint-disable-next-line no-unused-vars
function manejadorErrores(err, req, res, _next) {
  if (err instanceof ErrorHttp) {
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido', detalles: [] });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'La petición es demasiado grande', detalles: [] });
  }
  if (err.message === 'Origen no permitido por CORS') {
    return res.status(403).json({ error: err.message, detalles: [] });
  }
  if (['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', '57P01', '53300'].includes(err.code)) {
    console.error('[error] Base de datos no disponible:', err.code, err.message);
    return res.status(503).json({ error: 'La base de datos no está disponible. Intente más tarde.', detalles: [] });
  }
  console.error('[error]', req.method, req.originalUrl, err);
  return res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = { manejarAsync, rutaNoEncontrada, manejadorErrores };
