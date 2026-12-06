import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Almacenamiento seguro del token:
 * - Android: Keystore · iOS: Keychain (expo-secure-store).
 * - Web (solo para previsualizar en desarrollo): sessionStorage, porque SecureStore no existe en web.
 * Nunca se guardan contraseñas: solo el JWT.
 */
const CLAVE = 'ghp_token';

export const almacenamiento = {
  async obtenerToken(): Promise<string | null> {
    if (Platform.OS === 'web') return globalThis.sessionStorage?.getItem(CLAVE) ?? null;
    return SecureStore.getItemAsync(CLAVE);
  },
  async guardarToken(token: string): Promise<void> {
    if (Platform.OS === 'web') { globalThis.sessionStorage?.setItem(CLAVE, token); return; }
    await SecureStore.setItemAsync(CLAVE, token, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  },
  async borrarToken(): Promise<void> {
    if (Platform.OS === 'web') { globalThis.sessionStorage?.removeItem(CLAVE); return; }
    await SecureStore.deleteItemAsync(CLAVE);
  },
};
