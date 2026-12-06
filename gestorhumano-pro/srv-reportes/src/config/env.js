require('dotenv').config({ quiet: true });

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno obligatoria ${nombre}`);
  return valor;
}

const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || process.env.SERVER_PORT || 3002),
  JWT_SECRET: requerida('JWT_SECRET'),
  // Dirección pública HTTPS de srv-gestion (sin barra final). Ej: https://srv-gestion.onrender.com
  GESTION_URL: requerida('GESTION_URL').replace(/\/+$/, ''),
  // Render gratuito tarda ~1 minuto en despertar: tiempo de espera amplio por intento.
  GESTION_TIMEOUT_MS: Number(process.env.GESTION_TIMEOUT_MS || 60_000),
  GESTION_REINTENTOS: Number(process.env.GESTION_REINTENTOS || 1),
  CORS_ORIGINS: (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean),
  ZONA_HORARIA: process.env.ZONA_HORARIA || 'America/Bogota',
});

module.exports = env;
