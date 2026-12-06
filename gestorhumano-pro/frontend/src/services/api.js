/**
 * Cliente HTTP centralizado para los tres microservicios.
 * - Direcciones desde variables de entorno (VITE_*).
 * - Authorization: Bearer <token> en las rutas protegidas.
 * - Traduce 400/401/403/404/409/429/500/502/503 a mensajes entendibles.
 * El backend es el mismo que consume la app móvil.
 */
export const URLS = {
  auth: (import.meta.env.VITE_AUTH_URL || 'http://localhost:3001').replace(/\/+$/, ''),
  gestion: (import.meta.env.VITE_GESTION_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  reportes: (import.meta.env.VITE_REPORTES_URL || 'http://localhost:3002').replace(/\/+$/, ''),
};

/* ---------- Sesión: localStorage si el usuario pidió recordarla, sessionStorage si no ---------- */
const CLAVE = 'ghp_token';
export const sesion = {
  obtener: () => localStorage.getItem(CLAVE) || sessionStorage.getItem(CLAVE),
  guardar: (token, recordar) => {
    sesion.borrar();
    (recordar ? localStorage : sessionStorage).setItem(CLAVE, token);
  },
  borrar: () => {
    localStorage.removeItem(CLAVE);
    sessionStorage.removeItem(CLAVE);
    // Limpia cualquier dato auxiliar de la app guardado en el navegador
    Object.keys(sessionStorage).filter((k) => k.startsWith('ghp_')).forEach((k) => sessionStorage.removeItem(k));
  },
};

/** Lee el payload del JWT (solo para conocer el vencimiento; la firma la valida el backend). */
export function leerToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    return null;
  }
}
export const tokenVencido = (token) => {
  const datos = token ? leerToken(token) : null;
  return !datos?.exp || datos.exp * 1000 <= Date.now();
};

let alExpirar = () => {};
export const alExpirarSesion = (fn) => { alExpirar = fn; };

export class ErrorApi extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
  }

  /** { campo: mensaje } para marcar los campos del formulario. */
  get porCampo() {
    return Object.fromEntries((this.detalles || []).map((d) => [d.campo, d.mensaje]));
  }
}

const MENSAJES = {
  401: 'Su sesión no es válida o expiró. Inicie sesión de nuevo.',
  403: 'No tiene permiso para realizar esta acción.',
  404: 'El recurso solicitado no existe.',
  409: 'La operación entra en conflicto con datos existentes.',
  429: 'Demasiadas solicitudes. Espere un momento e intente de nuevo.',
  500: 'Ocurrió un error en el servidor. Intente más tarde.',
  502: 'Un servicio del sistema no respondió correctamente.',
  503: 'El servicio no está disponible. Si estaba inactivo, puede tardar cerca de un minuto en despertar.',
};

