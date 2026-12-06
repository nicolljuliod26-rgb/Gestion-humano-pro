const { verificarJwt } = require('../utils/tokens');
const { errores } = require('../utils/errores');

/** Verifica el JWT del encabezado Authorization: Bearer <token>. Responde 401 si falta, es falso o expiró. */
function requiereToken(req, _res, next) {
  const [esquema, token] = String(req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) return next(errores.noAutorizado('Falta el token de acceso'));
  try {
    const payload = verificarJwt(token);
    req.cuenta = { id: Number(payload.sub), correo: payload.correo };
    return next();
  } catch (err) {
    return next(errores.noAutorizado(err.name === 'TokenExpiredError' ? 'El token expiró' : 'Token inválido'));
  }
}

module.exports = { requiereToken };
