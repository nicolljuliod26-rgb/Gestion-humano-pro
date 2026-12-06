const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const { registrarObservadores } = require('./events/listeners');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errores');

registrarObservadores();

const app = express();
app.set('trust proxy', 1); // Render y Vercel están detrás de un proxy HTTPS

// Nonce por petición para el único script en línea (página /oauth/resultado).
app.use((req, res, next) => {
  res.locals.nonce = crypto.randomBytes(16).toString('base64');
  next();
});
app.use(helmet({
  contentSecurityPolicy: {
    directives: { scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`] },
  },
}));

// CORS: orígenes permitidos desde CORS_ORIGINS. Sin encabezado Origin (app móvil, Postman) se permite.
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.length === 0 || env.CORS_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '20kb' }));

app.get('/', (_req, res) => {
  res.json({ servicio: 'srv-autenticacion', estado: 'activo', fecha: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
