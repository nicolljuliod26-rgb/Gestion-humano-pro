import { useId } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { color } from '../tema';

/** Isotipo GestorHumano PRO (mismo trazo que la web). */
export function Isotipo({ tamano = 40 }: { tamano?: number }) {
  // id único por instancia: en web varios SVG con el mismo id se pisan entre sí
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 48 48" fill="none">
      <Defs>
        <SvgGradient id={id} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#00CFFF" />
          <Stop offset="0.5" stopColor="#0066FF" />
          <Stop offset="1" stopColor="#A855F7" />
        </SvgGradient>
      </Defs>
      <Path d="M34.5 13.5A14 14 0 1 0 38 28H25" stroke={`url(#${id})`} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="25" cy="28" r="3.6" fill="#00CFFF" />
      <Circle cx="36.5" cy="9.5" r="3.2" fill="#A855F7" />
    </Svg>
  );
}

export function Logo({ tamano = 40, lema = true }: { tamano?: number; lema?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessibilityRole="header" accessibilityLabel="GestorHumano PRO">
      <Isotipo tamano={tamano} />
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: tamano * 0.44, letterSpacing: -0.4 }}>GestorHumano</Text>
          <LinearGradient colors={['#0066FF', '#7200FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 10, letterSpacing: 0.6 }}>PRO</Text>
          </LinearGradient>
        </View>
        {lema && <Text style={{ color: color.textoTenue, fontSize: 11, marginTop: 2 }}>Personas · Contacto · Reportes</Text>}
      </View>
    </View>
  );
}
