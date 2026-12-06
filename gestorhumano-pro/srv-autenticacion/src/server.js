const app = require('./app');
const env = require('./config/env');

const servidor = app.listen(env.PORT, () => {
  console.log(`srv-autenticacion escuchando en el puerto ${env.PORT}`);
});

// Un error no controlado se registra, pero no detiene el servicio.
process.on('unhandledRejection', (razon) => console.error('[proceso] Promesa rechazada sin manejar:', razon));
process.on('SIGTERM', () => servidor.close(() => process.exit(0)));
