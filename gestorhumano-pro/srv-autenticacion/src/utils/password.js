const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const LONGITUD = 64;

/** Hash con sal aleatoria usando crypto.scrypt. Formato: scrypt$<sal hex>$<hash hex> */
async function hashPassword(password) {
  const sal = crypto.randomBytes(16);
  const hash = await scrypt(password, sal, LONGITUD);
  return `scrypt$${sal.toString('hex')}$${hash.toString('hex')}`;
}

// Hash ficticio para igualar tiempos cuando el correo no existe (evita enumerar cuentas).
const HASH_FICTICIO = `scrypt$${'0'.repeat(32)}$${'0'.repeat(LONGITUD * 2)}`;

async function verificarPassword(password, almacenado) {
  const [algoritmo, salHex, hashHex] = String(almacenado || HASH_FICTICIO).split('$');
  if (algoritmo !== 'scrypt' || !salHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, 'hex');
  const calculado = await scrypt(String(password), Buffer.from(salHex, 'hex'), esperado.length);
  return almacenado != null && calculado.length === esperado.length && crypto.timingSafeEqual(calculado, esperado);
}

module.exports = { hashPassword, verificarPassword };
