import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Link2, Pencil, Phone, Plus, Trash2, UserX } from 'lucide-react';
import { gestionApi } from '../../../services/api';
import { EncabezadoPagina } from '../../../components/Navegacion';
import { Alerta, Avatar, Boton, Confirmar, Esqueleto, Insignia, Tarjeta, Vacio, useAvisos } from '../../../components/ui';
import { FormularioPerfil, FormularioTelefono } from '../../../components/Formularios';
import { fechaLarga } from '../../../components/Tabla';

/** Detalle (/panel/personas/:id) con sus teléfonos y perfiles, y navegación anterior/siguiente. */
export default function DetallePersona() {
  const { id } = useParams();
  const navegar = useNavigate();
  const avisar = useAvisos();
  const [p, setP] = useState(null);
  const [error, setError] = useState(null);
  const [vecinos, setVecinos] = useState({ anterior: null, siguiente: null });
  const [redes, setRedes] = useState([]);
  const [modal, setModal] = useState(null);
  const [eliminar, setEliminar] = useState(null);

  const cargar = useCallback(() => {
    setError(null);
    gestionApi.persona(id).then(setP).catch((e) => setError(e));
  }, [id]);

  useEffect(() => {
    setP(null);
    cargar();
    gestionApi.personas().then((lista) => {
      const orden = [...lista].sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'));
      const i = orden.findIndex((x) => String(x.id) === String(id));
      setVecinos({ anterior: orden[i - 1] || null, siguiente: orden[i + 1] || null });
    }).catch(() => {});
    gestionApi.redes().then(setRedes).catch(() => {});
  }, [id, cargar]);

  if (error?.status === 404) {
    return (
      <>
        <EncabezadoPagina titulo="Persona no encontrada" rutaPadre="/panel/personas" migas={[{ texto: 'Personas', a: '/panel/personas' }, { texto: 'No encontrada' }]} />
        <section className="tarjeta"><Vacio icono={UserX} titulo="La persona no existe o fue eliminada" texto="Puede volver al listado y elegir otra persona." accion={<Link className="btn btn-primario" to="/panel/personas">Ir a personas</Link>} /></section>
      </>
    );
  }

  const guardado = (texto) => () => { setModal(null); avisar(texto); cargar(); };

  return (
    <>
      <EncabezadoPagina titulo={p ? p.nombreCompleto : 'Detalle de la persona'} descripcion="Datos básicos, teléfonos y perfiles sociales asociados."
        rutaPadre="/panel/personas" migas={[{ texto: 'Personas', a: '/panel/personas' }, { texto: p?.nombreCompleto || 'Detalle' }]}
        acciones={p && (
          <>
            <Boton variante="secundario" onClick={() => navegar(`/panel/personas/${id}/editar`)}><Pencil size={16} />Editar</Boton>
            <Boton variante="peligro" onClick={() => setEliminar(p)}><Trash2 size={16} />Eliminar</Boton>
          </>
        )} />
      {error && <Alerta>{error.message}</Alerta>}

      {!p && !error && <div className="tarjeta" style={{ padding: 26 }}><Esqueleto alto={72} ancho={72} radio={20} /><Esqueleto alto={18} ancho="40%" style={{ marginTop: 16 }} /></div>}
      {p && (
        <>
          <section className="tarjeta perfil-cabecera" style={{ marginBottom: 18 }}>
            <Avatar nombre={p.nombreCompleto} tamano="lg" />
            <div style={{ flex: 1 }}>
              <h2>{p.nombreCompleto}</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                <Insignia tipo="exito" punto>Activa</Insignia>
                <Insignia tipo="cian">{p.edad} años</Insignia>
                <Insignia>{p.ciudad}</Insignia>
                <Insignia tipo="violeta">ID {p.id}</Insignia>
              </div>
            </div>
          </section>

          <div className="rejilla-detalle">
            <div style={{ display: 'grid', gap: 18 }}>
              <Tarjeta titulo="Datos básicos">
                <dl className="lista-datos">
                  <div><dt>Nombres</dt><dd>{p.nombres}</dd></div>
                  <div><dt>Apellidos</dt><dd>{p.apellidos}</dd></div>
                  <div><dt>Fecha de nacimiento</dt><dd>{fechaLarga(p.fechaNacimiento)}</dd></div>
                  <div><dt>Edad (calculada)</dt><dd>{p.edad} años</dd></div>
                  <div><dt>Ciudad</dt><dd>{p.ciudad}</dd></div>
                  <div><dt>Estado</dt><dd>Activa</dd></div>
                </dl>
              </Tarjeta>
              <Tarjeta titulo={`Teléfonos (${p.telefonos.length})`} icono={Phone}
                accion={<Boton tamano="sm" variante="secundario" onClick={() => setModal({ tipo: 'telefono' })}><Plus size={15} />Agregar</Boton>}>
                {p.telefonos.length ? (
                  <ul className="lista-items">
                    {p.telefonos.map((t) => (
                      <li key={t.id}>
                        <span className="icono-neon sm violeta"><Phone size={15} /></span>
                        <span className="crece"><strong className="trunc" style={{ color: '#fff' }}>{t.numero}</strong><span className="tenue" style={{ fontSize: 12 }}>{t.tipo}</span></span>
                        <Insignia tipo={t.activo ? 'exito' : 'apagado'} punto>{t.activo ? 'Activo' : 'Inactivo'}</Insignia>
                        <button className="btn-icono" aria-label={`Editar ${t.numero}`} onClick={() => setModal({ tipo: 'telefono', item: t })}><Pencil size={15} /></button>
                        <button className="btn-icono peligro" aria-label={`Eliminar ${t.numero}`} onClick={() => setEliminar({ tipo: 'telefono', item: t })}><Trash2 size={15} /></button>
                      </li>
                    ))}
                  </ul>
                ) : <Vacio icono={Phone} titulo="Sin registros" texto="Esta persona no tiene teléfonos." />}
              </Tarjeta>
            </div>
            <Tarjeta titulo={`Perfiles sociales (${p.perfiles.length})`} icono={Link2}
              accion={<Boton tamano="sm" variante="secundario" onClick={() => setModal({ tipo: 'perfil' })} disabled={!redes.length}><Plus size={15} />Agregar</Boton>}>
              {p.perfiles.length ? (
                <ul className="lista-items">
                  {p.perfiles.map((pf) => (
                    <li key={pf.redSocialId}>
                      <span className="icono-neon sm azul"><Link2 size={15} /></span>
                      <span className="crece"><strong style={{ color: '#fff' }}>{pf.redSocial}</strong><a className="trunc" href={pf.urlPerfil} target="_blank" rel="noreferrer" style={{ fontSize: 12.5 }}>{pf.urlPerfil.replace(/^https?:\/\//, '')} <ExternalLink size={11} style={{ display: 'inline' }} /></a></span>
                      <button className="btn-icono" aria-label={`Editar perfil de ${pf.redSocial}`} onClick={() => setModal({ tipo: 'perfil', item: pf })}><Pencil size={15} /></button>
                      <button className="btn-icono peligro" aria-label={`Eliminar perfil de ${pf.redSocial}`} onClick={() => setEliminar({ tipo: 'perfil', item: pf })}><Trash2 size={15} /></button>
                    </li>
                  ))}
                </ul>
              ) : <Vacio icono={Link2} titulo="Sin registros" texto="Esta persona no tiene perfiles sociales." />}
            </Tarjeta>
          </div>

          <nav className="navegacion-registros" aria-label="Navegar entre personas">
            <Boton variante="secundario" disabled={!vecinos.anterior} onClick={() => navegar(`/panel/personas/${vecinos.anterior.id}`)}>
              <ChevronLeft size={16} />{vecinos.anterior ? vecinos.anterior.nombreCompleto : 'Anterior'}
            </Boton>
            <Boton variante="secundario" disabled={!vecinos.siguiente} onClick={() => navegar(`/panel/personas/${vecinos.siguiente.id}`)}>
              {vecinos.siguiente ? vecinos.siguiente.nombreCompleto : 'Siguiente'}<ChevronRight size={16} />
            </Boton>
          </nav>
        </>
      )}

      {modal?.tipo === 'telefono' && <FormularioTelefono telefono={modal.item} personas={[p]} usuarioFijo={p.id} onCerrar={() => setModal(null)} onGuardado={(_r, e) => guardado(e ? 'Teléfono actualizado' : 'Teléfono registrado')()} />}
      {modal?.tipo === 'perfil' && <FormularioPerfil perfil={modal.item} personas={[p]} redes={redes} usuarioFijo={p.id} onCerrar={() => setModal(null)} onGuardado={(_r, e) => guardado(e ? 'Perfil actualizado' : 'Perfil registrado')()} />}
      {eliminar && (
        <Confirmar
          titulo={eliminar.tipo === 'telefono' ? 'Eliminar teléfono' : eliminar.tipo === 'perfil' ? 'Eliminar perfil social' : 'Eliminar persona'}
          mensaje={eliminar.tipo === 'telefono' ? `¿Desea eliminar el número ${eliminar.item.numero}?`
            : eliminar.tipo === 'perfil' ? `¿Desea eliminar el perfil de ${eliminar.item.redSocial}?`
              : `¿Desea eliminar a ${p.nombreCompleto}? Dejará de aparecer en listados y reportes (borrado lógico).`}
          onCerrar={() => setEliminar(null)}
          onConfirmar={async () => {
            try {
              if (eliminar.tipo === 'telefono') { await gestionApi.eliminarTelefono(eliminar.item.id); avisar('Teléfono eliminado'); cargar(); }
              else if (eliminar.tipo === 'perfil') { await gestionApi.eliminarPerfil(eliminar.item.redSocialId, p.id); avisar('Perfil eliminado'); cargar(); }
              else { await gestionApi.eliminarPersona(p.id); avisar(`${p.nombreCompleto} se eliminó.`, 'exito', 'Persona eliminada'); navegar('/panel/personas', { replace: true }); }
            } catch (e) { avisar(e.message, 'error'); throw e; }
          }} />
      )}
    </>
  );
}
