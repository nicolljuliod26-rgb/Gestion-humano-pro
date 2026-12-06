const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { errores } = require('../utils/errores');

/** Verifica el JWT por sí mismo y conserva el token para reenviarlo a srv-gestion. */
function requiereToken(req, _res, next) {
  const [esquema, token] = String(req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) return next(errores.noAutorizado('Falta el token de acceso'));
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    req.cuenta = { id: Number(payload.sub), correo: payload.correo };
    req.token = token;
    return next();
  } catch (err) {
    return next(errores.noAutorizado(err.name === 'TokenExpiredError' ? 'El token expiró' : 'Token inválido'));
  }
}

module.exports = { requiereToken };
