require('dotenv').config({ quiet: true });

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno obligatoria ${nombre}`);
  return valor;
}

const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || process.env.SERVER_PORT || 3000),
  DATABASE_URL: requerida('DATABASE_URL'),
  DB_SSL: process.env.DB_SSL !== 'false',
  JWT_SECRET: requerida('JWT_SECRET'),
  CORS_ORIGINS: (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean),
});

module.exports = env;
