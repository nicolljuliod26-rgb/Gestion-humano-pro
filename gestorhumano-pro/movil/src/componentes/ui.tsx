import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import {
  ActivityIndicator, Animated, FlatList, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle, type StyleProp,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertCircle, Check, CheckCircle2, ChevronDown, Eye, EyeOff, Inbox, Info, Lock, X, type LucideIcon } from 'lucide-react-native';
import { brillo, color, gradiente, radio, tipo } from '../tema';

/* ---------- Fondo con iluminación ambiental ---------- */
export function Fondo({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flex: 1, backgroundColor: color.negroEspacial }, style]}>
      <LinearGradient colors={['rgba(114,0,255,0.28)', 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.3, y: 0.45 }} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} />
      <LinearGradient colors={['rgba(0,102,255,0.22)', 'transparent']} start={{ x: 0, y: 0.05 }} end={{ x: 0.6, y: 0.5 }} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} />
      {children}
    </View>
  );
}

export function Pantalla({ children, bordes = ['top'] }: { children: ReactNode; bordes?: ('top' | 'bottom')[] }) {
  return <Fondo><SafeAreaView edges={bordes} style={{ flex: 1 }}>{children}</SafeAreaView></Fondo>;
}

/* ---------- Tarjeta vidrio ---------- */
export function Tarjeta({ children, style, titulo, icono: Icono, accion }: { children: ReactNode; style?: StyleProp<ViewStyle>; titulo?: string; icono?: LucideIcon; accion?: ReactNode }) {
  return (
    <View style={[estilos.tarjeta, style]}>
      <LinearGradient colors={['rgba(0,102,255,0.10)', 'rgba(114,0,255,0.05)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: radio.lg, pointerEvents: 'none' }]} />
      {titulo && (
        <View style={estilos.tarjetaCabecera}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            {Icono && <Icono size={17} color={color.cian} />}
            <Text style={estilos.tarjetaTitulo} numberOfLines={1}>{titulo}</Text>
          </View>
          {accion}
        </View>
      )}
      {children}
    </View>
  );
}

/* ---------- Botones ---------- */
type Variante = 'primario' | 'secundario' | 'peligro' | 'fantasma';
export function Boton({ texto, onPress, variante = 'primario', cargando, deshabilitado, icono: Icono, style, compacto }: {
  texto: string; onPress: () => void; variante?: Variante; cargando?: boolean; deshabilitado?: boolean; icono?: LucideIcon; style?: StyleProp<ViewStyle>; compacto?: boolean;
}) {
  const inactivo = cargando || deshabilitado;
  const colorTexto = variante === 'fantasma' ? color.texto2 : '#fff';
  const contenido = (
    <View style={[estilos.botonInterior, compacto && { height: 40, paddingHorizontal: 14 }]}>
      {cargando ? <ActivityIndicator color="#fff" size="small" /> : Icono ? <Icono size={18} color={colorTexto} /> : null}
      <Text style={[estilos.botonTexto, { color: colorTexto }, compacto && { fontSize: 14 }]}>{texto}</Text>
    </View>
  );
  return (
    <Pressable onPress={onPress} disabled={inactivo} accessibilityRole="button" accessibilityState={{ disabled: inactivo, busy: cargando }}
      style={({ pressed }) => [{ opacity: inactivo ? 0.55 : 1, transform: [{ scale: pressed ? 0.98 : 1 }], borderRadius: radio.md }, variante === 'primario' && brillo(color.azulElectrico, 0.55), style]}>
      {variante === 'primario' || variante === 'peligro' ? (
        <LinearGradient colors={variante === 'primario' ? gradiente.primario : gradiente.peligro} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.botonFondo}>{contenido}</LinearGradient>
      ) : (
        <View style={[estilos.botonFondo, variante === 'secundario' && estilos.botonSecundario]}>{contenido}</View>
      )}
    </Pressable>
  );
}

export function BotonIcono({ icono: Icono, onPress, etiqueta, tono = color.texto2, borde = true }: { icono: LucideIcon; onPress: () => void; etiqueta: string; tono?: string; borde?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={etiqueta} hitSlop={8}
      style={({ pressed }) => [estilos.botonIcono, borde && estilos.botonIconoBorde, pressed && { backgroundColor: 'rgba(122,140,255,0.15)' }]}>
      <Icono size={19} color={tono} />
    </Pressable>
  );
}

/* ---------- Formularios ---------- */
export function Campo({ etiqueta, error, ayuda, obligatorio, children }: { etiqueta?: string; error?: string; ayuda?: string; obligatorio?: boolean; children: ReactNode }) {
  return (
    <View style={{ marginBottom: 16 }}>
      {etiqueta && <Text style={estilos.etiqueta}>{etiqueta}{obligatorio && <Text style={{ color: color.cian }}> *</Text>}</Text>}
      {children}
      {error ? (
        <View style={estilos.error} accessibilityLiveRegion="polite"><AlertCircle size={13} color={color.rojoSuave} /><Text style={estilos.errorTexto}>{error}</Text></View>
      ) : ayuda ? <Text style={estilos.ayuda}>{ayuda}</Text> : null}
    </View>
  );
}

export function Entrada({ icono: Icono, error, style, ...props }: TextInputProps & { icono?: LucideIcon; error?: string }) {
  const [foco, setFoco] = useState(false);
  return (
    <View style={[estilos.entrada, foco && estilos.entradaFoco, error ? estilos.entradaError : null]}>
      {Icono && <Icono size={18} color={foco ? color.cian : color.textoTenue} />}
      <TextInput placeholderTextColor={color.textoTenue} selectionColor={color.cian} style={[estilos.entradaTexto, style]}
        onFocus={(e) => { setFoco(true); props.onFocus?.(e); }} onBlur={(e) => { setFoco(false); props.onBlur?.(e); }} {...props} />
    </View>
  );
}

export function EntradaPassword({ error, ...props }: TextInputProps & { error?: string }) {
  const [ver, setVer] = useState(false);
  const [foco, setFoco] = useState(false);
  return (
    <View style={[estilos.entrada, foco && estilos.entradaFoco, error ? estilos.entradaError : null]}>
      <Lock size={18} color={foco ? color.cian : color.textoTenue} />
      <TextInput secureTextEntry={!ver} autoCapitalize="none" autoCorrect={false} placeholderTextColor={color.textoTenue} selectionColor={color.cian}
        style={estilos.entradaTexto} onFocus={() => setFoco(true)} onBlur={() => setFoco(false)} {...props} />
      <Pressable onPress={() => setVer(!ver)} hitSlop={10} accessibilityRole="button" accessibilityLabel={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
        {ver ? <EyeOff size={19} color={color.textoSuave} /> : <Eye size={19} color={color.textoSuave} />}
      </Pressable>
    </View>
  );
}

export function EntradaCodigo({ valor, onCambio }: { valor: string; onCambio: (v: string) => void }) {
  return (
    <TextInput value={valor} onChangeText={(v) => onCambio(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6}
      textContentType="oneTimeCode" autoComplete="one-time-code" placeholder="000000" placeholderTextColor={color.textoTenue}
      style={estilos.codigo} selectionColor={color.cian} accessibilityLabel="Código de 6 dígitos" />
  );
}

export function Interruptor({ valor, onCambio, etiqueta }: { valor: boolean; onCambio: (v: boolean) => void; etiqueta: string }) {
  return (
    <Pressable onPress={() => onCambio(!valor)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }} accessibilityRole="switch" accessibilityState={{ checked: valor }}>
      <View style={[estilos.interruptor, valor && { backgroundColor: color.azulElectrico }]}><View style={[estilos.interruptorBola, valor && { transform: [{ translateX: 18 }] }]} /></View>
      <Text style={{ color: color.texto2, fontSize: 14 }}>{etiqueta}</Text>
    </Pressable>
  );
}

export function Casilla({ valor, onCambio, children, error }: { valor: boolean; onCambio: (v: boolean) => void; children: ReactNode; error?: boolean }) {
  return (
    <Pressable onPress={() => onCambio(!valor)} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }} accessibilityRole="checkbox" accessibilityState={{ checked: valor }}>
      <View style={[estilos.casilla, valor && { backgroundColor: color.azulElectrico, borderColor: color.azulElectrico }, error && { borderColor: color.rojo }]}>{valor && <Check size={13} color="#fff" strokeWidth={3} />}</View>
      <Text style={{ color: color.texto2, flex: 1, fontSize: 13.5, lineHeight: 19 }}>{children}</Text>
    </Pressable>
  );
}

