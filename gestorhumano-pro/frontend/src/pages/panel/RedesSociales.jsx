import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hash, Lock, Pencil, Plus, Share2, Trash2 } from 'lucide-react';
import { gestionApi } from '../../services/api';
import { EncabezadoPagina } from '../../components/Navegacion';
import { Alerta, Boton, Confirmar, EsqueletoTabla, Insignia, Tarjeta, Vacio, useAvisos } from '../../components/ui';
import { FormularioRed } from '../../components/Formularios';

export default function RedesSociales() {
  const avisar = useAvisos();
  const [redes, setRedes] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [eliminar, setEliminar] = useState(null);

  const cargar = useCallback(() => { setError(''); gestionApi.redes().then(setRedes).catch((e) => setError(e.message)); }, []);
  useEffect(() => { cargar(); }, [cargar]);

  return (
    <>
      <EncabezadoPagina titulo="Redes sociales" descripcion="Catálogo de redes disponibles para registrar perfiles sociales."
        migas={[{ texto: 'Gestión de personal' }, { texto: 'Redes sociales' }]}
        acciones={<><Link to="/panel/perfiles-sociales" className="btn btn-secundario">Ver perfiles</Link><Boton onClick={() => setModal({})}><Plus size={17} />Nueva red</Boton></>} />
      {error && <Alerta>{error} <button className="btn btn-fantasma btn-sm" onClick={cargar}>Reintentar</button></Alerta>}

      <div className="rejilla-dos" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,0.6fr)' }}>
        <section className="tarjeta">
          {!redes && !error && <EsqueletoTabla filas={4} />}
          {redes && !redes.length && <Vacio icono={Share2} titulo="El catálogo está vacío" texto="Agregue la primera red social." accion={<Boton onClick={() => setModal({})}><Plus size={16} />Nueva red</Boton>} />}
          {!!redes?.length && (
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead><tr><th>Red social</th><th>Perfiles asociados</th><th><span className="sr-only">Acciones</span></th></tr></thead>
                <tbody>
                  {redes.map((r) => (
                    <tr key={r.id}>
                      <td><div className="celda-persona"><span className="icono-neon sm azul"><Hash size={15} /></span><div><div className="celda-principal">{r.nombre}</div><div className="celda-sec">ID {r.id}</div></div></div></td>
                      <td>{r.totalPerfiles ? <Insignia tipo="violeta">{r.totalPerfiles} {r.totalPerfiles === 1 ? 'perfil' : 'perfiles'}</Insignia> : <span className="tenue">Sin perfiles</span>}</td>
                      <td>
                        <div className="acciones">
                          <button className="btn-icono" title="Editar" aria-label={`Editar ${r.nombre}`} onClick={() => setModal({ item: r })}><Pencil size={16} /></button>
                          <button className="btn-icono peligro" title={r.totalPerfiles ? 'Tiene perfiles asociados' : 'Eliminar'} aria-label={`Eliminar ${r.nombre}`} onClick={() => setEliminar(r)}>
                            {r.totalPerfiles ? <Lock size={15} /> : <Trash2 size={16} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <Tarjeta titulo="Reglas del catálogo" icono={Lock}>
          <ul className="lista-check">
            {['El nombre de cada red es único (409 si se repite).', 'Una red con perfiles asociados no se puede eliminar (409). Elimine primero sus perfiles.', 'Cada persona puede tener como máximo un perfil por red.'].map((t) => (
              <li key={t}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M20 6 9 17l-5-5" /></svg>{t}</li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      {modal && <FormularioRed red={modal.item} onCerrar={() => setModal(null)} onGuardado={(_r, e) => { setModal(null); avisar(e ? 'Red actualizada' : 'Red creada'); cargar(); }} />}
      {eliminar && (
        <Confirmar titulo="Eliminar red social" onCerrar={() => setEliminar(null)}
          mensaje={eliminar.totalPerfiles
            ? `La red ${eliminar.nombre} tiene ${eliminar.totalPerfiles} perfil(es) asociado(s). El servidor rechazará la eliminación hasta que los quite.`
            : `¿Desea eliminar la red ${eliminar.nombre} del catálogo?`}
          onConfirmar={async () => { try { await gestionApi.eliminarRed(eliminar.id); avisar('Red eliminada'); cargar(); } catch (e) { avisar(e.message, 'error', 'No se pudo eliminar'); throw e; } }} />
      )}
    </>
  );
}
