import { useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { authApi } from '../servicios/api';
import { URL_RETORNO_OAUTH } from '../config';
import { useAuth } from './AuthContext';

/**
 * OAuth 2.0 (Authorization Code) desde la app móvil:
 * 1. Abre GET /api/auth/{google|facebook}?redirect=<enlace profundo> en un navegador seguro.
 * 2. El backend hace todo el intercambio con el proveedor (los secretos nunca están en la app).
 * 3. El backend redirige a gestorhumano://auth?codigo=... (código de un solo uso, 5 min).
 * 4. La app canjea el código por el JWT con POST /api/auth/oauth/token. El JWT nunca viaja en la URL.
 */
export function useOAuth() {
  const { iniciarSesion } = useAuth();
  const [proveedorActivo, setProveedorActivo] = useState<'google' | 'facebook' | null>(null);
  const [error, setError] = useState('');

  async function iniciar(proveedor: 'google' | 'facebook') {
    setError('');
    setProveedorActivo(proveedor);
    try {
      const resultado = await WebBrowser.openAuthSessionAsync(authApi.urlOAuth(proveedor), URL_RETORNO_OAUTH);
      if (resultado.type !== 'success') {
        if (resultado.type === 'cancel') setError('Se canceló el inicio de sesión.');
        return;
      }
      const { queryParams } = Linking.parse(resultado.url);
      const errorProveedor = typeof queryParams?.error === 'string' ? queryParams.error : '';
      const codigo = typeof queryParams?.codigo === 'string' ? queryParams.codigo : '';
      if (errorProveedor) throw new Error(errorProveedor);
      if (!codigo) throw new Error('No se recibió el código de autorización.');
      const { token } = await authApi.canjearCodigo(codigo);
      await iniciarSesion(token);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProveedorActivo(null);
    }
  }

  return { iniciar, proveedorActivo, error };
}