/** Selector nativo en hoja inferior (personas, redes, tipos). */
export function Selector<T extends string | number>({ valor, opciones, onCambio, placeholder, deshabilitado, error }: {
  valor: T | null; opciones: { valor: T; texto: string }[]; onCambio: (v: T) => void; placeholder: string; deshabilitado?: boolean; error?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const elegido = opciones.find((o) => o.valor === valor);
  return (
    <>
      <Pressable onPress={() => !deshabilitado && setAbierto(true)} accessibilityRole="button" accessibilityLabel={placeholder}
        style={[estilos.entrada, error ? estilos.entradaError : null, deshabilitado && { opacity: 0.55 }]}>
        <Text style={[estilos.entradaTexto, { paddingVertical: 0, color: elegido ? color.texto : color.textoTenue }]} numberOfLines={1}>{elegido?.texto || placeholder}</Text>
        <ChevronDown size={18} color={color.textoSuave} />
      </Pressable>
      <Modal visible={abierto} transparent animationType="slide" onRequestClose={() => setAbierto(false)}>
        <Pressable style={estilos.capa} onPress={() => setAbierto(false)} />
        <View style={estilos.hoja}>
          <View style={estilos.hojaAsa} />
          <Text style={[tipo.subtitulo, { fontSize: 17, marginBottom: 10 }]}>{placeholder}</Text>
          <FlatList data={opciones} keyExtractor={(o) => String(o.valor)} style={{ maxHeight: 380 }}
            renderItem={({ item }) => (
              <Pressable onPress={() => { onCambio(item.valor); setAbierto(false); }} style={({ pressed }) => [estilos.opcion, pressed && { backgroundColor: 'rgba(122,140,255,0.1)' }]}>
                <Text style={{ color: item.valor === valor ? color.cian : color.texto, fontSize: 15, flex: 1 }}>{item.texto}</Text>
                {item.valor === valor && <Check size={18} color={color.cian} />}
              </Pressable>
            )} />
        </View>
      </Modal>
    </>
  );
}

/* ---------- Mensajes y estados ---------- */
export function Alerta({ tipo: t = 'error', children }: { tipo?: 'error' | 'exito' | 'info' | 'aviso'; children?: ReactNode }) {
  if (!children) return null;
  const tonos = { error: color.rojoSuave, exito: color.verde, info: color.cian, aviso: color.ambar };
  const Icono = t === 'exito' ? CheckCircle2 : t === 'info' ? Info : AlertCircle;
  return (
    <View style={[estilos.alerta, { borderColor: `${tonos[t]}55`, backgroundColor: `${tonos[t]}14` }]} accessibilityRole={t === 'error' ? 'alert' : 'text'}>
      <Icono size={18} color={tonos[t]} />
      <Text style={{ color: tonos[t], flex: 1, fontSize: 13.5, lineHeight: 19 }}>{children}</Text>
    </View>
  );
}

export function Insignia({ texto, tono = color.texto2, punto }: { texto: string; tono?: string; punto?: boolean }) {
  return (
    <View style={[estilos.insignia, { borderColor: `${tono}44`, backgroundColor: `${tono}18` }]}>
      {punto && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tono }} />}
      <Text style={{ color: tono, fontSize: 12, fontWeight: '600' }}>{texto}</Text>
    </View>
  );
}

