import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import { ArrowLeft } from 'lucide-react-native';
import { Pantalla, BotonIcono } from '../../componentes/ui';
import { Logo } from '../../componentes/Marca';
import { useOAuth } from '../../auth/useOAuth';
import { color, radio, tipo } from '../../tema';
import { ActivityIndicator } from 'react-native';
import { Alerta } from '../../componentes/ui';

/** Contenedor de las pantallas de autenticación: volver, logo, desplazamiento y teclado. */
export function ContenedorAuth({ titulo, subtitulo, children, volver = true }: { titulo: string; subtitulo?: ReactNode; children: ReactNode; volver?: boolean }) {
  const nav = useNavigation();
  return (
    <Pantalla bordes={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 }}>
            {volver && nav.canGoBack() && <BotonIcono icono={ArrowLeft} etiqueta="Volver" onPress={() => nav.goBack()} />}
            <Logo tamano={34} lema={false} />
          </View>
          <Text style={tipo.titulo} accessibilityRole="header">{titulo}</Text>
          {subtitulo ? <Text style={[tipo.cuerpo, { marginTop: 8, marginBottom: 24 }]}>{subtitulo}</Text> : <View style={{ height: 24 }} />}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Pantalla>
  );
}

const Google = () => (
  <Svg width={19} height={19} viewBox="0 0 48 48">
    <Path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <Path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <Path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <Path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </Svg>
);
const Facebook = () => (
  <Svg width={19} height={19} viewBox="0 0 24 24">
    <Path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
    <Path fill="#fff" d="m16.7 15.5.5-3.5h-3.4V9.8c0-1 .5-1.9 2-1.9h1.5v-3s-1.4-.2-2.7-.2c-2.7 0-4.5 1.6-4.5 4.7V12h-3v3.5h3v8.4a12 12 0 0 0 3.7 0v-8.4h2.9z" />
  </Svg>
);

/** Botones de Google y Facebook (OAuth 2.0 con enlace profundo). */
export function BotonesProveedores({ verbo = 'Continuar' }: { verbo?: string }) {
  const { iniciar, proveedorActivo, error } = useOAuth();
  const boton = (p: 'google' | 'facebook', Icono: () => ReactNode, nombre: string) => (
    <Pressable onPress={() => iniciar(p)} disabled={Boolean(proveedorActivo)} accessibilityRole="button" accessibilityLabel={`${verbo} con ${nombre}`}
      style={({ pressed }) => [estilos.proveedor, pressed && { borderColor: 'rgba(255,255,255,0.4)' }, proveedorActivo && proveedorActivo !== p && { opacity: 0.5 }]}>
      {proveedorActivo === p ? <ActivityIndicator color="#fff" size="small" /> : <Icono />}
      <Text style={estilos.proveedorTexto}>{verbo} con {nombre}</Text>
    </Pressable>
  );
  return (
    <View>
      <View style={estilos.separador}><View style={estilos.linea} /><Text style={estilos.separadorTexto}>O CONTINÚE CON</Text><View style={estilos.linea} /></View>
      <Alerta>{error}</Alerta>
      <View style={{ gap: 12 }}>
        {boton('google', Google, 'Google')}
        {boton('facebook', Facebook, 'Facebook')}
      </View>
    </View>
  );
}

export function Enlace({ texto, onPress }: { texto: string; onPress: () => void }) {
  return <Text onPress={onPress} style={{ color: color.cian, fontWeight: '600' }} accessibilityRole="link" suppressHighlighting>{texto}</Text>;
}

export const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const estilos = StyleSheet.create({
  proveedor: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: radio.md, borderWidth: 1, borderColor: color.bordeFuerte, backgroundColor: 'rgba(8,11,24,0.7)' },
  proveedorTexto: { color: color.texto, fontSize: 15, fontWeight: '600' },
  separador: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 },
  linea: { flex: 1, height: 1, backgroundColor: color.borde },
  separadorTexto: { color: color.textoTenue, fontSize: 11.5, letterSpacing: 1.2 },
});
