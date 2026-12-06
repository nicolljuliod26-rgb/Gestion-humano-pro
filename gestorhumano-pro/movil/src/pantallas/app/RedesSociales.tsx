import { useState } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { Hash, Lock, Pencil, Plus, Share2, Trash2 } from 'lucide-react-native';
import { ErrorApi, gestionApi } from '../../servicios/api';
import type { RedSocial } from '../../servicios/tipos';
import { useDatos } from '../../hooks/useDatos';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, BotonIcono, EsqueletoLista, IconoNeon, Pantalla, Vacio } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { Confirmar, FormularioRed } from '../../componentes/Formularios';
import { color, radio } from '../../tema';

export default function RedesSociales() {
  const avisar = useAvisos();
  const { datos, error, refrescando, recargar } = useDatos(gestionApi.redes);
  const [modal, setModal] = useState<{ item?: RedSocial } | null>(null);
  const [borrar, setBorrar] = useState<RedSocial | null>(null);

  return (
    <Pantalla>
      <Encabezado titulo="Redes sociales" migas={['Gestión', 'Redes']} accion={<BotonIcono icono={Plus} etiqueta="Nueva red" tono={color.cian} onPress={() => setModal({})} />} />
      <View style={{ paddingHorizontal: 18 }}><Alerta>{error}</Alerta></View>
      {!datos && !error ? <View style={{ padding: 18 }}><EsqueletoLista filas={4} /></View> : (
        <FlatList data={datos || []} keyExtractor={(r) => String(r.id)} contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => recargar(true)} tintColor={color.cian} />}
          ListHeaderComponent={<Text style={{ color: color.textoTenue, fontSize: 12.5, marginBottom: 4 }}>Una red con perfiles asociados no se puede eliminar.</Text>}
          ListEmptyComponent={<Vacio icono={Share2} titulo="El catálogo está vacío" texto="Agregue la primera red social." />}
          renderItem={({ item: r }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radio.lg, borderWidth: 1, borderColor: color.borde, backgroundColor: color.superficie }}>
              <IconoNeon icono={Hash} tono="#5B8CFF" tamano={40} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>{r.nombre}</Text>
                <Text style={{ color: color.textoSuave, fontSize: 12.5 }}>{r.totalPerfiles ? `${r.totalPerfiles} perfil(es) asociado(s)` : 'Sin perfiles'}</Text>
              </View>
              <BotonIcono icono={Pencil} etiqueta={`Editar ${r.nombre}`} borde={false} onPress={() => setModal({ item: r })} />
              <BotonIcono icono={r.totalPerfiles ? Lock : Trash2} etiqueta={`Eliminar ${r.nombre}`} borde={false} tono={color.rojoSuave} onPress={() => setBorrar(r)} />
            </View>
          )} />
      )}
      {modal && <FormularioRed visible key={modal.item?.id ?? 'nueva'} red={modal.item} onCerrar={() => setModal(null)} onGuardado={(e) => { setModal(null); avisar(e ? 'Red actualizada' : 'Red creada'); recargar(); }} />}
      {borrar && (
        <Confirmar visible titulo="Eliminar red social" onCerrar={() => setBorrar(null)}
          mensaje={borrar.totalPerfiles ? `${borrar.nombre} tiene perfiles asociados; el servidor rechazará la eliminación hasta que los quite.` : `¿Desea eliminar ${borrar.nombre} del catálogo?`}
          onConfirmar={async () => { try { await gestionApi.eliminarRed(borrar.id); avisar('Red eliminada'); recargar(); } catch (e) { avisar((e as ErrorApi).message, 'error', 'No se pudo eliminar'); throw e; } }} />
      )}
    </Pantalla>
  );
}
