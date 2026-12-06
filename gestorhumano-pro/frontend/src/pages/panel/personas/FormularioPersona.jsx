import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, MapPin, Save, User } from 'lucide-react';
import { gestionApi } from '../../../services/api';
import { EncabezadoPagina, useVolver } from '../../../components/Navegacion';
import { Alerta, Boton, Campo, Entrada, Esqueleto, Tarjeta, useAvisos } from '../../../components/ui';

const VACIA = { nombres: '', apellidos: '', fechaNacimiento: '', ciudad: '' };
const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

/** Crear (/panel/personas/nueva) o editar (/panel/personas/:id/editar). Solo se envían campos editables. */
export default function FormularioPersona() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navegar = useNavigate();
  const avisar = useAvisos();
  const volver = useVolver(editando ? `/panel/personas/${id}` : '/panel/personas');
  const [f, setF] = useState(VACIA);
  const [original, setOriginal] = useState(null);
  const [cargandoDatos, setCargandoDatos] = useState(editando);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const primerCampo = useRef(null);

  useEffect(() => {
    if (!editando) { primerCampo.current?.focus(); return; }
    gestionApi.persona(id)
      .then((p) => { const datos = { nombres: p.nombres, apellidos: p.apellidos, fechaNacimiento: p.fechaNacimiento, ciudad: p.ciudad }; setF(datos); setOriginal(p); })
      .catch((e) => setError(e.message))
      .finally(() => setCargandoDatos(false));
  }, [id, editando]);

  const validar = () => {
    const e = {};
    if (!f.nombres.trim()) e.nombres = 'Los nombres son obligatorios';
    if (!f.apellidos.trim()) e.apellidos = 'Los apellidos son obligatorios';
    if (!f.fechaNacimiento) e.fechaNacimiento = 'La fecha de nacimiento es obligatoria';
    else if (f.fechaNacimiento > hoy()) e.fechaNacimiento = 'La fecha no puede ser futura';
    if (!f.ciudad.trim()) e.ciudad = 'La ciudad es obligatoria';
    return e;
  };

  const guardar = async (e) => {
    e.preventDefault();
    const locales = validar();
    setErrores(locales); setError('');
    if (Object.keys(locales).length) return;
    setGuardando(true);
    try {
      const p = editando ? await gestionApi.editarPersona(id, f) : await gestionApi.crearPersona(f);
      avisar(`${p.nombreCompleto} · ${p.edad} años (calculada por el servidor).`, 'exito', editando ? 'Persona actualizada' : 'Persona registrada');
      navegar(`/panel/personas/${p.id}`, { replace: true });
    } catch (err) {
      setError(err.message); setErrores(err.porCampo || {}); setGuardando(false);
    }
  };

  const campo = (nombre, etiqueta, icono, props = {}) => (
    <Campo etiqueta={etiqueta} id={nombre} error={errores[nombre]} obligatorio>
      <Entrada id={nombre} icono={icono} value={f[nombre]} onChange={(e) => { setF({ ...f, [nombre]: e.target.value }); if (errores[nombre]) setErrores({ ...errores, [nombre]: '' }); }} error={errores[nombre]} {...props} />
    </Campo>
  );

  return (
    <>
      <EncabezadoPagina titulo={editando ? 'Editar persona' : 'Registrar persona'}
        descripcion={editando ? 'Actualice los datos básicos. La edad se recalcula en el servidor.' : 'Complete los datos básicos. La edad y el estado los controla el servidor.'}
        rutaPadre={editando ? `/panel/personas/${id}` : '/panel/personas'}
        migas={[{ texto: 'Personas', a: '/panel/personas' }, ...(editando && original ? [{ texto: original.nombreCompleto, a: `/panel/personas/${id}` }] : []), { texto: editando ? 'Editar' : 'Nueva' }]} />
      <div className="rejilla-detalle">
        <Tarjeta titulo="Datos de la persona" icono={User}>
          <Alerta>{error}</Alerta>
          {cargandoDatos ? <div style={{ display: 'grid', gap: 16 }}>{[0, 1, 2].map((i) => <Esqueleto key={i} alto={44} />)}</div> : (
            <form onSubmit={guardar} noValidate>
              <div className="fila">
                {campo('nombres', 'Nombres', User, { maxLength: 60, ref: primerCampo, autoComplete: 'off' })}
                {campo('apellidos', 'Apellidos', User, { maxLength: 60, autoComplete: 'off' })}
              </div>
              <div className="fila">
                {campo('fechaNacimiento', 'Fecha de nacimiento', CalendarDays, { type: 'date', max: hoy(), min: '1900-01-01' })}
                {campo('ciudad', 'Ciudad', MapPin, { maxLength: 60 })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <Boton variante="secundario" onClick={volver}>Cancelar</Boton>
                <Boton type="submit" cargando={guardando}>{!guardando && <Save size={16} />}{editando ? 'Guardar cambios' : 'Registrar persona'}</Boton>
              </div>
            </form>
          )}
        </Tarjeta>
        <Tarjeta titulo="Reglas que aplica el servidor">
          <ul className="lista-check">
            {['La edad se calcula a partir de la fecha de nacimiento; no se envía desde el cliente.', 'La fecha de nacimiento debe ser real y no puede ser futura.', 'Nombres, apellidos y ciudad admiten hasta 60 caracteres.', 'El estado lo controla el servidor: al eliminar, la persona queda inactiva (borrado lógico).', 'Después de guardar podrá agregar teléfonos y perfiles sociales desde el detalle.'].map((t) => (
              <li key={t}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M20 6 9 17l-5-5" /></svg>{t}</li>
            ))}
          </ul>
        </Tarjeta>
      </div>
    </>
  );
}