export const iniciales = (n = '') => n.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
export function Avatar({ nombre, tamano = 42 }: { nombre?: string; tamano?: number }) {
  return (
    <LinearGradient colors={['rgba(0,102,255,0.7)', 'rgba(114,0,255,0.7)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: tamano, height: tamano, borderRadius: tamano * 0.32, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(168,85,247,0.45)' }}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: tamano * 0.34 }}>{iniciales(nombre)}</Text>
    </LinearGradient>
  );
}

export function IconoNeon({ icono: Icono, tono = color.cian, tamano = 44 }: { icono: LucideIcon; tono?: string; tamano?: number }) {
  return (
    <View style={[{ width: tamano, height: tamano, borderRadius: tamano * 0.3, alignItems: 'center', justifyContent: 'center', backgroundColor: `${tono}1F`, borderWidth: 1, borderColor: `${tono}55` }, brillo(tono, 0.45)]}>
      <Icono size={tamano * 0.46} color={tono} />
    </View>
  );
}

export function Vacio({ icono: Icono = Inbox, titulo, texto, accion }: { icono?: LucideIcon; titulo: string; texto?: string; accion?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 20 }}>
      <IconoNeon icono={Icono} tamano={64} />
      <Text style={[tipo.subtitulo, { fontSize: 16, marginTop: 16 }]}>{titulo}</Text>
      {texto && <Text style={[tipo.pequeno, { textAlign: 'center', marginTop: 6, marginBottom: 14 }]}>{texto}</Text>}
      {accion}
    </View>
  );
}

