require('dotenv').config({ quiet: true });

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno obligatoria ${nombre}`);
  return valor;
}

const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || process.env.SERVER_PORT || 3001),
  DATABASE_URL: requerida('DATABASE_URL'),
  DB_SSL: process.env.DB_SSL !== 'false',
  JWT_SECRET: requerida('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  // Secreto para el HMAC de códigos y tokens de un solo uso. Si no se define se deriva de JWT_SECRET.
  TOKEN_PEPPER: process.env.TOKEN_PEPPER || `pepper:${process.env.JWT_SECRET}`,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean),
  APP_REDIRECT_URL: process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',
  // Direcciones adicionales a las que un cliente puede pedir volver (?redirect=), separadas por coma.
  // Ej.: https://mi-frontend.vercel.app/oauth/resultado,gestorhumano://auth
  APP_REDIRECT_URLS: (process.env.APP_REDIRECT_URLS || '').split(',').map((u) => u.trim()).filter(Boolean),

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback',

  FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID || '',
  FACEBOOK_APP_SECRET: process.env.FACEBOOK_APP_SECRET || '',
  FACEBOOK_CALLBACK_URL: process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:3001/api/auth/facebook/callback',
  FACEBOOK_API_VERSION: process.env.FACEBOOK_API_VERSION || 'v21.0',

  EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID || '',
  EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID || '',
  EMAILJS_TEMPLATE_RECUPERACION_ID: process.env.EMAILJS_TEMPLATE_RECUPERACION_ID || '',
  EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY || '',
  EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY || '',
  // SOLO para pruebas locales: "consola" imprime el código en el log en lugar de enviarlo.
  // En producción se ignora y siempre se usa EmailJS.
  EMAIL_MODO: process.env.EMAIL_MODO || 'emailjs',

  CODIGO_MINUTOS: 15,
  CODIGO_MAX_INTENTOS: 5,
  REENVIO_ESPERA_SEGUNDOS: 30,
  OAUTH_STATE_MINUTOS: 10,
  CODIGO_INTERCAMBIO_MINUTOS: 5,
  RECUPERACION_MINUTOS: 15,
  RECUPERACION_ESPERA_SEGUNDOS: 60,
  TOKEN_RESTABLECER_MINUTOS: 10,
});

module.exports = env;
