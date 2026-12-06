import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { color, radio } from '../tema';

type Tipo = 'exito' | 'error' | 'info';
interface Aviso { id: number; texto: string; titulo?: string; tipo: Tipo }
const AvisosContext = createContext<(texto: string, tipo?: Tipo, titulo?: string) => void>(() => {});

const ICONO = { exito: CheckCircle2, error: AlertCircle, info: Info };
const TONO = { exito: color.verde, error: color.rojoSuave, info: color.cian };

/** Toasts no intrusivos en la parte superior, con animación de entrada. */
export function AvisosProvider({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const ocultar = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setAviso(null));
  }, [anim]);

  const avisar = useCallback((texto: string, tipo: Tipo = 'exito', titulo?: string) => {
    if (temporizador.current) clearTimeout(temporizador.current);
    setAviso({ id: Date.now(), texto, tipo, titulo });
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
    temporizador.current = setTimeout(ocultar, 3800);
  }, [anim, ocultar]);

  const Icono = aviso ? ICONO[aviso.tipo] : Info;
  return (
    <AvisosContext.Provider value={avisar}>
      {children}
      {aviso && (
        <Animated.View style={[estilos.contenedor, { pointerEvents: 'box-none', top: insets.top + 8, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }] }]}>
          <Pressable onPress={ocultar} style={[estilos.aviso, { borderColor: `${TONO[aviso.tipo]}55` }]} accessibilityRole="alert">
            <Icono size={20} color={TONO[aviso.tipo]} />
            <View style={{ flex: 1 }}>
              {aviso.titulo && <Text style={estilos.titulo}>{aviso.titulo}</Text>}
              <Text style={estilos.texto}>{aviso.texto}</Text>
            </View>
          </Pressable>
        </Animated.View>
      )}
    </AvisosContext.Provider>
  );
}

export const useAvisos = () => useContext(AvisosContext);

const estilos = StyleSheet.create({
  contenedor: { position: 'absolute', left: 16, right: 16, zIndex: 100 },
  aviso: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: radio.md, backgroundColor: 'rgba(14,19,40,0.97)', borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 20, elevation: 12 },
  titulo: { color: '#fff', fontWeight: '700', fontSize: 14, marginBottom: 2 },
  texto: { color: color.texto2, fontSize: 13.5, lineHeight: 19 },
});
