import { useState } from 'react';
import { Globe, Hash, Phone } from 'lucide-react';
import { gestionApi } from '../services/api';
import { Alerta, Boton, Campo, Entrada, Modal } from './ui';

export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

/** Hook común: envía, muestra el error general y marca los campos que devolvió el backend (400). */
function useEnvio() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState({});
  const enviar = async (fn) => {
    setCargando(true); setError(''); setErrores({});
    try { return await fn(); } catch (err) { setError(err.message); setErrores(err.porCampo || {}); return null; } finally { setCargando(false); }
  };
  return { cargando, error, errores, setErrores, enviar };
}

/** Crear o editar un teléfono. Si se pasa usuarioFijo, la persona no se puede cambiar. */
export function FormularioTelefono({ telefono, personas, usuarioFijo, onCerrar, onGuardado }) {
  const [f, setF] = useState(telefono
    ? { numero: telefono.numero, tipo: telefono.tipo, usuarioId: String(telefono.usuarioId), activo: telefono.activo }
    : { numero: '', tipo: 'Celular', usuarioId: usuarioFijo ? String(usuarioFijo) : '', activo: true });
  const { cargando, error, errores, setErrores, enviar } = useEnvio();

  const guardar = async (e) => {
    e.preventDefault();
    const locales = {};
    if (!f.usuarioId) locales.usuarioId = 'Seleccione la persona';
    if (!/^\+?\d{7,15}$/.test(f.numero.replace(/[\s()-]/g, ''))) locales.numero = 'Entre 7 y 15 dígitos (admite + inicial)';
    setErrores(locales);
    if (Object.keys(locales).length) return;
    const datos = { ...f, usuarioId: Number(f.usuarioId) };
    const r = await enviar(() => (telefono ? gestionApi.editarTelefono(telefono.id, datos) : gestionApi.crearTelefono(datos)));
    if (r) onGuardado(r, Boolean(telefono));
  };

  return (
    <Modal titulo={telefono ? 'Editar teléfono' : 'Registrar teléfono'} descripcion="Número de contacto asociado a una persona." onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-telefono" cargando={cargando}>Guardar</Boton></>}>
      <Alerta>{error}</Alerta>
      <form id="form-telefono" onSubmit={guardar} noValidate>
        <Campo etiqueta="Persona" id="usuarioId" error={errores.usuarioId} obligatorio>
          <select id="usuarioId" className={`input${errores.usuarioId ? ' invalido' : ''}`} value={f.usuarioId} disabled={Boolean(usuarioFijo)} onChange={(e) => setF({ ...f, usuarioId: e.target.value })}>
            <option value="">Seleccione una persona</option>
            {personas.map((p) => <option key={p.id} value={p.id}>{p.nombreCompleto}</option>)}
          </select>
        </Campo>
        <div className="fila">
          <Campo etiqueta="Número" id="numero" error={errores.numero} ayuda="Ej.: +573001234567" obligatorio>
            <Entrada id="numero" icono={Phone} value={f.numero} inputMode="tel" maxLength={20} onChange={(e) => setF({ ...f, numero: e.target.value })} error={errores.numero} />
          </Campo>
          <Campo etiqueta="Tipo" id="tipo" error={errores.tipo} obligatorio>
            <select id="tipo" className="input" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
              {TIPOS_TELEFONO.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Campo>
        </div>
        <label className="check" style={{ alignItems: 'center' }}>
          <span className="interruptor"><input type="checkbox" checked={f.activo} onChange={(e) => setF({ ...f, activo: e.target.checked })} /><span /></span>
          Teléfono activo
        </label>
      </form>
    </Modal>
  );
}

/** Crear o editar un perfil social. La llave (persona + red) no se puede cambiar al editar. */
export function FormularioPerfil({ perfil, personas, redes, usuarioFijo, onCerrar, onGuardado }) {
  const [f, setF] = useState(perfil
    ? { usuarioId: String(perfil.usuarioId), redSocialId: String(perfil.redSocialId), urlPerfil: perfil.urlPerfil }
    : { usuarioId: usuarioFijo ? String(usuarioFijo) : '', redSocialId: '', urlPerfil: 'https://' });
  const { cargando, error, errores, setErrores, enviar } = useEnvio();

  const guardar = async (e) => {
    e.preventDefault();
    const locales = {};
    if (!f.usuarioId) locales.usuarioId = 'Seleccione la persona';
    if (!f.redSocialId) locales.redSocialId = 'Seleccione la red social';
    if (!/^https?:\/\/.+\..+/i.test(f.urlPerfil.trim())) locales.urlPerfil = 'Debe empezar por http:// o https:// y ser una dirección válida';
    setErrores(locales);
    if (Object.keys(locales).length) return;
    const r = await enviar(() => (perfil
      ? gestionApi.editarPerfil(perfil.redSocialId, perfil.usuarioId, { urlPerfil: f.urlPerfil.trim() })
      : gestionApi.crearPerfil({ usuarioId: Number(f.usuarioId), redSocialId: Number(f.redSocialId), urlPerfil: f.urlPerfil.trim() })));
    if (r) onGuardado(r, Boolean(perfil));
  };

  return (
    <Modal titulo={perfil ? 'Editar perfil social' : 'Registrar perfil social'} descripcion="Una persona solo puede tener un perfil por red social." onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-perfil" cargando={cargando}>Guardar</Boton></>}>
      <Alerta>{error}</Alerta>
      <form id="form-perfil" onSubmit={guardar} noValidate>
        <Campo etiqueta="Persona" id="usuarioId" error={errores.usuarioId} obligatorio>
          <select id="usuarioId" className={`input${errores.usuarioId ? ' invalido' : ''}`} value={f.usuarioId} disabled={Boolean(perfil || usuarioFijo)} onChange={(e) => setF({ ...f, usuarioId: e.target.value })}>
            <option value="">Seleccione una persona</option>
            {personas.map((p) => <option key={p.id} value={p.id}>{p.nombreCompleto}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Red social" id="redSocialId" error={errores.redSocialId} obligatorio ayuda={perfil ? 'La persona y la red identifican el perfil y no se pueden cambiar.' : undefined}>
          <select id="redSocialId" className={`input${errores.redSocialId ? ' invalido' : ''}`} value={f.redSocialId} disabled={Boolean(perfil)} onChange={(e) => setF({ ...f, redSocialId: e.target.value })}>
            <option value="">Seleccione una red</option>
            {redes.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Dirección del perfil" id="urlPerfil" error={errores.urlPerfil} obligatorio>
          <Entrada id="urlPerfil" icono={Globe} value={f.urlPerfil} maxLength={255} onChange={(e) => setF({ ...f, urlPerfil: e.target.value })} error={errores.urlPerfil} />
        </Campo>
      </form>
    </Modal>
  );
}

export function FormularioRed({ red, onCerrar, onGuardado }) {
  const [nombre, setNombre] = useState(red?.nombre || '');
  const { cargando, error, errores, setErrores, enviar } = useEnvio();
  const guardar = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) { setErrores({ nombre: 'El nombre es obligatorio' }); return; }
    const r = await enviar(() => (red ? gestionApi.editarRed(red.id, { nombre }) : gestionApi.crearRed({ nombre })));
    if (r) onGuardado(r, Boolean(red));
  };
  return (
    <Modal titulo={red ? 'Editar red social' : 'Nueva red social'} tamano="sm" onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-red" cargando={cargando}>Guardar</Boton></>}>
      <Alerta>{error}</Alerta>
      <form id="form-red" onSubmit={guardar} noValidate>
        <Campo etiqueta="Nombre de la red" id="nombre" error={errores.nombre} obligatorio ayuda="Máximo 45 caracteres. No se admiten nombres repetidos.">
          <Entrada id="nombre" icono={Hash} value={nombre} maxLength={45} onChange={(e) => setNombre(e.target.value)} error={errores.nombre} />
        </Campo>
      </form>
    </Modal>
  );
}
