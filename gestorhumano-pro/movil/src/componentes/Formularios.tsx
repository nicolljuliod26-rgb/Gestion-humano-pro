import { useState } from 'react';
import { Text, View } from 'react-native';
import { AlertTriangle, Globe, Hash, Phone } from 'lucide-react-native';
import { ErrorApi, gestionApi } from '../servicios/api';
import type { PerfilSocial, Persona, RedSocial, Telefono } from '../servicios/tipos';
import { Alerta, Boton, Campo, Entrada, HojaModal, IconoNeon, Interruptor, Selector } from './ui';
import { color } from '../tema';

export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'] as const;

function useEnvio() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const enviar = async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setCargando(true); setError(''); setErrores({});
    try { return await fn(); } catch (e) {
      setError((e as Error).message);
      if (e instanceof ErrorApi) setErrores(e.porCampo);
      return null;
    } finally { setCargando(false); }
  };
  return { cargando, error, errores, setErrores, enviar };
}

/** Confirmación antes de una operación destructiva. */
export function Confirmar({ visible, titulo, mensaje, textoConfirmar = 'Eliminar', onConfirmar, onCerrar }: {
  visible: boolean; titulo: string; mensaje: string; textoConfirmar?: string; onConfirmar: () => Promise<void>; onCerrar: () => void;
}) {
  const [cargando, setCargando] = useState(false);
  return (
    <HojaModal visible={visible} titulo={titulo} onCerrar={onCerrar}>
      <View style={{ marginBottom: 16 }}><IconoNeon icono={AlertTriangle} tono={color.rojo} tamano={52} /></View>
      <Text style={{ color: color.texto2, fontSize: 15, lineHeight: 22, marginBottom: 22 }}>{mensaje}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Boton texto="Cancelar" variante="secundario" onPress={onCerrar} style={{ flex: 1 }} />
        <Boton texto={textoConfirmar} variante="peligro" cargando={cargando} style={{ flex: 1 }}
          onPress={async () => { setCargando(true); try { await onConfirmar(); onCerrar(); } catch { /* el aviso lo muestra quien llama */ } finally { setCargando(false); } }} />
      </View>
    </HojaModal>
  );
}

export function FormularioTelefono({ visible, telefono, personas, usuarioFijo, onCerrar, onGuardado }: {
  visible: boolean; telefono?: Telefono; personas: Pick<Persona, 'id' | 'nombreCompleto'>[]; usuarioFijo?: number; onCerrar: () => void; onGuardado: (editado: boolean) => void;
}) {
  const [numero, setNumero] = useState(telefono?.numero || '');
  const [tipoTel, setTipoTel] = useState<string>(telefono?.tipo || 'Celular');
  const [usuarioId, setUsuarioId] = useState<number | null>(telefono?.usuarioId ?? usuarioFijo ?? null);
  const [activo, setActivo] = useState(telefono?.activo ?? true);
  const { cargando, error, errores, setErrores, enviar } = useEnvio();

  const guardar = async () => {
    const e: Record<string, string> = {};
    if (!usuarioId) e.usuarioId = 'Seleccione la persona';
    if (!/^\+?\d{7,15}$/.test(numero.replace(/[\s()-]/g, ''))) e.numero = 'Entre 7 y 15 dígitos (admite + inicial)';
    setErrores(e);
    if (Object.keys(e).length || !usuarioId) return;
    const datos = { numero, tipo: tipoTel, usuarioId, activo };
    const r = await enviar(() => (telefono ? gestionApi.editarTelefono(telefono.id, datos) : gestionApi.crearTelefono(datos)));
    if (r) onGuardado(Boolean(telefono));
  };

  return (
    <HojaModal visible={visible} titulo={telefono ? 'Editar teléfono' : 'Registrar teléfono'} onCerrar={onCerrar}>
      <Alerta>{error}</Alerta>
      <Campo etiqueta="Persona" error={errores.usuarioId} obligatorio>
        <Selector valor={usuarioId} onCambio={setUsuarioId} placeholder="Seleccione una persona" deshabilitado={Boolean(usuarioFijo)} error={errores.usuarioId}
          opciones={personas.map((p) => ({ valor: p.id, texto: p.nombreCompleto }))} />
      </Campo>
      <Campo etiqueta="Número" error={errores.numero} ayuda="Ej.: +573001234567" obligatorio>
        <Entrada icono={Phone} value={numero} onChangeText={setNumero} keyboardType="phone-pad" maxLength={20} error={errores.numero} />
      </Campo>
      <Campo etiqueta="Tipo" obligatorio>
        <Selector valor={tipoTel} onCambio={setTipoTel} placeholder="Tipo de teléfono" opciones={TIPOS_TELEFONO.map((t) => ({ valor: t, texto: t }))} />
      </Campo>
      <View style={{ marginBottom: 22 }}><Interruptor valor={activo} onCambio={setActivo} etiqueta="Teléfono activo" /></View>
      <Boton texto="Guardar" onPress={guardar} cargando={cargando} />
    </HojaModal>
  );
}

