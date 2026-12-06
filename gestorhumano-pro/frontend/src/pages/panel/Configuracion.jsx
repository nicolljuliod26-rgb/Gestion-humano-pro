import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, LogOut, RefreshCw, Server, Settings, ShieldCheck, XCircle } from 'lucide-react';
import { URLS, estadoServicios, sesion } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EncabezadoPagina } from '../../components/Navegacion';
import { Boton, Insignia, Spinner, Tarjeta, useAvisos } from '../../components/ui';

/** Configuración con funciones reales: estado de los microservicios y preferencias de la sesión. */
export default function Configuracion() {
  const { cerrarSesion } = useAuth();
  const avisar = useAvisos();
  const [servicios, setServicios] = useState(null);
  const [comprobando, setComprobando] = useState(false);
  const [recordada, setRecordada] = useState(() => Boolean(localStorage.getItem('ghp_token')));

  const comprobar = useCallback(async () => {
    setComprobando(true);
    setServicios(await estadoServicios());
    setComprobando(false);
  }, []);
  useEffect(() => { comprobar(); }, [comprobar]);

  const cambiarRecordar = (valor) => {
    const token = sesion.obtener();
    if (!token) return;
    sesion.guardar(token, valor);
    setRecordada(valor);
    avisar(valor ? 'La sesión se mantendrá al cerrar el navegador (hasta que venza el token).' : 'La sesión se borrará al cerrar el navegador.', 'info', 'Preferencia guardada');
  };

  return (
    <>
      <EncabezadoPagina titulo="Configuración" descripcion="Estado de los microservicios y preferencias de la sesión en este navegador."
        migas={[{ texto: 'Configuración' }]}
        acciones={<Boton variante="secundario" onClick={comprobar} cargando={comprobando}>{!comprobando && <RefreshCw size={16} />}Comprobar servicios</Boton>} />
      <div className="rejilla-dos" style={{ gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,0.8fr)' }}>
        <Tarjeta titulo="Microservicios" icono={Server}>
          {!servicios && <div className="cargando" style={{ display: 'grid', placeItems: 'center', padding: 30 }}><Spinner grande /></div>}
          {servicios?.map((s) => (
            <div key={s.clave} className="servicio-fila">
              <span className={`icono-neon sm ${s.ok ? 'verde' : ''}`} style={s.ok ? undefined : { color: '#FF8FA3', borderColor: 'rgba(255,77,109,.35)' }}>{s.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: '#fff' }}>{s.nombre}</div>
                <div className="tenue mono" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.url}</div>
              </div>
              {s.ok ? <Insignia tipo="exito" punto>Activo · {s.ms} ms</Insignia> : <Insignia tipo="peligro" punto>Sin respuesta</Insignia>}
            </div>
          ))}
          <p className="tenue" style={{ fontSize: 12.5, marginTop: 14 }}>Cada servicio responde en <span className="mono">GET /</span>. Las direcciones se configuran con <span className="mono">VITE_AUTH_URL</span>, <span className="mono">VITE_GESTION_URL</span> y <span className="mono">VITE_REPORTES_URL</span>.</p>
        </Tarjeta>
        <Tarjeta titulo="Sesión" icono={Settings}>
          <div className="ajuste">
            <div><h4>Recordar sesión en este navegador</h4><p>Si se desactiva, el token se borra al cerrar el navegador.</p></div>
            <label className="interruptor" aria-label="Recordar sesión"><input type="checkbox" checked={recordada} onChange={(e) => cambiarRecordar(e.target.checked)} /><span /></label>
          </div>
          <div className="ajuste">
            <div><h4>Cerrar sesión</h4><p>Elimina el token y los datos cargados en este navegador.</p></div>
            <Boton variante="peligro" tamano="sm" onClick={() => cerrarSesion('manual')}><LogOut size={15} />Salir</Boton>
          </div>
          <div className="ajuste">
            <div><h4>Seguridad</h4><p>JWT HS256 enviado como <span className="mono">Authorization: Bearer</span>, nunca en la URL.</p></div>
            <ShieldCheck size={22} color="var(--verde)" />
          </div>
          <p className="tenue mono" style={{ fontSize: 11.5, marginTop: 8 }}>{Object.values(URLS).length} servicios configurados</p>
        </Tarjeta>
      </div>
    </>
  );
}
