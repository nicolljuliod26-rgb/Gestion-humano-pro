const env = require('../config/env');
const { ClienteHttp, ConReintentos, ConRegistroTiempos } = require('./clienteHttp');

// Cliente decorado: registro de tiempos + reintentos sobre el cliente base.
const cliente = new ConRegistroTiempos(
  new ConReintentos(new ClienteHttp({ timeoutMs: env.GESTION_TIMEOUT_MS }), { reintentos: env.GESTION_REINTENTOS }),
);

/** Consulta srv-gestion por HTTPS reenviando el token del usuario. No hay acceso a la base de datos. */
const gestionClient = {
  obtenerPersonasCompletas(token) {
    return cliente.obtenerJson(`${env.GESTION_URL}/api/usuarios/completo`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
  },
};

module.exports = gestionClient;
