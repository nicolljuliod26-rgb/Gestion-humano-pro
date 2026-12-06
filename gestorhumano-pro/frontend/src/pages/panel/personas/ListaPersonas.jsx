import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownAZ, Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { gestionApi } from '../../../services/api';
import { EncabezadoPagina } from '../../../components/Navegacion';
import { Alerta, Avatar, Boton, Confirmar, EsqueletoTabla, Insignia, Vacio, useAvisos } from '../../../components/ui';
import { Paginacion, usePaginacion, fechaLarga } from '../../../components/Tabla';

const ORDENES = {
  nombre: { texto: 'Nombre (A-Z)', fn: (a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es') },
  edadAsc: { texto: 'Menor edad', fn: (a, b) => a.edad - b.edad },
  edadDesc: { texto: 'Mayor edad', fn: (a, b) => b.edad - a.edad },
  recientes: { texto: 'Más recientes', fn: (a, b) => b.id - a.id },
};

export default function ListaPersonas() {
  const navegar = useNavigate();
  const avisar = useAvisos();
  const [personas, setPersonas] = useState(null);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [orden, setOrden] = useState('nombre');
  const [eliminar, setEliminar] = useState(null);

  const cargar = useCallback(() => { setError(''); gestionApi.personas().then(setPersonas).catch((e) => setError(e.message)); }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const ciudades = useMemo(() => [...new Set((personas || []).map((p) => p.ciudad))].sort((a, b) => a.localeCompare(b, 'es')), [personas]);
  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (personas || [])
      .filter((p) => (!ciudad || p.ciudad === ciudad) && (!q || `${p.nombreCompleto} ${p.ciudad} ${p.id}`.toLowerCase().includes(q)))
      .sort(ORDENES[orden].fn);
  }, [personas, busqueda, ciudad, orden]);
  const pag = usePaginacion(filtradas);

  return (
    <>
      <EncabezadoPagina titulo="Personas" descripcion="Personas administradas por la organización. La edad la calcula el servidor y el borrado es lógico."
        migas={[{ texto: 'Gestión de personal' }, { texto: 'Personas' }]}
        acciones={<Boton onClick={() => navegar('/panel/personas/nueva')}><Plus size={17} />Agregar persona</Boton>} />
      {error && <Alerta>{error} <button className="btn btn-fantasma btn-sm" onClick={cargar}>Reintentar</button></Alerta>}

      <section className="tarjeta">
        <div className="barra-herramientas">
          <div className="input-icono"><Search size={17} /><input className="input" placeholder="Buscar por nombre, ciudad o ID" value={busqueda} onChange={(e) => { setBusqueda(e.target.value); pag.setPagina(1); }} aria-label="Buscar personas" /></div>
          <select className="input" value={ciudad} onChange={(e) => { setCiudad(e.target.value); pag.setPagina(1); }} aria-label="Filtrar por ciudad">
            <option value="">Todas las ciudades</option>
            {ciudades.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="input-icono" style={{ flex: '0 0 auto', minWidth: 0 }}>
            <ArrowDownAZ size={17} />
            <select className="input" value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Ordenar">
              {Object.entries(ORDENES).map(([k, o]) => <option key={k} value={k}>{o.texto}</option>)}
            </select>
          </div>
        </div>

        {!personas && !error && <EsqueletoTabla />}
        {personas && !filtradas.length && (
          <Vacio icono={Users} titulo={personas.length ? 'Sin resultados' : 'Aún no hay personas'}
            texto={personas.length ? 'Ningún registro coincide con la búsqueda o el filtro.' : 'Registre la primera persona de la organización.'}
            accion={!personas.length && <Boton onClick={() => navegar('/panel/personas/nueva')}><Plus size={16} />Agregar persona</Boton>} />
        )}
        {!!filtradas.length && (
          <>
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead><tr><th>Persona</th><th>Fecha de nacimiento</th><th>Edad</th><th>Ciudad</th><th>Estado</th><th><span className="sr-only">Acciones</span></th></tr></thead>
                <tbody>
                  {pag.visibles.map((p) => (
                    <tr key={p.id} className="clic" onClick={() => navegar(`/panel/personas/${p.id}`)}>
                      <td><div className="celda-persona"><Avatar nombre={p.nombreCompleto} /><div><div className="celda-principal">{p.nombreCompleto}</div><div className="celda-sec">ID {p.id}</div></div></div></td>
                      <td>{fechaLarga(p.fechaNacimiento)}</td>
                      <td><strong>{p.edad}</strong> <span className="tenue">años</span></td>
                      <td>{p.ciudad}</td>
                      <td><Insignia tipo="exito" punto>Activa</Insignia></td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="acciones">
                          <button className="btn-icono" title="Consultar" aria-label={`Consultar a ${p.nombreCompleto}`} onClick={() => navegar(`/panel/personas/${p.id}`)}><Eye size={17} /></button>
                          <button className="btn-icono" title="Editar" aria-label={`Editar a ${p.nombreCompleto}`} onClick={() => navegar(`/panel/personas/${p.id}/editar`)}><Pencil size={16} /></button>
                          <button className="btn-icono peligro" title="Eliminar" aria-label={`Eliminar a ${p.nombreCompleto}`} onClick={() => setEliminar(p)}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion {...pag} cantidad={filtradas.length} />
          </>
        )}
      </section>

      {eliminar && (
        <Confirmar titulo="Eliminar persona" onCerrar={() => setEliminar(null)}
          mensaje={<>¿Desea eliminar a <strong style={{ color: '#fff' }}>{eliminar.nombreCompleto}</strong>? Dejará de aparecer en los listados y en los reportes (borrado lógico).</>}
          onConfirmar={async () => {
            try { await gestionApi.eliminarPersona(eliminar.id); avisar(`${eliminar.nombreCompleto} se eliminó.`, 'exito', 'Persona eliminada'); cargar(); } catch (e) { avisar(e.message, 'error'); throw e; }
          }} />
      )}
    </>
  );
}
