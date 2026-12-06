import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { gestionApi } from '../../services/api';
import { EncabezadoPagina } from '../../components/Navegacion';
import { Alerta, Boton, Confirmar, EsqueletoTabla, Insignia, Vacio, useAvisos } from '../../components/ui';
import { FormularioTelefono, TIPOS_TELEFONO } from '../../components/Formularios';
import { Paginacion, usePaginacion } from '../../components/Tabla';

export default function Telefonos() {
  const avisar = useAvisos();
  const [telefonos, setTelefonos] = useState(null);
  const [personas, setPersonas] = useState([]);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState('');
  const [estado, setEstado] = useState('');
  const [modal, setModal] = useState(null);
  const [eliminar, setEliminar] = useState(null);

  const cargar = useCallback(() => {
    setError('');
    Promise.all([gestionApi.telefonos(), gestionApi.personas()]).then(([t, p]) => { setTelefonos(t); setPersonas(p); }).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (telefonos || []).filter((t) => (!tipo || t.tipo === tipo)
      && (!estado || String(t.activo) === estado)
      && (!q || `${t.numero} ${t.persona}`.toLowerCase().includes(q)));
  }, [telefonos, busqueda, tipo, estado]);
  const pag = usePaginacion(filtrados);
  const reiniciar = (fn) => (e) => { fn(e.target.value); pag.setPagina(1); };

  return (
    <>
      <EncabezadoPagina titulo="Teléfonos" descripcion="Números de contacto asociados a cada persona activa."
        migas={[{ texto: 'Gestión de personal' }, { texto: 'Teléfonos' }]}
        acciones={<Boton onClick={() => setModal({})} disabled={!personas.length}><Plus size={17} />Registrar teléfono</Boton>} />
      {error && <Alerta>{error} <button className="btn btn-fantasma btn-sm" onClick={cargar}>Reintentar</button></Alerta>}
      {telefonos && !personas.length && <Alerta tipo="info">Primero registre una persona para poder asociarle teléfonos. <Link to="/panel/personas/nueva">Registrar persona</Link></Alerta>}

      <section className="tarjeta">
        <div className="barra-herramientas">
          <div className="input-icono"><Search size={17} /><input className="input" placeholder="Buscar por número o persona" value={busqueda} onChange={reiniciar(setBusqueda)} aria-label="Buscar teléfonos" /></div>
          <select className="input" value={tipo} onChange={reiniciar(setTipo)} aria-label="Filtrar por tipo">
            <option value="">Todos los tipos</option>
            {TIPOS_TELEFONO.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select className="input" value={estado} onChange={reiniciar(setEstado)} aria-label="Filtrar por estado">
            <option value="">Todos los estados</option><option value="true">Activos</option><option value="false">Inactivos</option>
          </select>
        </div>
        {!telefonos && !error && <EsqueletoTabla />}
        {telefonos && !filtrados.length && <Vacio icono={Phone} titulo={telefonos.length ? 'Sin resultados' : 'Aún no hay teléfonos'} texto={telefonos.length ? 'Ningún teléfono coincide con los filtros.' : 'Registre el primer número de contacto.'} />}
        {!!filtrados.length && (
          <>
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead><tr><th>Número</th><th>Tipo</th><th>Persona</th><th>Estado</th><th><span className="sr-only">Acciones</span></th></tr></thead>
                <tbody>
                  {pag.visibles.map((t) => (
                    <tr key={t.id}>
                      <td><div className="celda-persona"><span className="icono-neon sm violeta"><Phone size={15} /></span><span className="celda-principal mono">{t.numero}</span></div></td>
                      <td><Insignia tipo="cian">{t.tipo}</Insignia></td>
                      <td><Link to={`/panel/personas/${t.usuarioId}`}>{t.persona}</Link></td>
                      <td><Insignia tipo={t.activo ? 'exito' : 'apagado'} punto>{t.activo ? 'Activo' : 'Inactivo'}</Insignia></td>
                      <td>
                        <div className="acciones">
                          <button className="btn-icono" title="Editar" aria-label={`Editar ${t.numero}`} onClick={() => setModal({ item: t })}><Pencil size={16} /></button>
                          <button className="btn-icono peligro" title="Eliminar" aria-label={`Eliminar ${t.numero}`} onClick={() => setEliminar(t)}><Trash2 size={16} /></button>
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

      {modal && <FormularioTelefono telefono={modal.item} personas={personas} onCerrar={() => setModal(null)}
        onGuardado={(_t, editado) => { setModal(null); avisar(editado ? 'Teléfono actualizado' : 'Teléfono registrado'); cargar(); }} />}
      {eliminar && (
        <Confirmar titulo="Eliminar teléfono" mensaje={`¿Desea eliminar el número ${eliminar.numero} de ${eliminar.persona}?`} onCerrar={() => setEliminar(null)}
          onConfirmar={async () => { try { await gestionApi.eliminarTelefono(eliminar.id); avisar('Teléfono eliminado'); cargar(); } catch (e) { avisar(e.message, 'error'); throw e; } }} />
      )}
    </>
  );
}
