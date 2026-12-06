const { eventBus, EVENTOS } = require('./eventBus');
const emailService = require('../services/emailService');

/** Observadores registrados al arrancar la aplicación. */
function registrarObservadores() {
  const enviarCodigo = ({ cuenta, codigo }) => emailService.enviarCodigoVerificacion(cuenta, codigo);
  eventBus.suscribir(EVENTOS.CUENTA_REGISTRADA, enviarCodigo);
  eventBus.suscribir(EVENTOS.VERIFICACION_REENVIADA, enviarCodigo);
  eventBus.suscribir(EVENTOS.RECUPERACION_SOLICITADA, ({ cuenta, codigo }) => emailService.enviarCodigoRecuperacion(cuenta, codigo));
}

module.exports = { registrarObservadores };
