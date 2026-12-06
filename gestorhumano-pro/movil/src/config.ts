import * as Linking from 'expo-linking';

/**
 * Direcciones públicas HTTPS de los tres microservicios (las mismas que usa la web).
 * Se leen de variables EXPO_PUBLIC_* (archivo .env). Expo las reemplaza al compilar,
 * por eso se acceden con process.env.NOMBRE de forma literal.
 */
const limpiar = (u: string | undefined, porDefecto: string) => (u || porDefecto).replace(/\/+$/, '');

export const URLS = {
  auth: limpiar(process.env.EXPO_PUBLIC_AUTH_URL, 'http://localhost:3001'),
  gestion: limpiar(process.env.EXPO_PUBLIC_GESTION_URL, 'http://localhost:3000'),
  reportes: limpiar(process.env.EXPO_PUBLIC_REPORTES_URL, 'http://localhost:3002'),
};

/**
 * Enlace profundo al que el backend devuelve el flujo OAuth (?codigo=...).
 * - Build de desarrollo / producción: gestorhumano://auth
 * - Expo Go: exp://<ip>:8081/--/auth
 * Esta dirección debe estar en APP_REDIRECT_URLS de srv-autenticacion.
 */
export const URL_RETORNO_OAUTH = Linking.createURL('auth');
