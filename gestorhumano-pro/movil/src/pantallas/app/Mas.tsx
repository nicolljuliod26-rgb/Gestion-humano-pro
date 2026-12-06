import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { ChevronRight, Hash, Link2, LogOut, Settings, UserCircle2, type LucideIcon } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { Avatar, IconoNeon, Pantalla, Tarjeta } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { Confirmar } from '../../componentes/Formularios';
import { color } from '../../tema';
import type { RutasApp } from '../../navegacion/tipos';

export default function Mas() {
  const nav = useNavigation<NavigationProp<RutasApp>>();
  const { cuenta, cerrarSesion } = useAuth();
  const [confirmar, setConfirmar] = useState(false);

  const opcion = (texto: string, detalle: string, icono: LucideIcon, tono: string, ir: () => void) => (
    <Pressable key={texto} onPress={ir} accessibilityRole="button" style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }, pressed && { backgroundColor: 'rgba(122,140,255,0.08)' }]}>
      <IconoNeon icono={icono} tono={tono} tamano={38} />
      <View style={{ flex: 1 }}><Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>{texto}</Text><Text style={{ color: color.textoTenue, fontSize: 12.5 }}>{detalle}</Text></View>
      <ChevronRight size={18} color={color.textoTenue} />
    </Pressable>
  );

  return (
    <Pantalla>
      <Encabezado titulo="Más" volver={false} inicio={false} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 14 }}>
        <Pressable onPress={() => nav.navigate('Perfil')}>
          <Tarjeta style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Avatar nombre={cuenta?.nombre} tamano={52} />
            <View style={{ flex: 1 }}><Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{cuenta?.nombre}</Text><Text style={{ color: color.textoSuave }} numberOfLines={1}>{cuenta?.correo}</Text></View>
            <ChevronRight size={18} color={color.textoTenue} />
          </Tarjeta>
        </Pressable>
        <Tarjeta>
          {opcion('Redes sociales', 'Catálogo de redes', Hash, '#5B8CFF', () => nav.navigate('RedesSociales'))}
          {opcion('Perfiles sociales', 'Perfiles por persona y red', Link2, color.purpura, () => nav.navigate('PerfilesSociales'))}
        </Tarjeta>
        <Tarjeta>
          {opcion('Mi perfil', 'Cuenta y sesión', UserCircle2, color.cian, () => nav.navigate('Perfil'))}
          {opcion('Configuración', 'Estado de los servicios', Settings, color.verde, () => nav.navigate('Configuracion'))}
          {opcion('Cerrar sesión', 'Elimina el token de este dispositivo', LogOut, color.rojo, () => setConfirmar(true))}
        </Tarjeta>
      </ScrollView>
      {confirmar && <Confirmar visible titulo="Cerrar sesión" textoConfirmar="Cerrar sesión" mensaje="Se eliminará la sesión guardada en este dispositivo." onCerrar={() => setConfirmar(false)} onConfirmar={() => cerrarSesion('manual')} />}
    </Pantalla>
  );
}