async function solicitar(base, ruta, { metodo = 'GET', cuerpo, autenticado = true, comoArchivo = false, senal } = {}) {
  const headers = { Accept: comoArchivo ? 'application/pdf' : 'application/json' };
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = sesion.obtener();
  if (autenticado) {
    if (!token || tokenVencido(token)) { alExpirar('expirada'); throw new ErrorApi(401, MENSAJES[401]); }
    headers.Authorization = `Bearer ${token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(`${URLS[base]}${ruta}`, {
      method: metodo, headers, signal: senal, body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ErrorApi(0, 'No fue posible conectar con el servidor. Verifique su conexión o que los servicios estén activos.');
  }
  if (respuesta.ok && comoArchivo) return respuesta;

  let datos = null;
  try { datos = await respuesta.json(); } catch { /* sin cuerpo JSON */ }
  if (!respuesta.ok) {
    if (respuesta.status === 401 && autenticado) alExpirar('expirada');
    throw new ErrorApi(respuesta.status, datos?.error || MENSAJES[respuesta.status] || 'Error inesperado', datos?.detalles || []);
  }
  return datos;
}

const publico = (ruta, cuerpo) => solicitar('auth', ruta, { metodo: 'POST', cuerpo, autenticado: false });
const URL_RETORNO_OAUTH = `${window.location.origin}/oauth/resultado`;

export const authApi = {
  registro: (d) => publico('/api/auth/registro', d),
  verificar: (d) => publico('/api/auth/verificar', d),
  reenviar: (correo) => publico('/api/auth/reenviar-verificacion', { correo }),
  login: (d) => publico('/api/auth/login', d),
  canjearCodigo: (codigo) => publico('/api/auth/oauth/token', { codigo }),
  solicitarRecuperacion: (correo) => publico('/api/auth/recuperar-password', { correo }),
  validarRecuperacion: (d) => publico('/api/auth/recuperar-password/validar', d),
  restablecer: (d) => publico('/api/auth/restablecer-password', d),
  perfil: () => solicitar('auth', '/api/auth/perfil'),
  /** El backend vuelve a esta app solo si su dirección está en APP_REDIRECT_URLS. */
  urlOAuth: (proveedor) => `${URLS.auth}/api/auth/${proveedor}?redirect=${encodeURIComponent(URL_RETORNO_OAUTH)}`,
};

export const gestionApi = {
  estadisticas: (senal) => solicitar('gestion', '/api/estadisticas', { senal }),
  personas: () => solicitar('gestion', '/api/usuarios'),
  persona: (id) => solicitar('gestion', `/api/usuarios/${id}`),
  crearPersona: (d) => solicitar('gestion', '/api/usuarios', { metodo: 'POST', cuerpo: d }),
  editarPersona: (id, d) => solicitar('gestion', `/api/usuarios/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminarPersona: (id) => solicitar('gestion', `/api/usuarios/${id}`, { metodo: 'DELETE' }),

  telefonos: () => solicitar('gestion', '/api/telefonos'),
  crearTelefono: (d) => solicitar('gestion', '/api/telefonos', { metodo: 'POST', cuerpo: d }),
  editarTelefono: (id, d) => solicitar('gestion', `/api/telefonos/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminarTelefono: (id) => solicitar('gestion', `/api/telefonos/${id}`, { metodo: 'DELETE' }),

  redes: () => solicitar('gestion', '/api/redes-sociales'),
  crearRed: (d) => solicitar('gestion', '/api/redes-sociales', { metodo: 'POST', cuerpo: d }),
  editarRed: (id, d) => solicitar('gestion', `/api/redes-sociales/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminarRed: (id) => solicitar('gestion', `/api/redes-sociales/${id}`, { metodo: 'DELETE' }),

  perfiles: () => solicitar('gestion', '/api/perfiles-sociales'),
  crearPerfil: (d) => solicitar('gestion', '/api/perfiles-sociales', { metodo: 'POST', cuerpo: d }),
  editarPerfil: (redId, usuarioId, d) => solicitar('gestion', `/api/perfiles-sociales/${redId}/${usuarioId}`, { metodo: 'PUT', cuerpo: d }),
  eliminarPerfil: (redId, usuarioId) => solicitar('gestion', `/api/perfiles-sociales/${redId}/${usuarioId}`, { metodo: 'DELETE' }),
};

export const reportesApi = {
  /** Descarga el PDF real generado por srv-reportes. */
  async descargarPersonas() {
    const respuesta = await solicitar('reportes', '/api/reportes/personas', { comoArchivo: true });
    const disposicion = respuesta.headers.get('Content-Disposition') || '';
    const nombre = /filename="([^"]+)"/.exec(disposicion)?.[1] || 'reporte_personas.pdf';
    const blob = await respuesta.blob();
    const url = URL.createObjectURL(blob);
    const enlace = Object.assign(document.createElement('a'), { href: url, download: nombre });
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { nombre, tamano: blob.size, fecha: new Date() };
  },
};

/** Estado de los servicios: GET / de cada uno (respuesta pública "estado: activo"). */
export async function estadoServicios() {
  const nombres = { auth: 'Autenticación', gestion: 'Gestión de personal', reportes: 'Reportes' };
  return Promise.all(Object.entries(URLS).map(async ([clave, url]) => {
    const inicio = performance.now();
    try {
      const r = await fetch(`${url}/`, { signal: AbortSignal.timeout(65_000) });
      const datos = await r.json();
      return { clave, nombre: nombres[clave], url, ok: r.ok && datos.estado === 'activo', ms: Math.round(performance.now() - inicio) };
    } catch {
      return { clave, nombre: nombres[clave], url, ok: false, ms: null };
    }
  }));
}
