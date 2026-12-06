import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { DarkTheme, NavigationContainer, type LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Linking from 'expo-linking';
import { FileText, LayoutDashboard, Menu, Phone, Users } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { Fondo } from '../componentes/ui';
import { Isotipo } from '../componentes/Marca';
import { color } from '../tema';
import type { RutasApp, RutasAuth, RutasPestanas } from './tipos';

import Bienvenida from '../pantallas/auth/Bienvenida';
import Login from '../pantallas/auth/Login';
import Registro from '../pantallas/auth/Registro';
import Verificar from '../pantallas/auth/Verificar';
import Recuperar from '../pantallas/auth/Recuperar';
import Inicio from '../pantallas/app/Inicio';
import Personas from '../pantallas/app/Personas';
import DetallePersona from '../pantallas/app/DetallePersona';
import FormularioPersona from '../pantallas/app/FormularioPersona';
import Telefonos from '../pantallas/app/Telefonos';
import RedesSociales from '../pantallas/app/RedesSociales';
import PerfilesSociales from '../pantallas/app/PerfilesSociales';
import Reportes from '../pantallas/app/Reportes';
import Mas from '../pantallas/app/Mas';
import Perfil from '../pantallas/app/Perfil';
import Configuracion from '../pantallas/app/Configuracion';

const PilaAuth = createNativeStackNavigator<RutasAuth>();
const PilaApp = createNativeStackNavigator<RutasApp>();
const Pestanas = createBottomTabNavigator<RutasPestanas>();

const tema = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: color.negroEspacial, card: color.negroProfundo, primary: color.cian, text: color.texto, border: color.borde },
};
const opcionesPila = { headerShown: false, contentStyle: { backgroundColor: color.negroEspacial }, animation: 'slide_from_right' as const };

function NavegacionPestanas() {
  const iconos = { Inicio: LayoutDashboard, Personas: Users, Telefonos: Phone, Reportes: FileText, Mas: Menu };
  return (
    <Pestanas.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: color.cian,
        tabBarInactiveTintColor: color.textoSuave,
        tabBarLabelStyle: { fontSize: 11.5, fontWeight: '600' },
        tabBarStyle: { backgroundColor: 'rgba(8,11,24,0.97)', borderTopColor: color.borde, height: Platform.OS === 'ios' ? 88 : 66, paddingTop: 6, paddingBottom: Platform.OS === 'ios' ? 28 : 10 },
        tabBarIcon: ({ color: c, focused }) => {
          const Icono = iconos[route.name];
          return <View style={focused ? estilos.iconoActivo : undefined}><Icono size={22} color={c} /></View>;
        },
      })}>
      <Pestanas.Screen name="Inicio" component={Inicio} />
      <Pestanas.Screen name="Personas" component={Personas} />
      <Pestanas.Screen name="Telefonos" component={Telefonos} options={{ title: 'Teléfonos' }} />
      <Pestanas.Screen name="Reportes" component={Reportes} />
      <Pestanas.Screen name="Mas" component={Mas} options={{ title: 'Más' }} />
    </Pestanas.Navigator>
  );
}

/** Enlaces profundos: gestorhumano://personas/5 abre el detalle (con sesión iniciada). */
const enlaces: LinkingOptions<any> = {
  prefixes: [Linking.createURL('/'), 'gestorhumano://'],
  config: {
    screens: {
      Pestanas: { screens: { Inicio: 'inicio', Personas: 'personas', Telefonos: 'telefonos', Reportes: 'reportes', Mas: 'mas' } },
      DetallePersona: 'personas/:id',
      RedesSociales: 'redes-sociales',
      PerfilesSociales: 'perfiles-sociales',
      Perfil: 'perfil',
      Login: 'login',
      Registro: 'registro',
      Recuperar: 'recuperar',
    },
  },
};

export default function Navegacion() {
  const { cuenta, cargando } = useAuth();

  if (cargando) {
    return (
      <Fondo style={{ alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <Isotipo tamano={72} />
        <ActivityIndicator color={color.cian} />
      </Fondo>
    );
  }

  return (
    <NavigationContainer theme={tema} linking={enlaces}>
      {cuenta ? (
        <PilaApp.Navigator screenOptions={opcionesPila}>
          <PilaApp.Screen name="Pestanas" component={NavegacionPestanas} />
          <PilaApp.Screen name="DetallePersona" component={DetallePersona} />
          <PilaApp.Screen name="FormularioPersona" component={FormularioPersona} options={{ animation: 'slide_from_bottom' }} />
          <PilaApp.Screen name="RedesSociales" component={RedesSociales} />
          <PilaApp.Screen name="PerfilesSociales" component={PerfilesSociales} />
          <PilaApp.Screen name="Perfil" component={Perfil} />
          <PilaApp.Screen name="Configuracion" component={Configuracion} />
        </PilaApp.Navigator>
      ) : (
        <PilaAuth.Navigator screenOptions={opcionesPila}>
          <PilaAuth.Screen name="Bienvenida" component={Bienvenida} />
          <PilaAuth.Screen name="Login" component={Login} />
          <PilaAuth.Screen name="Registro" component={Registro} />
          <PilaAuth.Screen name="Verificar" component={Verificar} />
          <PilaAuth.Screen name="Recuperar" component={Recuperar} />
        </PilaAuth.Navigator>
      )}
    </NavigationContainer>
  );
}

const estilos = StyleSheet.create({
  iconoActivo: { shadowColor: color.cian, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
});
