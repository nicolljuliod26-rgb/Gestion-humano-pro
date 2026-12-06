import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { AvisosProvider } from './src/componentes/Avisos';
import { AuthProvider } from './src/auth/AuthContext';
import Navegacion from './src/navegacion/Navegacion';

// En web cierra la ventana emergente de OAuth cuando vuelve a la app.
WebBrowser.maybeCompleteAuthSession();

export default function App() {
  return (
    <SafeAreaProvider>
      <AvisosProvider>
        <AuthProvider>
          <StatusBar style="light" />
          <Navegacion />
        </AuthProvider>
      </AvisosProvider>
    </SafeAreaProvider>
  );
}
