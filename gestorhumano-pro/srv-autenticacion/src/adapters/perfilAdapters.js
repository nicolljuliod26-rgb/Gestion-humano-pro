const { ErrorOAuth } = require('../utils/errores');

/**
 * Patrón Adapter: Google y Facebook devuelven perfiles con formatos distintos.
 * Cada adaptador los convierte al mismo "perfil común":
 *   { proveedor, idProveedor, correo, nombre }
 * para que el servicio de cuentas no dependa del formato de cada proveedor.
 */
class PerfilAdapter {
  constructor(datosProveedor) {
    this.datos = datosProveedor || {};
  }

  aPerfilComun() {
    throw new Error('aPerfilComun() debe implementarse');
  }

  static normalizarCorreo(correo) {
    return typeof correo === 'string' && correo.includes('@') ? correo.trim().toLowerCase() : null;
  }
}

class GoogleProfileAdapter extends PerfilAdapter {
  // Formato Google (OpenID userinfo): { sub, email, email_verified, name, given_name, picture }
  aPerfilComun() {
    if (!this.datos.sub) throw new ErrorOAuth('Google no entregó el identificador del usuario');
    const correo = PerfilAdapter.normalizarCorreo(this.datos.email);
    if (correo && this.datos.email_verified === false) {
      throw new ErrorOAuth('El correo de su cuenta de Google no está verificado');
    }
    return {
      proveedor: 'google',
      idProveedor: String(this.datos.sub),
      correo,
      nombre: this.datos.name || this.datos.given_name || (correo ? correo.split('@')[0] : 'Usuario de Google'),
    };
  }
}

class FacebookProfileAdapter extends PerfilAdapter {
  // Formato Facebook Graph (/me?fields=id,name,email): { id, name, email? }
  aPerfilComun() {
    if (!this.datos.id) throw new ErrorOAuth('Facebook no entregó el identificador del usuario');
    const correo = PerfilAdapter.normalizarCorreo(this.datos.email);
    return {
      proveedor: 'facebook',
      idProveedor: String(this.datos.id),
      correo,
      nombre: this.datos.name || (correo ? correo.split('@')[0] : 'Usuario de Facebook'),
    };
  }
}

module.exports = { PerfilAdapter, GoogleProfileAdapter, FacebookProfileAdapter };
