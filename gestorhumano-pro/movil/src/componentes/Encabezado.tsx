import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { ArrowLeft, Home } from 'lucide-react-native';
import { BotonIcono } from './ui';
import { color, tipo } from '../tema';
import type { RutasApp } from '../navegacion/tipos';

/**
 * Encabezado de cada pantalla: volver (historial de la navegación), ir al inicio,
 * ruta de migas y acciones. No depende del botón físico/gesto del sistema.
 */
export function Encabezado({ titulo, migas, accion, volver = true, inicio = true }: { titulo: string; migas?: string[]; accion?: ReactNode; volver?: boolean; inicio?: boolean }) {
  const nav = useNavigation<NavigationProp<RutasApp>>();
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        {volver && nav.canGoBack() && <BotonIcono icono={ArrowLeft} etiqueta="Volver" onPress={() => nav.goBack()} />}
        {inicio && <BotonIcono icono={Home} etiqueta="Ir al inicio" onPress={() => nav.navigate('Pestanas', { screen: 'Inicio' })} />}
        {migas && <Text style={{ color: color.textoTenue, fontSize: 12.5, flex: 1 }} numberOfLines={1}>{['Inicio', ...migas].join('  ›  ')}</Text>}
        <View style={{ marginLeft: 'auto' }}>{accion}</View>
      </View>
      <Text style={tipo.titulo} accessibilityRole="header">{titulo}</Text>
    </View>
  );
}