/** Esqueleto de carga con pulso suave. */
export function Esqueleto({ alto = 16, ancho = '100%', radio: r = 8, style }: { alto?: number; ancho?: number | `${number}%`; radio?: number; style?: StyleProp<ViewStyle> }) {
  const op = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.timing(op, { toValue: 1, duration: 700, useNativeDriver: true }), Animated.timing(op, { toValue: 0.4, duration: 700, useNativeDriver: true })]));
    a.start();
    return () => a.stop();
  }, [op]);
  return <Animated.View style={[{ height: alto, width: ancho, borderRadius: r, backgroundColor: 'rgba(122,140,255,0.13)', opacity: op }, style]} />;
}

export function EsqueletoLista({ filas = 6 }: { filas?: number }) {
  return (
    <View style={{ gap: 12 }} accessibilityLabel="Cargando">
      {Array.from({ length: filas }, (_, i) => (
        <View key={i} style={[estilos.tarjeta, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }]}>
          <Esqueleto alto={42} ancho={42} radio={13} />
          <View style={{ flex: 1, gap: 8 }}><Esqueleto ancho="60%" /><Esqueleto ancho="35%" alto={11} /></View>
        </View>
      ))}
    </View>
  );
}

/* ---------- Medidor de contraseña ---------- */
const REGLAS = [
  { prueba: (v: string) => v.length >= 8, texto: '8+ caracteres' },
  { prueba: (v: string) => /[A-Z]/.test(v), texto: 'Mayúscula' },
  { prueba: (v: string) => /[a-z]/.test(v), texto: 'Minúscula' },
  { prueba: (v: string) => /\d/.test(v), texto: 'Número' },
];
export const passwordValida = (v: string) => REGLAS.every((r) => r.prueba(v));
export function MedidorPassword({ valor }: { valor: string }) {
  const n = REGLAS.filter((r) => r.prueba(valor)).length;
  const niveles = [{ t: '', c: 'transparent' }, { t: 'Débil', c: color.rojo }, { t: 'Regular', c: color.ambar }, { t: 'Buena', c: color.cian }, { t: 'Segura', c: color.verde }];
  const nivel = valor ? Math.max(1, n) : 0;
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4].map((i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 4, backgroundColor: i <= nivel ? niveles[nivel].c : 'rgba(122,140,255,0.15)' }} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
        {REGLAS.map((r) => (
          <View key={r.texto} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={12} color={r.prueba(valor) ? color.verde : color.textoTenue} />
            <Text style={{ fontSize: 12, color: r.prueba(valor) ? color.verde : color.textoTenue }}>{r.texto}</Text>
          </View>
        ))}
        {nivel > 0 && <Text style={{ fontSize: 12, fontWeight: '700', color: niveles[nivel].c, marginLeft: 'auto' }}>{niveles[nivel].t}</Text>}
      </View>
    </View>
  );
}

