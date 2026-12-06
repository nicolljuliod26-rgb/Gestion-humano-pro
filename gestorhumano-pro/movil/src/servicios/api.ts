import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { URLS, URL_RETORNO_OAUTH } from '../config';
import { almacenamiento } from './almacenamiento';
import type { Cuenta, DetalleError, Estadisticas, PerfilSocial, Persona, RedSocial, Sesion, Telefono } from './tipos';

/**
 * Cliente HTTP centralizado: Authorization: Bearer <JWT>, formato de error común
 * { error, detalles[] } y control de expiración del token. Mismo backend que la web.
 */
export class ErrorApi extends Error {
  constructor(public status: number, mensaje: string, public detalles: DetalleError[] = []) {
    super(mensaje);
  }

  get porCampo(): Record<string, string> {
    return Object.fromEntries(this.detalles.map((d) => [d.campo, d.mensaje]));
  }
}

const MENSAJES: Record<number, string> = {
  401: 'Su sesión no es válida o expiró. Inicie sesión de nuevo.',
  403: 'No tiene permiso para realizar esta acción.',
  404: 'El recurso solicitado no existe.',
  409: 'La operación entra en conflicto con datos existentes.',
  429: 'Demasiadas solicitudes. Espere un momento.',
  500: 'Ocurrió un error en el servidor. Intente más tarde.',
  502: 'Un servicio del sistema no respondió correctamente.',
  503: 'El servicio no está disponible. Si estaba inactivo puede tardar cerca de un minuto en despertar.',
};

