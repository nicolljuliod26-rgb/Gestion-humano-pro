const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const rutas = require('./routes');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errores');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.length === 0 || env.CORS_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '50kb' }));

app.get('/', (_req, res) => {
  res.json({ servicio: 'srv-gestion', estado: 'activo', fecha: new Date().toISOString() });
});

app.use('/api', rutas);
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
