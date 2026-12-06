const env = require('../config/env');
const cuentaRepository = require('../repositories/cuentaRepository');
const verificacionRepository = require('../repositories/verificacionRepository');
const oauthRepository = require('../repositories/oauthRepository');
const FabricaEstrategias = require('../strategies/fabricaEstrategias');
const { eventBus, EVENTOS } = require('../events/eventBus');
const { hashPassword } = require('../utils/password');
const { validar } = require('../validators/validador');
const { errores, ErrorOAuth } = require('../utils/errores');
const tokens = require('../utils/tokens');

async function emitirCodigo(cuenta, evento) {
  await verificacionRepository.anularActivos(cuenta.id);
  const codigo = tokens.generarCodigoNumerico();
  await verificacionRepository.crear(cuenta.id, tokens.hashSeguro(`${cuenta.id}:${codigo}`), tokens.minutosDesdeAhora(env.CODIGO_MINUTOS));
  const { ok } = await eventBus.publicar(evento, { cuenta, codigo });
  return ok;
}

function sesion(cuenta) {
  return { token: tokens.firmarJwt(cuenta), tipo: 'Bearer', expiraEn: env.JWT_EXPIRES_IN, cuenta };
}

const authService = {
  async registrar(datos) {
    const { correo, password, nombre } = validar(datos)
      .correo()
      .passwordSegura()
      .texto('nombre', { etiqueta: 'El nombre', max: 100, min: 2 })
      .validar();

    if (await cuentaRepository.buscarPorCorreo(correo)) throw errores.conflicto('Ya existe una cuenta con ese correo');

    let cuenta;
    try {
      cuenta = await cuentaRepository.crear({ correo, nombre, passwordHash: await hashPassword(password) });
    } catch (err) {
      if (err.code === '23505') throw errores.conflicto('Ya existe una cuenta con ese correo');
      throw err;
    }
    const correoEnviado = await emitirCodigo(cuenta, EVENTOS.CUENTA_REGISTRADA);
    return { cuenta, correoEnviado };
  },

  async verificar(datos) {
    const { correo, codigo } = validar(datos)
      .correo()
      .patron('codigo', /^\d{6}$/, 'El código debe tener 6 dígitos')
      .validar();

    const invalido = () => errores.datosInvalidos([{ campo: 'codigo', mensaje: 'Código inválido, ya usado o vencido' }], 'Código inválido');
    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    if (!cuenta) throw invalido();
    if (cuenta.verificada) return { mensaje: 'La cuenta ya estaba verificada' };

    const registro = await verificacionRepository.obtenerActivo(cuenta.id);
    if (!registro) throw invalido();
    if (new Date(registro.expira_en) <= new Date()) {
      throw errores.datosInvalidos([{ campo: 'codigo', mensaje: 'El código venció. Solicite uno nuevo.' }], 'Código vencido');
    }
    if (registro.intentos >= env.CODIGO_MAX_INTENTOS) {
      throw errores.datosInvalidos([{ campo: 'codigo', mensaje: 'Se superó el número de intentos. Solicite un nuevo código.' }], 'Código bloqueado');
    }
    if (!tokens.hashesIguales(registro.codigo_hash, tokens.hashSeguro(`${cuenta.id}:${codigo}`))) {
      const intentos = await verificacionRepository.incrementarIntentos(registro.id);
      const restantes = Math.max(env.CODIGO_MAX_INTENTOS - intentos, 0);
      throw errores.datosInvalidos(
        [{ campo: 'codigo', mensaje: restantes ? `Código incorrecto. Intentos restantes: ${restantes}` : 'Código incorrecto. Se agotaron los intentos.' }],
        'Código incorrecto',
      );
    }
    if (!(await verificacionRepository.marcarUsado(registro.id))) throw invalido();
    await cuentaRepository.marcarVerificada(cuenta.id);
    return { mensaje: 'Correo verificado. Ya puede iniciar sesión.' };
  },

  async reenviarVerificacion(datos) {
    const { correo } = validar(datos).correo().validar();
    const respuesta = { mensaje: 'Si la cuenta existe y está pendiente de verificación, se envió un nuevo código.' };
    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    if (!cuenta || cuenta.verificada) return respuesta;

    const anterior = await verificacionRepository.obtenerActivo(cuenta.id);
    if (anterior && Date.now() - new Date(anterior.creada_en).getTime() < env.REENVIO_ESPERA_SEGUNDOS * 1000) {
      throw errores.demasiadas(`Espere ${env.REENVIO_ESPERA_SEGUNDOS} segundos antes de pedir otro código`);
    }
    const enviado = await emitirCodigo(cuenta, EVENTOS.VERIFICACION_REENVIADA);
    if (!enviado) throw errores.servicioNoDisponible('No fue posible enviar el correo. Intente de nuevo en unos minutos.');
    return respuesta;
  },

  async login(datos) {
    const cuenta = await FabricaEstrategias.crear('correo').autenticar(datos);
    return sesion(cuenta);
  },

  /**
   * Dirección de retorno pedida por el cliente (?redirect=). Solo se acepta si está en la lista
   * permitida (APP_REDIRECT_URL + APP_REDIRECT_URLS), para evitar redirecciones abiertas.
   * Sin ?redirect= se usa APP_REDIRECT_URL, como exige la evaluación.
   */
  resolverRedirect(redirect) {
    if (redirect === undefined || redirect === null || redirect === '') return null;
    const permitidas = [env.APP_REDIRECT_URL, ...env.APP_REDIRECT_URLS];
    if (typeof redirect !== 'string' || !permitidas.includes(redirect)) {
      throw errores.datosInvalidos([{ campo: 'redirect', mensaje: 'La dirección de retorno no está permitida' }]);
    }
    return redirect;
  },

  /** Paso 1 de OAuth: genera y guarda el state (con la dirección de retorno), devuelve la URL del proveedor. */
  async iniciarOAuth(proveedor, redirect) {
    const estrategia = FabricaEstrategias.crearOAuth(proveedor);
    const redirectUrl = authService.resolverRedirect(redirect);
    const state = tokens.generarAleatorio();
    await oauthRepository.guardarState(
      tokens.hashSeguro(state), estrategia.nombre, tokens.minutosDesdeAhora(env.OAUTH_STATE_MINUTOS), redirectUrl,
    );
    oauthRepository.limpiarVencidos().catch(() => {});
    return estrategia.urlAutorizacion(state);
  },

  /**
   * Paso 2 de OAuth: valida el state, autentica y devuelve { codigo, redirect }.
   * Los errores llevan err.redirect para volver al cliente que inició el flujo.
   */
  async completarOAuth(proveedor, query) {
    const estrategia = FabricaEstrategias.crearOAuth(proveedor);
    const { valido, redirectUrl } = typeof query.state === 'string'
      ? await oauthRepository.consumirState(tokens.hashSeguro(query.state), estrategia.nombre)
      : { valido: false, redirectUrl: null };
    try {
      if (query.error) {
        throw new ErrorOAuth(query.error === 'access_denied' ? 'Se canceló el inicio de sesión' : 'El proveedor devolvió un error');
      }
      if (!valido) throw new ErrorOAuth('La solicitud de inicio de sesión no es válida o expiró (state). Intente de nuevo.');
      const cuenta = await estrategia.autenticar({ code: typeof query.code === 'string' ? query.code : null });
      const codigo = tokens.generarAleatorio();
      await oauthRepository.guardarCodigoIntercambio(tokens.hashSeguro(codigo), cuenta.id, tokens.minutosDesdeAhora(env.CODIGO_INTERCAMBIO_MINUTOS));
      return { codigo, redirect: redirectUrl };
    } catch (err) {
      err.redirect = redirectUrl;
      throw err;
    }
  },

  /** El cliente cambia el código de un solo uso por el JWT. */
  async canjearCodigo(datos) {
    const { codigo } = validar(datos).patron('codigo', /^[A-Za-z0-9_-]{20,100}$/, 'El código no es válido').validar();
    const cuentaId = await oauthRepository.consumirCodigoIntercambio(tokens.hashSeguro(codigo));
    if (!cuentaId) throw errores.noAutorizado('El código es inválido, ya se usó o venció');
    const cuenta = await cuentaRepository.buscarPorId(cuentaId);
    if (!cuenta) throw errores.noAutorizado('La cuenta no existe');
    return sesion(cuenta);
  },

  async perfil(cuentaId) {
    const cuenta = await cuentaRepository.buscarPorId(cuentaId);
    if (!cuenta) throw errores.noEncontrado('La cuenta no existe');
    return cuenta;
  },
};

module.exports = authService;
