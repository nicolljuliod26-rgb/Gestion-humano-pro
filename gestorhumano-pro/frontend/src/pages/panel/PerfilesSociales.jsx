import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Link2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { gestionApi } from '../../services/api';
import { EncabezadoPagina } from '../../components/Navegacion';
import { Alerta, Avatar, Boton, Confirmar, EsqueletoTabla, Insignia, Vacio, useAvisos } from '../../components/ui';
import { FormularioPerfil } from '../../components/Formularios';
import { Paginacion, usePaginacion } from '../../components/Tabla';

export default function PerfilesSociales() {
  const avisar = useAvisos();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [red, setRed] = useState('');
  const [persona, setPersona] = useState('');
  const [modal, setModal] = useState(null);
  const [eliminar, setEliminar] = useState(null);

  const cargar = useCallback(() => {
    setError('');
    Promise.all([gestionApi.perfiles(), gestionApi.personas(), gestionApi.redes()])
      .then(([perfiles, personas, redes]) => setDatos({ perfiles, personas, redes }))
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (datos?.perfiles || []).filter((p) => (!red || String(p.redSocialId) === red)
      && (!persona || String(p.usuarioId) === persona)
      && (!q || `${p.persona} ${p.redSocial} ${p.urlPerfil}`.toLowerCase().includes(q)));
  }, [datos, busqueda, red, persona]);
  const pag = usePaginacion(filtrados);
  const reiniciar = (fn) => (e) => { fn(e.target.value); pag.setPagina(1); };

  return (
    <>
      <EncabezadoPagina titulo="Perfiles sociales" descripcion="Perfiles de cada persona en las redes del catálogo. Filtre por persona para consultar los de una sola."
        migas={[{ texto: 'Gestión de personal' }, { texto: 'Perfiles sociales' }]}
        acciones={<><Link to="/panel/redes-sociales" className="btn btn-secundario">Catálogo de redes</Link><Boton onClick={() => setModal({})} disabled={!datos?.personas.length || !datos?.redes.length}><Plus size={17} />Registrar perfil</Boton></>} />
      {error && <Alerta>{error} <button className="btn btn-fantasma btn-sm" onClick={cargar}>Reintentar</button></Alerta>}

      <section className="tarjeta">
        <div className="barra-herramientas">
          <div className="input-icono"><Search size={17} /><input className="input" placeholder="Buscar por persona, red o dirección" value={busqueda} onChange={reiniciar(setBusqueda)} aria-label="Buscar perfiles" /></div>
          <select className="input" value={persona} onChange={reiniciar(setPersona)} aria-label="Filtrar por persona">
            <option value="">Todas las personas</option>
            {(datos?.personas || []).map((p) => <option key={p.id} value={p.id}>{p.nombreCompleto}</option>)}
          </select>
          <select className="input" value={red} onChange={reiniciar(setRed)} aria-label="Filtrar por red">
            <option value="">Todas las redes</option>
            {(datos?.redes || []).map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
          </select>
        </div>
        {!datos && !error && <EsqueletoTabla />}
        {datos && !filtrados.length && <Vacio icono={Link2} titulo={datos.perfiles.length ? 'Sin resultados' : 'Aún no hay perfiles'} texto={datos.perfiles.length ? 'Ningún perfil coincide con los filtros.' : 'Registre el primer perfil social.'} />}
        {!!filtrados.length && (
          <>
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead><tr><th>Persona</th><th>Red</th><th>Dirección del perfil</th><th><span className="sr-only">Acciones</span></th></tr></thead>
                <tbody>
                  {pag.visibles.map((p) => (
                    <tr key={`${p.redSocialId}-${p.usuarioId}`}>
                      <td><Link to={`/panel/personas/${p.usuarioId}`} className="celda-persona" style={{ color: 'inherit' }}><Avatar nombre={p.persona} tamano="sm" /><span className="celda-principal">{p.persona}</span></Link></td>
                      <td><Insignia tipo="violeta">{p.redSocial}</Insignia></td>
                      <td style={{ maxWidth: 360 }}><a href={p.urlPerfil} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, maxWidth: '100%' }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.urlPerfil.replace(/^https?:\/\//, '')}</span><ExternalLink size={12} style={{ flexShrink: 0 }} /></a></td>
                      <td>
                        <div className="acciones">
                          <button className="btn-icono" title="Editar" aria-label={`Editar perfil de ${p.persona} en ${p.redSocial}`} onClick={() => setModal({ item: p })}><Pencil size={16} /></button>
                          <button className="btn-icono peligro" title="Eliminar" aria-label={`Eliminar perfil de ${p.persona} en ${p.redSocial}`} onClick={() => setEliminar(p)}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion {...pag} cantidad={filtrados.length} />
          </>
        )}
      </section>

      {modal && <FormularioPerfil perfil={modal.item} personas={datos.personas} redes={datos.redes} onCerrar={() => setModal(null)}
        onGuardado={(_p, e) => { setModal(null); avisar(e ? 'Perfil actualizado' : 'Perfil registrado'); cargar(); }} />}
      {eliminar && (
        <Confirmar titulo="Eliminar perfil social" mensaje={`¿Desea eliminar el perfil de ${eliminar.persona} en ${eliminar.redSocial}?`} onCerrar={() => setEliminar(null)}
          onConfirmar={async () => { try { await gestionApi.eliminarPerfil(eliminar.redSocialId, eliminar.usuarioId); avisar('Perfil eliminado'); cargar(); } catch (e) { avisar(e.message, 'error'); throw e; } }} />
      )}
    </>
  );
}
