const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const reporteRoutes = require('./routes/reporteRoutes');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errores');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.length === 0 || env.CORS_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS'));
  },
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Disposition'], // el frontend lee el nombre del archivo
}));

app.get('/', (_req, res) => {
  res.json({ servicio: 'srv-reportes', estado: 'activo', fecha: new Date().toISOString() });
});

app.use('/api/reportes', reporteRoutes);
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
