import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowRight, BarChart3, Cake, Download, Link2, MapPin, Phone, PieChart, Rocket, Share2, TrendingUp, UserCheck, UserMinus, UserPlus, Users, Zap, Pencil,
} from 'lucide-react';
import { gestionApi, reportesApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Alerta, Avatar, Boton, Esqueleto, Tarjeta, Vacio, useAvisos } from '../../components/ui';
import { AreaTemporal, BarraSegmentada, BarrasHorizontales } from '../../components/Graficas';
import { haceCuanto } from '../../components/Tabla';

function Ondas() {
  return (
    <svg className="bienvenida-ondas" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="onda-a" x1="0" x2="1"><stop offset="0" stopColor="#00CFFF" stopOpacity="0" /><stop offset=".5" stopColor="#00CFFF" stopOpacity=".7" /><stop offset="1" stopColor="#7200FF" stopOpacity=".9" /></linearGradient>
        <linearGradient id="onda-b" x1="0" x2="1"><stop offset="0" stopColor="#0066FF" stopOpacity="0" /><stop offset="1" stopColor="#A855F7" stopOpacity=".7" /></linearGradient>
        <filter id="onda-brillo"><feGaussianBlur stdDeviation="2.5" /></filter>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0 ${150 - i * 14} C 150 ${60 + i * 18}, 300 ${210 - i * 10}, 600 ${70 + i * 22}`} fill="none"
          stroke={i % 2 ? 'url(#onda-b)' : 'url(#onda-a)'} strokeWidth={i === 1 ? 2 : 1.2} opacity={0.9 - i * 0.15}
          strokeDasharray="1200" strokeDashoffset="1200" style={{ animation: `trazo 2.4s ${i * 0.2}s var(--curva) forwards` }} />
      ))}
      <path d="M0 136 C 150 78, 300 200, 600 92" fill="none" stroke="url(#onda-a)" strokeWidth="8" opacity=".35" filter="url(#onda-brillo)" />
    </svg>
  );
}

const MOVIMIENTOS = {
  registrada: { icono: UserPlus, verbo: 'fue registrada', color: 'var(--cian)' },
  actualizada: { icono: Pencil, verbo: 'fue actualizada', color: 'var(--purpura)' },
  eliminada: { icono: UserMinus, verbo: 'fue eliminada', color: '#FF8FA3' },
};

function Metrica({ icono: Icono, color, valor, etiqueta, detalle, iconoDetalle: IconoDetalle = TrendingUp, a }) {
  return (
    <Link to={a} className="tarjeta interactiva metrica" style={{ color: 'inherit', textDecoration: 'none' }}>
      <div className="metrica-fila">
        <span className={`icono-neon ${color}`}><Icono size={21} /></span>
        <div><div className="metrica-valor">{valor}</div><div className="metrica-etiqueta">{etiqueta}</div></div>
      </div>
      <div className="metrica-detalle"><IconoDetalle size={14} color="var(--verde)" />{detalle}</div>
      <span className="metrica-linea" />
    </Link>
  );
}

function EsqueletoPanel() {
  return (
    <div role="status" aria-label="Cargando el panel">
      <div className="metricas">{[0, 1, 2, 3].map((i) => <div key={i} className="tarjeta metrica"><Esqueleto alto={46} ancho="60%" /><Esqueleto alto={12} ancho="80%" /></div>)}</div>
      <div className="rejilla-panel">
        <div className="tarjeta col-8" style={{ padding: 20 }}><Esqueleto alto={240} /></div>
        <div className="tarjeta col-4" style={{ padding: 20 }}><Esqueleto alto={240} /></div>
      </div>
    </div>
  );
}

export default function Inicio() {
  const { cuenta } = useAuth();
  const avisar = useAvisos();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [descargando, setDescargando] = useState(false);

  const cargar = useCallback(() => {
    const control = new AbortController();
    setError('');
    gestionApi.estadisticas(control.signal).then(setDatos).catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => control.abort();
  }, []);
  useEffect(cargar, [cargar]);

  const descargar = async () => {
    setDescargando(true);
    try { const r = await reportesApi.descargarPersonas(); avisar(`${r.nombre} se descargó correctamente.`, 'exito', 'Reporte generado'); } catch (e) { avisar(e.message, 'error', 'No se pudo generar el reporte'); } finally { setDescargando(false); }
  };

  const primerNombre = cuenta?.nombre?.split(' ')[0] || '';
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <>
      <section className="bienvenida">
        <Ondas />
        <div>
          <p className="saludo">{saludo},</p>
          <h1><span className="texto-gradiente">{primerNombre}</span> <span aria-hidden="true">👋</span></h1>
          <p>Este es el estado actual del personal registrado en GestorHumano PRO.</p>
          <div className="bienvenida-acciones">
            <Link to="/panel/personas/nueva" className="btn btn-primario"><UserPlus size={17} />Registrar persona</Link>
            <Boton variante="secundario" onClick={descargar} cargando={descargando}>{!descargando && <Download size={17} />}Generar reporte PDF</Boton>
          </div>
        </div>
      </section>

      {error && <Alerta>{error} <button className="btn btn-fantasma btn-sm" onClick={cargar}>Reintentar</button></Alerta>}
      {!datos && !error && <EsqueletoPanel />}

      {datos && (
        <>
          <section className="metricas" aria-label="Indicadores">
            <Metrica a="/panel/personas" icono={Users} valor={datos.personas.total} etiqueta="Personas registradas"
              detalle={`${datos.personas.eliminadas} eliminadas (borrado lógico)`} iconoDetalle={Activity} />
            <Metrica a="/panel/personas" icono={UserCheck} color="verde" valor={datos.personas.activas} etiqueta="Personas activas"
              detalle={datos.personas.edadPromedio !== null ? `Edad promedio: ${datos.personas.edadPromedio} años` : 'Sin personas activas'} iconoDetalle={Cake} />
            <Metrica a="/panel/telefonos" icono={Phone} color="violeta" valor={datos.telefonos.total} etiqueta="Teléfonos registrados"
              detalle={`${datos.telefonos.activos} activos`} />
            <Metrica a="/panel/perfiles-sociales" icono={Share2} color="azul" valor={datos.perfiles.total} etiqueta="Perfiles sociales"
              detalle={`En un catálogo de ${datos.redes.total} redes`} iconoDetalle={Link2} />
          </section>

          <div className="rejilla-panel">
            <Tarjeta className="col-8" titulo="Personas registradas por mes" icono={TrendingUp} accion={<span className="tenue" style={{ fontSize: 12 }}>Últimos 6 meses</span>}>
              <AreaTemporal datos={datos.personas.registrosPorMes} />
            </Tarjeta>
            <Tarjeta className="col-4" titulo="Accesos rápidos" icono={Zap}>
              <div className="accesos">
                <Link className="acceso" to="/panel/personas/nueva"><UserPlus size={24} />Agregar persona</Link>
                <Link className="acceso" to="/panel/telefonos"><Phone size={24} />Teléfonos</Link>
                <Link className="acceso" to="/panel/perfiles-sociales"><Link2 size={24} />Perfiles sociales</Link>
                <Link className="acceso" to="/panel/reportes"><BarChart3 size={24} />Reportes</Link>
              </div>
            </Tarjeta>

            <Tarjeta className="col-4" titulo="Distribución por ciudad" icono={MapPin} accion={<Link className="enlace-mini" to="/panel/personas">Ver personas <ArrowRight size={13} /></Link>}>
              {datos.personas.porCiudad.length
                ? <BarrasHorizontales titulo="Personas activas por ciudad" datos={datos.personas.porCiudad.slice(0, 6).map((c) => ({ etiqueta: c.ciudad, valor: c.total }))} />
                : <Vacio icono={MapPin} titulo="Sin datos" texto="Registre personas para ver la distribución." />}
            </Tarjeta>
            <Tarjeta className="col-4" titulo="Teléfonos por tipo" icono={PieChart} accion={<Link className="enlace-mini" to="/panel/telefonos">Gestionar <ArrowRight size={13} /></Link>}>
              {datos.telefonos.total
                ? <BarraSegmentada titulo="Teléfonos por tipo" datos={datos.telefonos.porTipo.map((t) => ({ etiqueta: t.tipo, valor: t.total, detalle: `${t.activos} activos` }))} />
                : <Vacio icono={Phone} titulo="Sin teléfonos" texto="Aún no hay teléfonos registrados." />}
            </Tarjeta>
            <Tarjeta className="col-4" titulo="Actividad reciente" icono={Activity}>
              {datos.actividadReciente.length ? (
                <ul className="actividad">
                  {datos.actividadReciente.slice(0, 6).map((m) => {
                    const info = MOVIMIENTOS[m.tipo];
                    const contenido = (
                      <>
                        <Avatar nombre={m.persona} tamano="sm" redondo />
                        <span className="texto"><strong>{m.persona}</strong> <span style={{ color: info.color }}>{info.verbo}</span></span>
                        <span className="cuando">{haceCuanto(m.fecha)}</span>
                      </>
                    );
                    return <li key={`${m.personaId}-${m.fecha}`}>{m.tipo === 'eliminada' ? contenido : <Link to={`/panel/personas/${m.personaId}`} style={{ display: 'contents', color: 'inherit' }}>{contenido}</Link>}</li>;
                  })}
                </ul>
              ) : <Vacio icono={Activity} titulo="Sin actividad" texto="Los movimientos sobre personas aparecerán aquí." />}
            </Tarjeta>

            <Tarjeta className="col-4" titulo="Rangos de edad" icono={Cake}>
              <BarrasHorizontales titulo="Personas activas por rango de edad" datos={datos.personas.porRangoEdad.map((r) => ({ etiqueta: r.rango, valor: r.total }))} />
            </Tarjeta>
            <Tarjeta className="col-4" titulo="Perfiles por red social" icono={Share2} accion={<Link className="enlace-mini" to="/panel/redes-sociales">Catálogo <ArrowRight size={13} /></Link>}>
              {datos.perfiles.porRed.length
                ? <BarrasHorizontales titulo="Perfiles por red social" datos={datos.perfiles.porRed.map((r) => ({ etiqueta: r.red, valor: r.total }))} />
                : <Vacio icono={Share2} titulo="Sin redes" texto="Agregue redes al catálogo." />}
            </Tarjeta>
            <section className="tarjeta col-4 cta-reporte">
              <Rocket size={54} className="cohete" />
              <div>
                <h3>Reporte general en PDF</h3>
                <p>Todas las personas activas con sus teléfonos y perfiles, paginado y listo para imprimir.</p>
                <Boton style={{ marginTop: 16 }} onClick={descargar} cargando={descargando}>{!descargando && <Download size={16} />}Generar ahora</Boton>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