/** Lee el vencimiento del JWT (la firma la valida el backend). */
export function vencimientoToken(token: string): number | null {
  try {
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(globalThis.atob(parte.padEnd(parte.length + ((4 - (parte.length % 4)) % 4), '=')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}
export const tokenVigente = (token: string | null) => {
  const exp = token ? vencimientoToken(token) : null;
  return Boolean(exp && exp > Date.now());
};

let alExpirar: () => void = () => {};
export const alExpirarSesion = (fn: () => void) => { alExpirar = fn; };

type Base = keyof typeof URLS;
interface Opciones { metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE'; cuerpo?: unknown; autenticado?: boolean }

async function cabeceras(autenticado: boolean, conCuerpo: boolean): Promise<Record<string, string>> {
  const h: Record<string, string> = { Accept: 'application/json' };
  if (conCuerpo) h['Content-Type'] = 'application/json';
  if (autenticado) {
    const token = await almacenamiento.obtenerToken();
    if (!tokenVigente(token)) { alExpirar(); throw new ErrorApi(401, MENSAJES[401]); }
    h.Authorization = `Bearer ${token}`;
  }
  return h;
}

async function solicitar<T>(base: Base, ruta: string, { metodo = 'GET', cuerpo, autenticado = true }: Opciones = {}): Promise<T> {
  const headers = await cabeceras(autenticado, cuerpo !== undefined);
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URLS[base]}${ruta}`, { method: metodo, headers, body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined });
  } catch {
    throw new ErrorApi(0, 'No fue posible conectar con el servidor. Revise su conexión a internet.');
  }
  let datos: any = null;
  try { datos = await respuesta.json(); } catch { /* sin cuerpo */ }
  if (!respuesta.ok) {
    if (respuesta.status === 401 && autenticado) alExpirar();
    throw new ErrorApi(respuesta.status, datos?.error || MENSAJES[respuesta.status] || 'Error inesperado', datos?.detalles || []);
  }
  return datos as T;
}

const publico = <T>(ruta: string, cuerpo: unknown) => solicitar<T>('auth', ruta, { metodo: 'POST', cuerpo, autenticado: false });
type Mensaje = { mensaje: string };

export const authApi = {
  registro: (d: { nombre: string; correo: string; password: string }) => publico<{ mensaje: string; correoEnviado: boolean; cuenta: Cuenta }>('/api/auth/registro', d),
  verificar: (d: { correo: string; codigo: string }) => publico<Mensaje>('/api/auth/verificar', d),
  reenviar: (correo: string) => publico<Mensaje>('/api/auth/reenviar-verificacion', { correo }),
  login: (d: { correo: string; password: string }) => publico<Sesion>('/api/auth/login', d),
  canjearCodigo: (codigo: string) => publico<Sesion>('/api/auth/oauth/token', { codigo }),
  solicitarRecuperacion: (correo: string) => publico<Mensaje>('/api/auth/recuperar-password', { correo }),
  validarRecuperacion: (d: { correo: string; codigo: string }) => publico<{ tokenRestablecimiento: string; minutos: number }>('/api/auth/recuperar-password/validar', d),
  restablecer: (d: { token: string; password: string; confirmacion: string }) => publico<Mensaje>('/api/auth/restablecer-password', d),
  perfil: () => solicitar<Cuenta>('auth', '/api/auth/perfil'),
  urlOAuth: (proveedor: 'google' | 'facebook') => `${URLS.auth}/api/auth/${proveedor}?redirect=${encodeURIComponent(URL_RETORNO_OAUTH)}`,
};

export type DatosPersona = { nombres: string; apellidos: string; fechaNacimiento: string; ciudad: string };
export type DatosTelefono = { numero: string; tipo: string; usuarioId: number; activo: boolean };

export const gestionApi = {
  estadisticas: () => solicitar<Estadisticas>('gestion', '/api/estadisticas'),
  personas: () => solicitar<Persona[]>('gestion', '/api/usuarios'),
  persona: (id: number) => solicitar<Persona>('gestion', `/api/usuarios/${id}`),
  crearPersona: (d: DatosPersona) => solicitar<Persona>('gestion', '/api/usuarios', { metodo: 'POST', cuerpo: d }),
  editarPersona: (id: number, d: DatosPersona) => solicitar<Persona>('gestion', `/api/usuarios/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminarPersona: (id: number) => solicitar<Mensaje>('gestion', `/api/usuarios/${id}`, { metodo: 'DELETE' }),

  telefonos: () => solicitar<Telefono[]>('gestion', '/api/telefonos'),
  crearTelefono: (d: DatosTelefono) => solicitar<Telefono>('gestion', '/api/telefonos', { metodo: 'POST', cuerpo: d }),
  editarTelefono: (id: number, d: DatosTelefono) => solicitar<Telefono>('gestion', `/api/telefonos/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminarTelefono: (id: number) => solicitar<Mensaje>('gestion', `/api/telefonos/${id}`, { metodo: 'DELETE' }),

  redes: () => solicitar<RedSocial[]>('gestion', '/api/redes-sociales'),
  crearRed: (nombre: string) => solicitar<RedSocial>('gestion', '/api/redes-sociales', { metodo: 'POST', cuerpo: { nombre } }),
  editarRed: (id: number, nombre: string) => solicitar<RedSocial>('gestion', `/api/redes-sociales/${id}`, { metodo: 'PUT', cuerpo: { nombre } }),
  eliminarRed: (id: number) => solicitar<Mensaje>('gestion', `/api/redes-sociales/${id}`, { metodo: 'DELETE' }),

  perfiles: () => solicitar<PerfilSocial[]>('gestion', '/api/perfiles-sociales'),
  crearPerfil: (d: { redSocialId: number; usuarioId: number; urlPerfil: string }) => solicitar<PerfilSocial>('gestion', '/api/perfiles-sociales', { metodo: 'POST', cuerpo: d }),
  editarPerfil: (redId: number, usuarioId: number, urlPerfil: string) => solicitar<PerfilSocial>('gestion', `/api/perfiles-sociales/${redId}/${usuarioId}`, { metodo: 'PUT', cuerpo: { urlPerfil } }),
  eliminarPerfil: (redId: number, usuarioId: number) => solicitar<Mensaje>('gestion', `/api/perfiles-sociales/${redId}/${usuarioId}`, { metodo: 'DELETE' }),
};

/**
 * Descarga el PDF real generado por srv-reportes y lo guarda en la caché del dispositivo.
 * Devuelve la URI local para abrirlo/compartirlo (o la URL de un Blob en web).
 */
export async function descargarReporte(): Promise<{ uri: string; nombre: string; tamano: number }> {
  const headers = await cabeceras(true, false);
  headers.Accept = 'application/pdf';
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URLS.reportes}/api/reportes/personas`, { headers });
  } catch {
    throw new ErrorApi(0, 'No fue posible conectar con el servicio de reportes.');
  }
  if (!respuesta.ok) {
    let datos: any = null;
    try { datos = await respuesta.json(); } catch { /* sin cuerpo */ }
    if (respuesta.status === 401) alExpirar();
    throw new ErrorApi(respuesta.status, datos?.error || MENSAJES[respuesta.status] || 'No se pudo generar el reporte');
  }
  const nombre = /filename="([^"]+)"/.exec(respuesta.headers.get('Content-Disposition') || '')?.[1] || 'reporte_personas.pdf';
  const bytes = new Uint8Array(await respuesta.arrayBuffer());
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    return { uri: url, nombre, tamano: bytes.length };
  }
  const archivo = new File(Paths.cache, nombre);
  archivo.create({ overwrite: true });
  await archivo.write(bytes);
  return { uri: archivo.uri, nombre, tamano: bytes.length };
}

export async function estadoServicios() {
  const nombres: Record<Base, string> = { auth: 'Autenticación', gestion: 'Gestión de personal', reportes: 'Reportes' };
  return Promise.all((Object.keys(URLS) as Base[]).map(async (clave) => {
    const inicio = Date.now();
    try {
      const control = new AbortController();
      const t = setTimeout(() => control.abort(), 65_000);
      const r = await fetch(`${URLS[clave]}/`, { signal: control.signal });
      clearTimeout(t);
      const d = await r.json();
      return { clave, nombre: nombres[clave], url: URLS[clave], ok: r.ok && d.estado === 'activo', ms: Date.now() - inicio };
    } catch {
      return { clave, nombre: nombres[clave], url: URLS[clave], ok: false, ms: null as number | null };
    }
  }));
}
