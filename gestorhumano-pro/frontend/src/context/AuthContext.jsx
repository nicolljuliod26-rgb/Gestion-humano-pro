import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authApi, alExpirarSesion, leerToken, sesion, tokenVencido } from '../services/api';
import { useAvisos } from '../components/ui';

const AuthContext = createContext(null);

/**
 * Sesión del cliente web.
 * - Al cargar: si hay token válido se recupera el perfil; si venció se limpia.
 * - Programa el cierre automático en el instante en que vence el JWT.
 * - cerrarSesion() borra el token del almacenamiento, el estado y los datos en memoria.
 * Los JWT son sin estado (HS256 verificado por cada servicio), así que "invalidar" en el
 * cliente significa eliminarlo; su vida útil corta (JWT_EXPIRES_IN) limita el riesgo.
 */
export function AuthProvider({ children }) {
  const avisar = useAvisos();
  const [cuenta, setCuenta] = useState(null);
  const [vence, setVence] = useState(null);
  const [cargando, setCargando] = useState(() => Boolean(sesion.obtener()) && !tokenVencido(sesion.obtener()));
  const temporizador = useRef(null);

  const limpiar = useCallback(() => {
    clearTimeout(temporizador.current);
    sesion.borrar();
    setCuenta(null);
    setVence(null);
  }, []);

  const cerrarSesion = useCallback((motivo = 'manual') => {
    const habiaSesion = Boolean(sesion.obtener());
    limpiar();
    if (motivo === 'manual') avisar('Su sesión se cerró de forma segura.', 'exito', 'Sesión cerrada');
    else if (motivo === 'expirada' && habiaSesion) avisar('Por seguridad, inicie sesión de nuevo.', 'info', 'La sesión expiró');
  }, [limpiar, avisar]);

  const programarVencimiento = useCallback((token) => {
    clearTimeout(temporizador.current);
    const exp = leerToken(token)?.exp;
    if (!exp) return;
    setVence(new Date(exp * 1000));
    const ms = exp * 1000 - Date.now();
    // setTimeout admite hasta ~24,8 días
    if (ms > 0 && ms < 2_147_483_647) temporizador.current = setTimeout(() => cerrarSesion('expirada'), ms);
  }, [cerrarSesion]);

  const iniciarSesion = useCallback(async (token, recordar = false) => {
    sesion.guardar(token, recordar);
    try {
      const perfil = await authApi.perfil();
      setCuenta(perfil);
      programarVencimiento(token);
      return perfil;
    } catch (err) {
      limpiar();
      throw err;
    }
  }, [programarVencimiento, limpiar]);

  const refrescarPerfil = useCallback(async () => setCuenta(await authApi.perfil()), []);

  useEffect(() => {
    alExpirarSesion(cerrarSesion);
    const token = sesion.obtener();
    if (!token) return undefined;
    if (tokenVencido(token)) { sesion.borrar(); setCargando(false); return undefined; }
    authApi.perfil()
      .then((perfil) => { setCuenta(perfil); programarVencimiento(token); })
      .catch(() => limpiar())
      .finally(() => setCargando(false));
    return () => clearTimeout(temporizador.current);
  }, [cerrarSesion, programarVencimiento, limpiar]);

  // Si otra pestaña cierra la sesión, esta también la cierra.
  useEffect(() => {
    const alCambiar = (e) => { if (e.key === 'ghp_token' && !e.newValue && cuenta) limpiar(); };
    window.addEventListener('storage', alCambiar);
    return () => window.removeEventListener('storage', alCambiar);
  }, [cuenta, limpiar]);

  const valor = useMemo(() => ({ cuenta, vence, cargando, iniciarSesion, cerrarSesion, refrescarPerfil }),
    [cuenta, vence, cargando, iniciarSesion, cerrarSesion, refrescarPerfil]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
