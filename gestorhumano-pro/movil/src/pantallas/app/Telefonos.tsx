import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react-native';
import { ErrorApi, gestionApi } from '../../servicios/api';
import type { Telefono } from '../../servicios/tipos';
import { useDatos } from '../../hooks/useDatos';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, BotonIcono, Entrada, EsqueletoLista, IconoNeon, Insignia, Pantalla, Selector, Vacio } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { Confirmar, FormularioTelefono, TIPOS_TELEFONO } from '../../componentes/Formularios';
import { color, radio } from '../../tema';

export default function Telefonos() {
  const avisar = useAvisos();
  const { datos, error, refrescando, recargar } = useDatos(async () => {
    const [telefonos, personas] = await Promise.all([gestionApi.telefonos(), gestionApi.personas()]);
    return { telefonos, personas };
  });
  const [q, setQ] = useState('');
  const [tipoTel, setTipoTel] = useState('');
  const [modal, setModal] = useState<{ item?: Telefono } | null>(null);
  const [borrar, setBorrar] = useState<Telefono | null>(null);

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (datos?.telefonos || []).filter((x) => (!tipoTel || x.tipo === tipoTel) && (!t || `${x.numero} ${x.persona}`.toLowerCase().includes(t)));
  }, [datos, q, tipoTel]);

  return (
    <Pantalla>
      <Encabezado titulo="Teléfonos" migas={['Gestión', 'Teléfonos']} volver={false} inicio={false}
        accion={<BotonIcono icono={Plus} etiqueta="Registrar teléfono" tono={color.cian} onPress={() => (datos?.personas.length ? setModal({}) : avisar('Primero registre una persona.', 'info'))} />} />
      <View style={{ paddingHorizontal: 18, gap: 10, marginBottom: 12 }}>
        <Entrada icono={Search} value={q} onChangeText={setQ} placeholder="Buscar por número o persona" accessibilityLabel="Buscar teléfonos" />
        <Selector valor={tipoTel} onCambio={setTipoTel} placeholder="Todos los tipos" opciones={[{ valor: '', texto: 'Todos los tipos' }, ...TIPOS_TELEFONO.map((t) => ({ valor: t, texto: t }))]} />
      </View>
      <View style={{ paddingHorizontal: 18 }}><Alerta>{error}</Alerta></View>
      {!datos && !error ? <View style={{ padding: 18 }}><EsqueletoLista /></View> : (
        <FlatList data={filtrados} keyExtractor={(t) => String(t.id)} contentContainerStyle={{ padding: 18, paddingTop: 4, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => recargar(true)} tintColor={color.cian} />}
          ListEmptyComponent={<Vacio icono={Phone} titulo={datos?.telefonos.length ? 'Sin resultados' : 'Aún no hay teléfonos'} />}
          renderItem={({ item: t }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radio.lg, borderWidth: 1, borderColor: color.borde, backgroundColor: color.superficie }}>
              <IconoNeon icono={Phone} tono={color.purpura} tamano={40} />
              <Pressable style={{ flex: 1 }} onPress={() => setModal({ item: t })}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>{t.numero}</Text>
                <Text style={{ color: color.textoSuave, fontSize: 12.5, marginTop: 2 }} numberOfLines={1}>{t.tipo} · {t.persona}</Text>
                <View style={{ marginTop: 6 }}><Insignia texto={t.activo ? 'Activo' : 'Inactivo'} tono={t.activo ? color.verde : color.textoSuave} punto /></View>
              </Pressable>
              <BotonIcono icono={Pencil} etiqueta={`Editar ${t.numero}`} borde={false} onPress={() => setModal({ item: t })} />
              <BotonIcono icono={Trash2} etiqueta={`Eliminar ${t.numero}`} borde={false} tono={color.rojoSuave} onPress={() => setBorrar(t)} />
            </View>
          )} />
      )}
      {modal && datos && (
        <FormularioTelefono visible key={modal.item?.id ?? 'nuevo'} telefono={modal.item} personas={datos.personas} onCerrar={() => setModal(null)}
          onGuardado={(e) => { setModal(null); avisar(e ? 'Teléfono actualizado' : 'Teléfono registrado'); recargar(); }} />
      )}
      {borrar && (
        <Confirmar visible titulo="Eliminar teléfono" mensaje={`¿Desea eliminar el número ${borrar.numero} de ${borrar.persona}?`} onCerrar={() => setBorrar(null)}
          onConfirmar={async () => { try { await gestionApi.eliminarTelefono(borrar.id); avisar('Teléfono eliminado'); recargar(); } catch (e) { avisar((e as ErrorApi).message, 'error'); throw e; } }} />
      )}
    </Pantalla>
  );
}