export function FormularioPerfil({ visible, perfil, personas, redes, usuarioFijo, onCerrar, onGuardado }: {
  visible: boolean; perfil?: PerfilSocial; personas: Pick<Persona, 'id' | 'nombreCompleto'>[]; redes: RedSocial[]; usuarioFijo?: number; onCerrar: () => void; onGuardado: (editado: boolean) => void;
}) {
  const [usuarioId, setUsuarioId] = useState<number | null>(perfil?.usuarioId ?? usuarioFijo ?? null);
  const [redId, setRedId] = useState<number | null>(perfil?.redSocialId ?? null);
  const [url, setUrl] = useState(perfil?.urlPerfil || 'https://');
  const { cargando, error, errores, setErrores, enviar } = useEnvio();

  const guardar = async () => {
    const e: Record<string, string> = {};
    if (!usuarioId) e.usuarioId = 'Seleccione la persona';
    if (!redId) e.redSocialId = 'Seleccione la red social';
    if (!/^https?:\/\/.+\..+/i.test(url.trim())) e.urlPerfil = 'Debe empezar por http:// o https://';
    setErrores(e);
    if (Object.keys(e).length || !usuarioId || !redId) return;
    const r = await enviar(() => (perfil
      ? gestionApi.editarPerfil(perfil.redSocialId, perfil.usuarioId, url.trim())
      : gestionApi.crearPerfil({ usuarioId, redSocialId: redId, urlPerfil: url.trim() })));
    if (r) onGuardado(Boolean(perfil));
  };

  return (
    <HojaModal visible={visible} titulo={perfil ? 'Editar perfil social' : 'Registrar perfil social'} onCerrar={onCerrar}>
      <Alerta>{error}</Alerta>
      <Campo etiqueta="Persona" error={errores.usuarioId} obligatorio>
        <Selector valor={usuarioId} onCambio={setUsuarioId} placeholder="Seleccione una persona" deshabilitado={Boolean(perfil || usuarioFijo)} error={errores.usuarioId}
          opciones={personas.map((p) => ({ valor: p.id, texto: p.nombreCompleto }))} />
      </Campo>
      <Campo etiqueta="Red social" error={errores.redSocialId} obligatorio ayuda="Una persona solo puede tener un perfil por red.">
        <Selector valor={redId} onCambio={setRedId} placeholder="Seleccione una red" deshabilitado={Boolean(perfil)} error={errores.redSocialId}
          opciones={redes.map((r) => ({ valor: r.id, texto: r.nombre }))} />
      </Campo>
      <Campo etiqueta="Dirección del perfil" error={errores.urlPerfil} obligatorio>
        <Entrada icono={Globe} value={url} onChangeText={setUrl} autoCapitalize="none" keyboardType="url" maxLength={255} error={errores.urlPerfil} />
      </Campo>
      <Boton texto="Guardar" onPress={guardar} cargando={cargando} />
    </HojaModal>
  );
}

export function FormularioRed({ visible, red, onCerrar, onGuardado }: { visible: boolean; red?: RedSocial; onCerrar: () => void; onGuardado: (editado: boolean) => void }) {
  const [nombre, setNombre] = useState(red?.nombre || '');
  const { cargando, error, errores, setErrores, enviar } = useEnvio();
  const guardar = async () => {
    if (!nombre.trim()) { setErrores({ nombre: 'El nombre es obligatorio' }); return; }
    const r = await enviar(() => (red ? gestionApi.editarRed(red.id, nombre) : gestionApi.crearRed(nombre)));
    if (r) onGuardado(Boolean(red));
  };
  return (
    <HojaModal visible={visible} titulo={red ? 'Editar red social' : 'Nueva red social'} onCerrar={onCerrar}>
      <Alerta>{error}</Alerta>
      <Campo etiqueta="Nombre de la red" error={errores.nombre} ayuda="Máximo 45 caracteres. No se admiten nombres repetidos." obligatorio>
        <Entrada icono={Hash} value={nombre} onChangeText={setNombre} maxLength={45} error={errores.nombre} />
      </Campo>
      <Boton texto="Guardar" onPress={guardar} cargando={cargando} />
    </HojaModal>
  );
}
