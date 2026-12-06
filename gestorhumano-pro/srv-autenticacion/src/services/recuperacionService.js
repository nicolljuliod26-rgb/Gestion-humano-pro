const env = require('../config/env');
const cuentaRepository = require('../repositories/cuentaRepository');
const recuperacionRepository = require('../repositories/recuperacionRepository');
const verificacionRepository = require('../repositories/verificacionRepository');
const { eventBus, EVENTOS } = require('../events/eventBus');
const { hashPassword } = require('../utils/password');
const { validar } = require('../validators/validador');
const { errores } = require('../utils/errores');
const tokens = require('../utils/tokens');

const RESPUESTA_GENERICA = {
  mensaje: 'Si existe una cuenta con ese correo, enviamos un código para restablecer la contraseña.',
  minutos: env.RECUPERACION_MINUTOS,
};
const hashCodigo = (cuentaId, codigo) => tokens.hashSeguro(`recuperacion:${cuentaId}:${codigo}`);

/**
 * Recuperación de contraseña (funcionalidad complementaria a la evaluación):
 *   1. solicitar(correo): envía un código de 6 dígitos por EmailJS (hash, 15 min, 5 intentos).
 *   2. validarCodigo(correo, codigo): consume el código y entrega un token temporal (10 min, un solo uso).
 *   3. restablecer(token, password): valida la contraseña, guarda el nuevo hash y anula lo pendiente.
 * La respuesta del paso 1 es la misma exista o no la cuenta, para no revelar qué correos están registrados.
 */
const recuperacionService = {
  async solicitar(datos) {
    const { correo } = validar(datos).correo().validar();
    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    if (!cuenta) return RESPUESTA_GENERICA;

    const ultima = await recuperacionRepository.ultimaSolicitud(cuenta.id);
    if (ultima && Date.now() - new Date(ultima.creada_en).getTime() < env.RECUPERACION_ESPERA_SEGUNDOS * 1000) {
      throw errores.demasiadas(`Espere ${env.RECUPERACION_ESPERA_SEGUNDOS} segundos antes de pedir otro código`);
    }

    await recuperacionRepository.anularActivas(cuenta.id);
    const codigo = tokens.generarCodigoNumerico();
    await recuperacionRepository.crear(cuenta.id, hashCodigo(cuenta.id, codigo), tokens.minutosDesdeAhora(env.RECUPERACION_MINUTOS));
    const { ok } = await eventBus.publicar(EVENTOS.RECUPERACION_SOLICITADA, { cuenta, codigo });
    if (!ok) throw errores.servicioNoDisponible('No fue posible enviar el correo. Intente de nuevo en unos minutos.');
    return RESPUESTA_GENERICA;
  },

  async validarCodigo(datos) {
    const { correo, codigo } = validar(datos)
      .correo()
      .patron('codigo', /^\d{6}$/, 'El código debe tener 6 dígitos')
      .validar();
    const invalido = (mensaje = 'Código inválido, ya usado o vencido') => errores.datosInvalidos([{ campo: 'codigo', mensaje }], 'Código inválido');

    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    const registro = cuenta ? await recuperacionRepository.obtenerActiva(cuenta.id) : null;
    if (!registro) throw invalido();
    if (new Date(registro.expira_en) <= new Date()) throw invalido('El código venció. Solicite uno nuevo.');
    if (registro.intentos >= env.CODIGO_MAX_INTENTOS) throw invalido('Se superó el número de intentos. Solicite un nuevo código.');

    if (!tokens.hashesIguales(registro.codigo_hash, hashCodigo(cuenta.id, codigo))) {
      const intentos = await recuperacionRepository.incrementarIntentos(registro.id);
      const restantes = Math.max(env.CODIGO_MAX_INTENTOS - intentos, 0);
      throw invalido(restantes ? `Código incorrecto. Intentos restantes: ${restantes}` : 'Código incorrecto. Se agotaron los intentos.');
    }

    const token = tokens.generarAleatorio();
    const canjeado = await recuperacionRepository.canjearPorToken(
      registro.id, tokens.hashSeguro(token), tokens.minutosDesdeAhora(env.TOKEN_RESTABLECER_MINUTOS),
    );
    if (!canjeado) throw invalido();
    return { tokenRestablecimiento: token, minutos: env.TOKEN_RESTABLECER_MINUTOS };
  },

  async restablecer(datos) {
    const { token, password } = validar(datos)
      .patron('token', /^[A-Za-z0-9_-]{20,100}$/, 'El token de restablecimiento no es válido')
      .passwordSegura()
      .validar();
    if (datos.confirmacion !== undefined && datos.confirmacion !== password) {
      throw errores.datosInvalidos([{ campo: 'confirmacion', mensaje: 'Las contraseñas no coinciden' }]);
    }
    const cuentaId = await recuperacionRepository.consumirToken(tokens.hashSeguro(token));
    if (!cuentaId) throw errores.noAutorizado('El enlace de restablecimiento es inválido, ya se usó o venció. Solicite un nuevo código.');

    await cuentaRepository.actualizarPassword(cuentaId, await hashPassword(password));
    await recuperacionRepository.anularActivas(cuentaId);
    await verificacionRepository.anularActivos(cuentaId); // la cuenta ya quedó verificada
    return { mensaje: 'Contraseña actualizada. Ya puede iniciar sesión con su nueva contraseña.' };
  },
};

module.exports = recuperacionService;
