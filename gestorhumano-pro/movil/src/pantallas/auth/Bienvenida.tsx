import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { FileText, KeyRound, ShieldCheck, Users } from 'lucide-react-native';
import { Boton, IconoNeon, Pantalla } from '../../componentes/ui';
import { Isotipo, Logo } from '../../componentes/Marca';
import { color, tipo } from '../../tema';
import type { RutasAuth } from '../../navegacion/tipos';

export default function Bienvenida({ navigation }: NativeStackScreenProps<RutasAuth, 'Bienvenida'>) {
  return (
    <Pantalla bordes={['top', 'bottom']}>
      <View style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}>
        <Logo tamano={34} />
        <View style={{ alignItems: 'center' }}>
          <View style={estilos.orbe}>
            <View style={[estilos.anillo, { width: 250, height: 250 }]} />
            <View style={[estilos.anillo, { width: 186, height: 186, borderStyle: 'dashed', borderColor: 'rgba(168,85,247,0.35)' }]} />
            <LinearGradient colors={['rgba(0,207,255,0.55)', 'rgba(0,102,255,0.45)', 'rgba(114,0,255,0.55)']} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1 }} style={estilos.nucleo}>
              <Isotipo tamano={62} />
            </LinearGradient>
            <View style={[estilos.nodo, { top: 4 }]}><IconoNeon icono={KeyRound} tamano={40} /></View>
            <View style={[estilos.nodo, { bottom: 26, left: 6 }]}><IconoNeon icono={Users} tono={color.purpura} tamano={40} /></View>
            <View style={[estilos.nodo, { bottom: 26, right: 6 }]}><IconoNeon icono={FileText} tono={color.verde} tamano={40} /></View>
          </View>
          <Text style={[tipo.titulo, { fontSize: 32, textAlign: 'center', marginTop: 12 }]}>Gestione su personal{'\n'}<Text style={{ color: color.cian }}>desde cualquier lugar</Text></Text>
          <Text style={[tipo.cuerpo, { textAlign: 'center', marginTop: 12, maxWidth: 320 }]}>Personas, teléfonos, redes y reportes PDF en la misma plataforma que usa su equipo en la web.</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
            <ShieldCheck size={14} color={color.verde} />
            <Text style={{ color: color.textoSuave, fontSize: 12.5 }}>Correo verificado · Google · Facebook</Text>
          </View>
        </View>
        <View style={{ gap: 12 }}>
          <Boton texto="Comenzar" onPress={() => navigation.navigate('Registro')} />
          <Boton texto="Ya tengo una cuenta" variante="secundario" onPress={() => navigation.navigate('Login')} />
        </View>
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  orbe: { width: 280, height: 280, alignItems: 'center', justifyContent: 'center' },
  anillo: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(0,207,255,0.25)' },
  nucleo: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', shadowColor: color.azulElectrico, shadowOpacity: 0.9, shadowRadius: 40, elevation: 20 },
  nodo: { position: 'absolute' },
});
