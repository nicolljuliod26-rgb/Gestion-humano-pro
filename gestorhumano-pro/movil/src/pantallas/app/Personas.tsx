import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { ChevronRight, Plus, Search, Users } from 'lucide-react-native';
import { gestionApi } from '../../servicios/api';
import { useDatos } from '../../hooks/useDatos';
import { Alerta, Avatar, Boton, BotonIcono, Entrada, EsqueletoLista, Insignia, Pantalla, Selector, Vacio } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { color, radio } from '../../tema';
import type { RutasApp } from '../../navegacion/tipos';

export default function Personas() {
  const nav = useNavigation<NavigationProp<RutasApp>>();
  const { datos, error, refrescando, recargar } = useDatos(gestionApi.personas);
  const [q, setQ] = useState('');
  const [ciudad, setCiudad] = useState<string>('');

  const ciudades = useMemo(() => [...new Set((datos || []).map((p) => p.ciudad))].sort((a, b) => a.localeCompare(b, 'es')), [datos]);
  const filtradas = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (datos || []).filter((p) => (!ciudad || p.ciudad === ciudad) && (!t || `${p.nombreCompleto} ${p.ciudad}`.toLowerCase().includes(t)))
      .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'));
  }, [datos, q, ciudad]);

  return (
    <Pantalla>
      <Encabezado titulo="Personas" migas={['Gestión', 'Personas']} volver={false} inicio={false}
        accion={<BotonIcono icono={Plus} etiqueta="Agregar persona" tono={color.cian} onPress={() => nav.navigate('FormularioPersona')} />} />
      <View style={{ paddingHorizontal: 18, gap: 10, marginBottom: 12 }}>
        <Entrada icono={Search} value={q} onChangeText={setQ} placeholder="Buscar por nombre o ciudad" returnKeyType="search" accessibilityLabel="Buscar personas" />
        <Selector valor={ciudad} onCambio={setCiudad} placeholder="Todas las ciudades" opciones={[{ valor: '', texto: 'Todas las ciudades' }, ...ciudades.map((c) => ({ valor: c, texto: c }))]} />
      </View>
      <View style={{ paddingHorizontal: 18 }}><Alerta>{error}</Alerta></View>
      {!datos && !error ? <View style={{ padding: 18 }}><EsqueletoLista /></View> : (
        <FlatList
          data={filtradas}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={{ padding: 18, paddingTop: 4, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => recargar(true)} tintColor={color.cian} />}
          ListHeaderComponent={datos?.length ? <Text style={{ color: color.textoTenue, fontSize: 12.5, marginBottom: 2 }}>{filtradas.length} de {datos.length} personas activas</Text> : undefined}
          ListEmptyComponent={<Vacio icono={Users} titulo={datos?.length ? 'Sin resultados' : 'Aún no hay personas'} texto={datos?.length ? 'Ningún registro coincide con la búsqueda.' : 'Registre la primera persona.'}
            accion={!datos?.length ? <Boton texto="Agregar persona" icono={Plus} compacto onPress={() => nav.navigate('FormularioPersona')} /> : undefined} />}
          renderItem={({ item: p }) => (
            <Pressable onPress={() => nav.navigate('DetallePersona', { id: p.id })} accessibilityRole="button" accessibilityLabel={`${p.nombreCompleto}, ${p.edad} años, ${p.ciudad}`}
              style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radio.lg, borderWidth: 1, borderColor: pressed ? color.bordeBrillo : color.borde, backgroundColor: color.superficie }]}>
              <Avatar nombre={p.nombreCompleto} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }} numberOfLines={1}>{p.nombreCompleto}</Text>
                <Text style={{ color: color.textoSuave, fontSize: 13, marginTop: 2 }}>{p.edad} años · {p.ciudad}</Text>
              </View>
              <Insignia texto="Activa" tono={color.verde} punto />
              <ChevronRight size={18} color={color.textoTenue} />
            </Pressable>
          )}
        />
      )}
    </Pantalla>
  );
}
