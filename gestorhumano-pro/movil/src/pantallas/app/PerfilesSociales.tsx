import { useMemo, useState } from 'react';
import { FlatList, Linking, Pressable, RefreshControl, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Link2, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { ErrorApi, gestionApi } from '../../servicios/api';
import type { PerfilSocial } from '../../servicios/tipos';
import { useDatos } from '../../hooks/useDatos';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, Avatar, BotonIcono, EsqueletoLista, Insignia, Pantalla, Selector, Vacio } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { Confirmar, FormularioPerfil } from '../../componentes/Formularios';
import { color, radio } from '../../tema';
import type { RutasApp } from '../../navegacion/tipos';

export default function PerfilesSociales({ route }: NativeStackScreenProps<RutasApp, 'PerfilesSociales'>) {
  const avisar = useAvisos();
  const { datos, error, refrescando, recargar } = useDatos(async () => {
    const [perfiles, personas, redes] = await Promise.all([gestionApi.perfiles(), gestionApi.personas(), gestionApi.redes()]);
    return { perfiles, personas, redes };
  });
  const [persona, setPersona] = useState<number>(route.params?.usuarioId ?? 0);
  const [modal, setModal] = useState<{ item?: PerfilSocial } | null>(null);
  const [borrar, setBorrar] = useState<PerfilSocial | null>(null);
  const filtrados = useMemo(() => (datos?.perfiles || []).filter((p) => !persona || p.usuarioId === persona), [datos, persona]);

  return (
    <Pantalla>
      <Encabezado titulo="Perfiles sociales" migas={['Gestión', 'Perfiles']}
        accion={<BotonIcono icono={Plus} etiqueta="Registrar perfil" tono={color.cian} onPress={() => (datos?.personas.length && datos.redes.length ? setModal({}) : avisar('Necesita al menos una persona y una red.', 'info'))} />} />
      <View style={{ paddingHorizontal: 18, marginBottom: 12 }}>
        <Selector valor={persona} onCambio={setPersona} placeholder="Consultar por persona"
          opciones={[{ valor: 0, texto: 'Todas las personas' }, ...(datos?.personas || []).map((p) => ({ valor: p.id, texto: p.nombreCompleto }))]} />
      </View>
      <View style={{ paddingHorizontal: 18 }}><Alerta>{error}</Alerta></View>
      {!datos && !error ? <View style={{ padding: 18 }}><EsqueletoLista /></View> : (
        <FlatList data={filtrados} keyExtractor={(p) => `${p.redSocialId}-${p.usuarioId}`} contentContainerStyle={{ padding: 18, paddingTop: 4, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => recargar(true)} tintColor={color.cian} />}
          ListEmptyComponent={<Vacio icono={Link2} titulo={datos?.perfiles.length ? 'Sin perfiles para esta persona' : 'Aún no hay perfiles'} />}
          renderItem={({ item: p }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radio.lg, borderWidth: 1, borderColor: color.borde, backgroundColor: color.superficie }}>
              <Avatar nombre={p.persona} tamano={40} />
              <Pressable style={{ flex: 1, gap: 4 }} onPress={() => Linking.openURL(p.urlPerfil)} accessibilityRole="link" accessibilityLabel={`Abrir perfil de ${p.persona} en ${p.redSocial}`}>
                <Text style={{ color: '#fff', fontWeight: '700' }} numberOfLines={1}>{p.persona}</Text>
                <Insignia texto={p.redSocial || 'Red'} tono={color.purpura} />
                <Text style={{ color: color.cian, fontSize: 12.5 }} numberOfLines={1}>{p.urlPerfil.replace(/^https?:\/\//, '')}</Text>
              </Pressable>
              <BotonIcono icono={Pencil} etiqueta="Editar perfil" borde={false} onPress={() => setModal({ item: p })} />
              <BotonIcono icono={Trash2} etiqueta="Eliminar perfil" borde={false} tono={color.rojoSuave} onPress={() => setBorrar(p)} />
            </View>
          )} />
      )}
      {modal && datos && (
        <FormularioPerfil visible key={modal.item ? `${modal.item.redSocialId}-${modal.item.usuarioId}` : 'nuevo'} perfil={modal.item} personas={datos.personas} redes={datos.redes}
          usuarioFijo={!modal.item && persona ? persona : undefined} onCerrar={() => setModal(null)}
          onGuardado={(e) => { setModal(null); avisar(e ? 'Perfil actualizado' : 'Perfil registrado'); recargar(); }} />
      )}
      {borrar && (
        <Confirmar visible titulo="Eliminar perfil social" mensaje={`¿Desea eliminar el perfil de ${borrar.persona} en ${borrar.redSocial}?`} onCerrar={() => setBorrar(null)}
          onConfirmar={async () => { try { await gestionApi.eliminarPerfil(borrar.redSocialId, borrar.usuarioId); avisar('Perfil eliminado'); recargar(); } catch (e) { avisar((e as ErrorApi).message, 'error'); throw e; } }} />
      )}
    </Pantalla>
  );
}
