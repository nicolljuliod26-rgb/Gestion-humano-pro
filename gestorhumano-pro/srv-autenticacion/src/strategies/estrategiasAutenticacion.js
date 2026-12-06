const env = require('../config/env');
const cuentaRepository = require('../repositories/cuentaRepository');
const cuentaService = require('../services/cuentaService');
const { verificarPassword } = require('../utils/password');
const { validar } = require('../validators/validador');
const { errores, ErrorOAuth } = require('../utils/errores');
const { GoogleProfileAdapter, FacebookProfileAdapter } = require('../adapters/perfilAdapters');

/**
 * Patrón Strategy: una estrategia por método de ingreso (correo, Google, Facebook).
 * Todas exponen autenticar(datos) y devuelven una Cuenta; el resto del sistema
 * (emisión del JWT) es igual sin importar la estrategia usada.
 */
class EstrategiaAutenticacion {
  get nombre() { throw new Error('nombre no implementado'); }
  // eslint-disable-next-line no-unused-vars
  async autenticar(datos) { throw new Error('autenticar() no implementado'); }
}

/** Correo y contraseña. */
class EstrategiaCorreo extends EstrategiaAutenticacion {
  get nombre() { return 'correo'; }

  async autenticar(datos) {
    const { correo, password } = validar(datos).correo().requerido('password', 'La contraseña').validar();
    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    // Se verifica siempre (con hash ficticio si no hay cuenta) para no revelar qué correos existen.
    const valida = await verificarPassword(password, cuenta?.passwordHash);
    if (!cuenta || !valida) throw errores.noAutorizado('Correo o contraseña incorrectos');
    if (!cuenta.verificada) throw errores.prohibido('La cuenta no está verificada. Revise su correo o solicite un nuevo código.');
    return cuenta;
  }
}

async function pedirJson(url, opciones, contexto) {
  let respuesta;
  try {
    respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(15_000) });
  } catch (err) {
    throw new ErrorOAuth(`No fue posible comunicarse con ${contexto}`, err);
  }
  let cuerpo = {};
  try { cuerpo = await respuesta.json(); } catch { /* respuesta sin JSON */ }
  if (!respuesta.ok) {
    console.error(`[oauth] ${contexto} respondió ${respuesta.status}:`, JSON.stringify(cuerpo).slice(0, 300));
    throw new ErrorOAuth(`${contexto} rechazó la autorización. Intente de nuevo.`);
  }
  return cuerpo;
}

/**
 * Base de las estrategias OAuth 2.0 (Authorization Code).
 * autenticar() sigue siempre los mismos pasos; cada proveedor define los suyos.
 */
class EstrategiaOAuth extends EstrategiaAutenticacion {
  urlAutorizacion(/* state */) { throw new Error('urlAutorizacion() no implementado'); }
  async intercambiarCodigo(/* code */) { throw new Error('intercambiarCodigo() no implementado'); }
  async obtenerDatosPerfil(/* tokens */) { throw new Error('obtenerDatosPerfil() no implementado'); }
  crearAdaptador(/* datos */) { throw new Error('crearAdaptador() no implementado'); }
  estaConfigurada() { return false; }

  async autenticar({ code }) {
    if (!code) throw new ErrorOAuth('El proveedor no devolvió el código de autorización');
    const tokens = await this.intercambiarCodigo(code);
    const datos = await this.obtenerDatosPerfil(tokens);
    const perfil = this.crearAdaptador(datos).aPerfilComun();
    return cuentaService.vincularOCrearDesdePerfil(perfil);
  }
}

class EstrategiaGoogle extends EstrategiaOAuth {
  get nombre() { return 'google'; }
  estaConfigurada() { return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET); }

  urlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: env.GOOGLE_CALLBACK_URL,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }

  intercambiarCodigo(code) {
    return pedirJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_CALLBACK_URL,
        grant_type: 'authorization_code',
      }),
    }, 'Google');
  }

  obtenerDatosPerfil(tokens) {
    return pedirJson('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    }, 'Google');
  }

  crearAdaptador(datos) { return new GoogleProfileAdapter(datos); }
}

class EstrategiaFacebook extends EstrategiaOAuth {
  get nombre() { return 'facebook'; }
  estaConfigurada() { return Boolean(env.FACEBOOK_APP_ID && env.FACEBOOK_APP_SECRET); }

  urlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      redirect_uri: env.FACEBOOK_CALLBACK_URL,
      response_type: 'code',
      scope: 'email,public_profile',
      state,
    });
    return `https://www.facebook.com/${env.FACEBOOK_API_VERSION}/dialog/oauth?${params}`;
  }

  intercambiarCodigo(code) {
    const params = new URLSearchParams({
      client_id: env.FACEBOOK_APP_ID,
      client_secret: env.FACEBOOK_APP_SECRET,
      redirect_uri: env.FACEBOOK_CALLBACK_URL,
      code,
    });
    return pedirJson(`https://graph.facebook.com/${env.FACEBOOK_API_VERSION}/oauth/access_token?${params}`, {}, 'Facebook');
  }

  obtenerDatosPerfil(tokens) {
    const params = new URLSearchParams({ fields: 'id,name,email', access_token: tokens.access_token });
    return pedirJson(`https://graph.facebook.com/${env.FACEBOOK_API_VERSION}/me?${params}`, {}, 'Facebook');
  }

  crearAdaptador(datos) { return new FacebookProfileAdapter(datos); }
}

module.exports = {
  EstrategiaAutenticacion,
  EstrategiaCorreo,
  EstrategiaOAuth,
  EstrategiaGoogle,
  EstrategiaFacebook,
};
