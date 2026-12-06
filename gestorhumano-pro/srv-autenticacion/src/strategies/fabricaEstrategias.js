const { errores } = require('../utils/errores');
const { EstrategiaCorreo, EstrategiaGoogle, EstrategiaFacebook } = require('./estrategiasAutenticacion');

/**
 * Patrón Factory Method: crea la estrategia de autenticación según el método pedido
 * ("correo", "google" o "facebook"). Los controladores no conocen las clases concretas;
 * agregar un proveedor nuevo solo exige registrarlo aquí.
 */
class FabricaEstrategias {
  static #registro = {
    correo: () => new EstrategiaCorreo(),
    google: () => new EstrategiaGoogle(),
    facebook: () => new EstrategiaFacebook(),
  };

  static crear(metodo) {
    const constructor = FabricaEstrategias.#registro[String(metodo || '').toLowerCase()];
    if (!constructor) throw errores.noEncontrado(`Método de autenticación no soportado: ${metodo}`);
    return constructor();
  }

  static crearOAuth(proveedor) {
    const estrategia = FabricaEstrategias.crear(proveedor);
    if (estrategia.nombre === 'correo') throw errores.noEncontrado('Proveedor OAuth no soportado');
    if (!estrategia.estaConfigurada()) {
      throw errores.servicioNoDisponible(`El ingreso con ${estrategia.nombre} no está configurado en el servidor`);
    }
    return estrategia;
  }
}

module.exports = FabricaEstrategias;
