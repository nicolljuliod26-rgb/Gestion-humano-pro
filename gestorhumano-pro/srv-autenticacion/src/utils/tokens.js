const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

/** Valor aleatorio seguro para state y códigos de intercambio. */
const generarAleatorio = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');

/** Código numérico de 6 dígitos para la verificación de correo. */
const generarCodigoNumerico = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');

/** En la base solo se guarda el HMAC-SHA256 del valor, nunca el valor en claro. */
const hashSeguro = (valor) => crypto.createHmac('sha256', env.TOKEN_PEPPER).update(String(valor)).digest('hex');

function hashesIguales(a, b) {
  const ba = Buffer.from(String(a), 'hex');
  const bb = Buffer.from(String(b), 'hex');
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function firmarJwt(cuenta) {
  return jwt.sign({ sub: String(cuenta.id), correo: cuenta.correo }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function verificarJwt(token) {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
}

const minutosDesdeAhora = (minutos) => new Date(Date.now() + minutos * 60_000);

module.exports = {
  generarAleatorio,
  generarCodigoNumerico,
  hashSeguro,
  hashesIguales,
  firmarJwt,
  verificarJwt,
  minutosDesdeAhora,
};