/* ---------- Hoja modal para formularios ---------- */
export function HojaModal({ visible, titulo, onCerrar, children }: { visible: boolean; titulo: string; onCerrar: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable style={estilos.capa} onPress={onCerrar} />
      <View style={[estilos.hoja, { paddingBottom: 30 }]}>
        <View style={estilos.hojaAsa} />
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <Text style={[tipo.subtitulo, { flex: 1, fontSize: 18 }]}>{titulo}</Text>
          <BotonIcono icono={X} onPress={onCerrar} etiqueta="Cerrar" borde={false} />
        </View>
        {children}
      </View>
    </Modal>
  );
}

export type IconoComponente = ComponentType<{ size?: number; color?: string }>;

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: color.superficie, borderRadius: radio.lg, borderWidth: 1, borderColor: color.borde, overflow: 'hidden' },
  tarjetaCabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  tarjetaTitulo: { color: '#fff', fontSize: 15, fontWeight: '700' },
  botonFondo: { borderRadius: radio.md },
  botonSecundario: { backgroundColor: 'rgba(22,28,56,0.75)', borderWidth: 1, borderColor: color.bordeFuerte },
  botonInterior: { height: 52, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  botonTexto: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.1 },
  botonIcono: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  botonIconoBorde: { borderWidth: 1, borderColor: color.borde, backgroundColor: 'rgba(16,21,43,0.6)' },
  etiqueta: { ...tipo.etiqueta, marginBottom: 7 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  errorTexto: { color: color.rojoSuave, fontSize: 12.5, flex: 1 },
  ayuda: { color: color.textoTenue, fontSize: 12, marginTop: 6 },
  entrada: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 14, borderRadius: radio.md, borderWidth: 1, borderColor: color.borde, backgroundColor: color.superficieInput },
  entradaFoco: { borderColor: color.cian, ...brillo(color.cian, 0.35) },
  entradaError: { borderColor: 'rgba(255,77,109,0.8)' },
  entradaTexto: { flex: 1, color: color.texto, fontSize: 15.5, paddingVertical: 12, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  codigo: { ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}), height: 64, borderRadius: radio.md, borderWidth: 1, borderColor: color.bordeFuerte, backgroundColor: color.superficieInput, color: '#fff', fontSize: 30, fontWeight: '700', letterSpacing: 14, textAlign: 'center' },
  interruptor: { width: 42, height: 24, borderRadius: 12, backgroundColor: 'rgba(122,140,255,0.22)', padding: 3 },
  interruptorBola: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' },
  casilla: { width: 20, height: 20, borderRadius: 6, borderWidth: 1, borderColor: color.bordeFuerte, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  alerta: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radio.md, borderWidth: 1, marginBottom: 16, alignItems: 'flex-start' },
  insignia: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 24, borderRadius: 12, borderWidth: 1, alignSelf: 'flex-start' },
  capa: { flex: 1, backgroundColor: 'rgba(3,4,12,0.7)' },
  hoja: { backgroundColor: '#0E1328', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, borderTopWidth: 1, borderColor: color.bordeFuerte, maxHeight: '88%' },
  hojaAsa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: color.bordeFuerte, marginBottom: 14 },
  opcion: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10, borderRadius: 10 },
});
