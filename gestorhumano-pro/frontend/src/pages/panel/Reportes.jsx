import { useState } from 'react';
import { CheckCircle2, Download, FileText, History, Server } from 'lucide-react';
import { reportesApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EncabezadoPagina } from '../../components/Navegacion';
import { Alerta, Boton, Tarjeta, Vacio, useAvisos } from '../../components/ui';

const CONTENIDO = ['Título, fecha y hora de generación', 'Correo de la cuenta que lo solicita y total de personas', 'Todas las personas activas: nombre, fecha de nacimiento, edad y ciudad', 'Teléfonos con su tipo y estado', 'Perfiles sociales con la red y la dirección', '«Sin registros» cuando no hay teléfonos o perfiles', 'Paginación «Página X de Y», tildes y eñes correctas'];

export default function Reportes() {
  const { cuenta } = useAuth();
  const avisar = useAvisos();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [historial, setHistorial] = useState([]); // solo durante esta sesión, en memoria

  const generar = async () => {
    setCargando(true); setError('');
    try {
      const r = await reportesApi.descargarPersonas();
      setHistorial((h) => [r, ...h].slice(0, 5));
      avisar(`${r.nombre} se descargó correctamente.`, 'exito', 'Reporte generado');
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <EncabezadoPagina titulo="Reportes" descripcion="Documentos PDF generados por el microservicio de reportes con los datos reales de gestión de personal."
        migas={[{ texto: 'Informes' }, { texto: 'Reportes' }]} />
      <Alerta>{error}</Alerta>

      <section className="tarjeta reporte-hero" style={{ marginBottom: 18 }}>
        <div className="reporte-doc"><FileText size={36} /></div>
        <div>
          <h2 style={{ fontSize: 22 }}>Reporte general de personal</h2>
          <p className="tenue" style={{ marginTop: 8 }}>Se generará a nombre de <strong style={{ color: '#fff' }}>{cuenta?.correo}</strong>. El servicio de reportes consulta a gestión por HTTPS reenviando su token y dibuja el PDF con pdfkit.</p>
          {cargando && <><div className="progreso-barra" role="progressbar" aria-label="Generando reporte"><div /></div><p className="tenue" style={{ fontSize: 12.5, marginTop: 8 }}>Generando el documento… si los servicios estaban inactivos puede tardar cerca de un minuto.</p></>}
        </div>
        <Boton tamano="lg" onClick={generar} cargando={cargando}>{!cargando && <Download size={18} />}{cargando ? 'Generando…' : 'Generar reporte PDF'}</Boton>
      </section>

      <div className="rejilla-dos" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <Tarjeta titulo="Contenido del documento" icono={CheckCircle2}>
          <ul className="lista-check">{CONTENIDO.map((t) => <li key={t}><CheckCircle2 size={16} />{t}</li>)}</ul>
        </Tarjeta>
        <Tarjeta titulo="Descargas de esta sesión" icono={History}>
          {historial.length ? (
            <ul className="lista-items">
              {historial.map((h) => (
                <li key={h.fecha.toISOString()}>
                  <span className="icono-neon sm verde"><FileText size={15} /></span>
                  <span className="crece"><strong className="trunc" style={{ color: '#fff' }}>{h.nombre}</strong><span className="tenue" style={{ fontSize: 12 }}>{new Intl.DateTimeFormat('es-CO', { timeStyle: 'short', dateStyle: 'medium' }).format(h.fecha)} · {Math.max(1, Math.round(h.tamano / 1024))} KB</span></span>
                </li>
              ))}
            </ul>
          ) : <Vacio icono={Server} titulo="Aún no ha generado reportes" texto="Los documentos que descargue en esta sesión aparecerán aquí." />}
        </Tarjeta>
      </div>
    </>
  );
}
