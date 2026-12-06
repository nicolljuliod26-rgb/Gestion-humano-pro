const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { errores } = require('../utils/errores');

/**
 * Cada servicio verifica el JWT por sí mismo con el JWT_SECRET compartido.
 * Acepta el token sin importar si vino de correo, Google o Facebook (mismo formato).
 */
function requiereToken(req, _res, next) {
  const [esquema, token] = String(req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) return next(errores.noAutorizado('Falta el token de acceso'));
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    req.cuenta = { id: Number(payload.sub), correo: payload.correo };
    return next();
  } catch (err) {
    return next(errores.noAutorizado(err.name === 'TokenExpiredError' ? 'El token expiró' : 'Token inválido'));
  }
}

module.exports = { requiereToken };
