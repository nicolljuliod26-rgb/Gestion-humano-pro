import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { alExpirarSesion, authApi, tokenVigente, vencimientoToken } from '../servicios/api';
import { almacenamiento } from '../servicios/almacenamiento';
import type { Cuenta } from '../servicios/tipos';
import { useAvisos } from '../componentes/Avisos';

interface ValorAuth {
  cuenta: Cuenta | null;
  vence: Date | null;
  cargando: boolean;
  iniciarSesion: (token: string) => Promise<Cuenta>;
  cerrarSesion: (motivo?: 'manual' | 'expirada') => Promise<void>;
  refrescarPerfil: () => Promise<void>;
}
const AuthContext = createContext<ValorAuth | null>(null);

/**
 * Sesión móvil: el JWT se guarda en SecureStore (Keychain / Keystore).
 * Al abrir la app se valida el token; si venció se borra. Se programa el cierre
 * automático al vencer y se revisa de nuevo cuando la app vuelve al primer plano.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const avisar = useAvisos();
  const [cuenta, setCuenta] = useState<Cuenta | null>(null);
  const [vence, setVence] = useState<Date | null>(null);
  const [cargando, setCargando] = useState(true);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cuentaRef = useRef<Cuenta | null>(null);
  cuentaRef.current = cuenta;

  const cerrarSesion = useCallback(async (motivo: 'manual' | 'expirada' = 'manual') => {
    const habiaSesion = Boolean(cuentaRef.current);
    if (temporizador.current) clearTimeout(temporizador.current);
    await almacenamiento.borrarToken();
    setCuenta(null);
    setVence(null);
    if (motivo === 'manual') avisar('Su sesión se cerró de forma segura.', 'exito', 'Sesión cerrada');
    else if (habiaSesion) avisar('Por seguridad, inicie sesión de nuevo.', 'info', 'La sesión expiró');
  }, [avisar]);

  const programar = useCallback((token: string) => {
    if (temporizador.current) clearTimeout(temporizador.current);
    const exp = vencimientoToken(token);
    if (!exp) return;
    setVence(new Date(exp));
    const ms = exp - Date.now();
    if (ms > 0 && ms < 2_147_483_647) temporizador.current = setTimeout(() => { cerrarSesion('expirada'); }, ms);
  }, [cerrarSesion]);

  const iniciarSesion = useCallback(async (token: string) => {
    await almacenamiento.guardarToken(token);
    try {
      const perfil = await authApi.perfil();
      setCuenta(perfil);
      programar(token);
      return perfil;
    } catch (err) {
      await almacenamiento.borrarToken();
      throw err;
    }
  }, [programar]);

  const refrescarPerfil = useCallback(async () => { setCuenta(await authApi.perfil()); }, []);

  useEffect(() => {
    alExpirarSesion(() => { cerrarSesion('expirada'); });
    (async () => {
      try {
        const token = await almacenamiento.obtenerToken();
        if (!token) return;
        if (!tokenVigente(token)) { await almacenamiento.borrarToken(); return; }
        setCuenta(await authApi.perfil());
        programar(token);
      } catch {
        await almacenamiento.borrarToken();
      } finally {
        setCargando(false);
      }
    })();
    return () => { if (temporizador.current) clearTimeout(temporizador.current); };
  }, [cerrarSesion, programar]);

  // Los temporizadores se pausan en segundo plano: al volver, se revisa el vencimiento.
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (estado) => {
      if (estado !== 'active' || !cuentaRef.current) return;
      const token = await almacenamiento.obtenerToken();
      if (!tokenVigente(token)) cerrarSesion('expirada');
    });
    return () => sub.remove();
  }, [cerrarSesion]);

  const valor = useMemo(() => ({ cuenta, vence, cargando, iniciarSesion, cerrarSesion, refrescarPerfil }), [cuenta, vence, cargando, iniciarSesion, cerrarSesion, refrescarPerfil]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return v;
}
