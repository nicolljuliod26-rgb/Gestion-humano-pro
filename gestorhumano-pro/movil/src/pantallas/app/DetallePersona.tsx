import { useState } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ExternalLink, Link2, Pencil, Phone, Plus, Trash2, UserX } from 'lucide-react-native';
import { ErrorApi, gestionApi } from '../../servicios/api';
import type { PerfilSocial, RedSocial, Telefono } from '../../servicios/tipos';
import { useDatos, fechaLarga } from '../../hooks/useDatos';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, Avatar, Boton, BotonIcono, EsqueletoLista, Insignia, Pantalla, Tarjeta, Vacio } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { Confirmar, FormularioPerfil, FormularioTelefono } from '../../componentes/Formularios';
import { color, radio } from '../../tema';
import type { RutasApp } from '../../navegacion/tipos';

type Modal = { tipo: 'telefono'; item?: Telefono } | { tipo: 'perfil'; item?: PerfilSocial } | null;
type Borrar = { tipo: 'persona' } | { tipo: 'telefono'; item: Telefono } | { tipo: 'perfil'; item: PerfilSocial } | null;

export default function DetallePersona({ route, navigation }: NativeStackScreenProps<RutasApp, 'DetallePersona'>) {
  const id = Number(route.params.id);
  const avisar = useAvisos();
  const { datos, error, refrescando, recargar } = useDatos(async () => {
    const [persona, redes] = await Promise.all([gestionApi.persona(id), gestionApi.redes().catch(() => [] as RedSocial[])]);
    return { persona, redes };
  });
  const [modal, setModal] = useState<Modal>(null);
  const [borrar, setBorrar] = useState<Borrar>(null);
  const p = datos?.persona;

  if (error && !p) {
    return (
      <Pantalla>
        <Encabezado titulo="Persona" migas={['Personas', 'Detalle']} />
        <View style={{ padding: 18 }}><Tarjeta><Vacio icono={UserX} titulo="No fue posible cargar la persona" texto={error} accion={<Boton texto="Volver" variante="secundario" compacto onPress={() => navigation.goBack()} />} /></Tarjeta></View>
      </Pantalla>
    );
  }

  const fila = (contenido: React.ReactNode, key: string | number) => (
    <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radio.md, borderWidth: 1, borderColor: color.borde, backgroundColor: 'rgba(8,11,24,0.5)' }}>{contenido}</View>
  );

  return (
    <Pantalla>
      <Encabezado titulo={p?.nombreCompleto || 'Detalle'} migas={['Personas', 'Detalle']}
        accion={p ? <BotonIcono icono={Pencil} etiqueta="Editar persona" tono={color.cian} onPress={() => navigation.navigate('FormularioPersona', { id })} /> : undefined} />
      {!p ? <View style={{ padding: 18 }}><EsqueletoLista filas={3} /></View> : (
        <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 14, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => recargar(true)} tintColor={color.cian} />}>
          <Alerta>{error}</Alerta>
          <Tarjeta style={{ padding: 18, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Avatar nombre={p.nombreCompleto} tamano={64} />
            <View style={{ flex: 1, gap: 8 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Insignia texto="Activa" tono={color.verde} punto />
                <Insignia texto={`${p.edad} años`} tono={color.cian} />
                <Insignia texto={`ID ${p.id}`} tono={color.purpura} />
              </View>
              <Text style={{ color: color.texto2 }}>{p.ciudad}</Text>
            </View>
          </Tarjeta>

          <Tarjeta titulo="Datos básicos">
            <View style={{ padding: 16, gap: 12 }}>
              {[['Nombres', p.nombres], ['Apellidos', p.apellidos], ['Fecha de nacimiento', fechaLarga(p.fechaNacimiento)], ['Edad (calculada por el servidor)', `${p.edad} años`], ['Ciudad', p.ciudad]].map(([k, v]) => (
                <View key={k}><Text style={{ color: color.textoTenue, fontSize: 11.5, letterSpacing: 1, textTransform: 'uppercase' }}>{k}</Text><Text style={{ color: '#fff', fontSize: 15.5, fontWeight: '600', marginTop: 3 }}>{v}</Text></View>
              ))}
            </View>
          </Tarjeta>

          <Tarjeta titulo={`Teléfonos (${p.telefonos.length})`} icono={Phone} accion={<BotonIcono icono={Plus} etiqueta="Agregar teléfono" tono={color.cian} onPress={() => setModal({ tipo: 'telefono' })} />}>
            <View style={{ padding: 14, gap: 8 }}>
              {p.telefonos.length ? p.telefonos.map((t) => fila(
                <>
                  <View style={{ flex: 1 }}><Text style={{ color: '#fff', fontWeight: '700' }}>{t.numero}</Text><Text style={{ color: color.textoSuave, fontSize: 12.5 }}>{t.tipo}</Text></View>
                  <Insignia texto={t.activo ? 'Activo' : 'Inactivo'} tono={t.activo ? color.verde : color.textoSuave} punto />
                  <BotonIcono icono={Pencil} etiqueta={`Editar ${t.numero}`} borde={false} onPress={() => setModal({ tipo: 'telefono', item: t })} />
                  <BotonIcono icono={Trash2} etiqueta={`Eliminar ${t.numero}`} borde={false} tono={color.rojoSuave} onPress={() => setBorrar({ tipo: 'telefono', item: t })} />
                </>, t.id)) : <Text style={{ color: color.textoSuave, textAlign: 'center', padding: 10 }}>Sin registros</Text>}
            </View>
          </Tarjeta>

          <Tarjeta titulo={`Perfiles sociales (${p.perfiles.length})`} icono={Link2} accion={<BotonIcono icono={Plus} etiqueta="Agregar perfil" tono={color.cian} onPress={() => setModal({ tipo: 'perfil' })} />}>
            <View style={{ padding: 14, gap: 8 }}>
              {p.perfiles.length ? p.perfiles.map((pf) => fila(
                <>
                  <Pressable style={{ flex: 1 }} onPress={() => Linking.openURL(pf.urlPerfil)} accessibilityRole="link">
                    <Text style={{ color: '#fff', fontWeight: '700' }}>{pf.redSocial}</Text>
                    <Text style={{ color: color.cian, fontSize: 12.5 }} numberOfLines={1}>{pf.urlPerfil.replace(/^https?:\/\//, '')} <ExternalLink size={11} color={color.cian} /></Text>
                  </Pressable>
                  <BotonIcono icono={Pencil} etiqueta={`Editar perfil de ${pf.redSocial}`} borde={false} onPress={() => setModal({ tipo: 'perfil', item: pf })} />
                  <BotonIcono icono={Trash2} etiqueta={`Eliminar perfil de ${pf.redSocial}`} borde={false} tono={color.rojoSuave} onPress={() => setBorrar({ tipo: 'perfil', item: pf })} />
                </>, pf.redSocialId)) : <Text style={{ color: color.textoSuave, textAlign: 'center', padding: 10 }}>Sin registros</Text>}
            </View>
          </Tarjeta>

          <Boton texto="Eliminar persona" icono={Trash2} variante="peligro" onPress={() => setBorrar({ tipo: 'persona' })} />
        </ScrollView>
      )}

      {p && modal?.tipo === 'telefono' && (
        <FormularioTelefono visible key={modal.item?.id ?? 'nuevo'} telefono={modal.item} personas={[p]} usuarioFijo={p.id} onCerrar={() => setModal(null)}
          onGuardado={(e) => { setModal(null); avisar(e ? 'Teléfono actualizado' : 'Teléfono registrado'); recargar(); }} />
      )}
      {p && modal?.tipo === 'perfil' && (
        <FormularioPerfil visible key={modal.item?.redSocialId ?? 'nuevo'} perfil={modal.item} personas={[p]} redes={datos?.redes || []} usuarioFijo={p.id} onCerrar={() => setModal(null)}
          onGuardado={(e) => { setModal(null); avisar(e ? 'Perfil actualizado' : 'Perfil registrado'); recargar(); }} />
      )}
      {p && borrar && (
        <Confirmar visible onCerrar={() => setBorrar(null)}
          titulo={borrar.tipo === 'persona' ? 'Eliminar persona' : borrar.tipo === 'telefono' ? 'Eliminar teléfono' : 'Eliminar perfil'}
          mensaje={borrar.tipo === 'persona' ? `¿Desea eliminar a ${p.nombreCompleto}? Dejará de aparecer en listados y reportes (borrado lógico).`
            : borrar.tipo === 'telefono' ? `¿Desea eliminar el número ${borrar.item.numero}?` : `¿Desea eliminar el perfil de ${borrar.item.redSocial}?`}
          onConfirmar={async () => {
            try {
              if (borrar.tipo === 'persona') { await gestionApi.eliminarPersona(p.id); avisar(`${p.nombreCompleto} se eliminó.`, 'exito', 'Persona eliminada'); navigation.goBack(); }
              else if (borrar.tipo === 'telefono') { await gestionApi.eliminarTelefono(borrar.item.id); avisar('Teléfono eliminado'); recargar(); }
              else { await gestionApi.eliminarPerfil(borrar.item.redSocialId, p.id); avisar('Perfil eliminado'); recargar(); }
            } catch (e) { avisar((e as ErrorApi).message, 'error'); throw e; }
          }} />
      )}
    </Pantalla>
  );
}
