const cuentaRepository = require('../repositories/cuentaRepository');
const { ErrorOAuth } = require('../utils/errores');

/** Reglas de vinculación de cuentas para los ingresos con Google y Facebook. */
const cuentaService = {
  /**
   * Una sola cuenta por correo:
   * 1. Si la identidad del proveedor ya está vinculada, se usa esa cuenta.
   * 2. Si el proveedor no entrega correo, error claro.
   * 3. Si ya existe una cuenta con ese correo, se vincula la identidad.
   *    Si esa cuenta no estaba verificada, se anula su contraseña (nadie se apropia de un correo ajeno).
   * 4. Si no existe, se crea verificada (el proveedor ya confirmó el correo) y sin contraseña.
   */
  async vincularOCrearDesdePerfil(perfil) {
    const yaVinculada = await cuentaRepository.buscarPorIdentidad(perfil.proveedor, perfil.idProveedor);
    if (yaVinculada) return yaVinculada;

    if (!perfil.correo) {
      throw new ErrorOAuth(
        `Su cuenta de ${perfil.proveedor === 'facebook' ? 'Facebook' : 'Google'} no entregó un correo electrónico. `
        + 'Autorice el permiso de correo o regístrese con su correo.',
      );
    }

    let cuenta = await cuentaRepository.buscarPorCorreo(perfil.correo);
    if (cuenta) {
      if (!cuenta.verificada) await cuentaRepository.anularPasswordYVerificar(cuenta.id);
    } else {
      try {
        cuenta = await cuentaRepository.crear({ correo: perfil.correo, nombre: perfil.nombre, verificada: true });
      } catch (err) {
        if (err.code !== '23505') throw err; // carrera: otra petición creó la cuenta
        cuenta = await cuentaRepository.buscarPorCorreo(perfil.correo);
      }
    }
    await cuentaRepository.vincularIdentidad(cuenta.id, perfil.proveedor, perfil.idProveedor);
    return cuentaRepository.buscarPorId(cuenta.id);
  },
};

module.exports = cuentaService;
