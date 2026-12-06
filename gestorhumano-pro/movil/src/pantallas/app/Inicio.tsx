import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Activity, BarChart3, Cake, Link2, MapPin, Phone, PieChart, Share2, UserCheck, UserPlus, Users, Zap, type LucideIcon } from 'lucide-react-native';
import { gestionApi } from '../../servicios/api';
import { useAuth } from '../../auth/AuthContext';
import { useDatos, haceCuanto } from '../../hooks/useDatos';
import { Alerta, Avatar, Esqueleto, IconoNeon, Pantalla, Tarjeta, Vacio } from '../../componentes/ui';
import { Barras, Segmentada } from '../../componentes/Graficas';
import { Logo } from '../../componentes/Marca';
import { color, radio, tipo } from '../../tema';
import type { RutasApp } from '../../navegacion/tipos';

function Metrica({ icono, tono, valor, etiqueta, detalle }: { icono: LucideIcon; tono: string; valor: number; etiqueta: string; detalle: string }) {
  return (
    <Tarjeta style={estilos.metrica}>
      <IconoNeon icono={icono} tono={tono} tamano={38} />
      <Text style={estilos.metricaValor}>{valor}</Text>
      <Text style={estilos.metricaEtiqueta} numberOfLines={1}>{etiqueta}</Text>
      <Text style={estilos.metricaDetalle} numberOfLines={1}>{detalle}</Text>
    </Tarjeta>
  );
}

const MOV = { registrada: { v: 'fue registrada', c: color.cian }, actualizada: { v: 'fue actualizada', c: color.purpura }, eliminada: { v: 'fue eliminada', c: color.rojoSuave } };

export default function Inicio() {
  const nav = useNavigation<NavigationProp<RutasApp>>();
  const { cuenta } = useAuth();
  const { datos, error, refrescando, recargar } = useDatos(gestionApi.estadisticas);
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  const accesos: { texto: string; icono: LucideIcon; ir: () => void }[] = [
    { texto: 'Agregar persona', icono: UserPlus, ir: () => nav.navigate('FormularioPersona') },
    { texto: 'Teléfonos', icono: Phone, ir: () => nav.navigate('Pestanas', { screen: 'Telefonos' }) },
    { texto: 'Perfiles sociales', icono: Link2, ir: () => nav.navigate('PerfilesSociales') },
    { texto: 'Generar reporte', icono: BarChart3, ir: () => nav.navigate('Pestanas', { screen: 'Reportes' }) },
  ];

  return (
    <Pantalla>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 32, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => recargar(true)} tintColor={color.cian} colors={[color.cian]} />}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo tamano={32} lema={false} />
          <Pressable onPress={() => nav.navigate('Perfil')} accessibilityRole="button" accessibilityLabel="Mi perfil"><Avatar nombre={cuenta?.nombre} tamano={40} /></Pressable>
        </View>

        <LinearGradient colors={['rgba(114,0,255,0.45)', 'rgba(0,102,255,0.30)', 'rgba(8,11,24,0.6)']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={estilos.bienvenida}>
          <Text style={{ color: color.texto2, fontSize: 15 }}>{saludo},</Text>
          <Text style={[tipo.titulo, { fontSize: 30, marginTop: 2 }]}>{cuenta?.nombre?.split(' ')[0]} 👋</Text>
          <Text style={{ color: color.textoSuave, marginTop: 6 }}>Estado actual del personal registrado.</Text>
        </LinearGradient>

        <Alerta>{error}</Alerta>
        {!datos && !error && (
          <View style={estilos.rejilla}>{[0, 1, 2, 3].map((i) => <Tarjeta key={i} style={estilos.metrica}><Esqueleto alto={38} ancho={38} /><Esqueleto alto={26} ancho="50%" style={{ marginTop: 12 }} /></Tarjeta>)}</View>
        )}

        {datos && (
          <>
            <View style={estilos.rejilla}>
              <Metrica icono={Users} tono={color.cian} valor={datos.personas.total} etiqueta="Registradas" detalle={`${datos.personas.eliminadas} eliminadas`} />
              <Metrica icono={UserCheck} tono={color.verde} valor={datos.personas.activas} etiqueta="Activas" detalle={datos.personas.edadPromedio !== null ? `Edad prom. ${datos.personas.edadPromedio}` : 'Sin activas'} />
              <Metrica icono={Phone} tono={color.purpura} valor={datos.telefonos.total} etiqueta="Teléfonos" detalle={`${datos.telefonos.activos} activos`} />
              <Metrica icono={Share2} tono="#5B8CFF" valor={datos.perfiles.total} etiqueta="Perfiles" detalle={`${datos.redes.total} redes`} />
            </View>

            <Tarjeta titulo="Accesos rápidos" icono={Zap}>
              <View style={[estilos.rejilla, { padding: 14 }]}>
                {accesos.map(({ texto, icono: I, ir }) => (
                  <Pressable key={texto} onPress={ir} style={({ pressed }) => [estilos.acceso, pressed && { borderColor: color.bordeBrillo, backgroundColor: 'rgba(0,102,255,0.15)' }]} accessibilityRole="button">
                    <I size={24} color={color.cian} /><Text style={{ color: '#fff', fontWeight: '600', fontSize: 13, textAlign: 'center' }}>{texto}</Text>
                  </Pressable>
                ))}
              </View>
            </Tarjeta>

            <Tarjeta titulo="Distribución por ciudad" icono={MapPin}>
              <View style={{ padding: 16 }}>
                {datos.personas.porCiudad.length ? <Barras datos={datos.personas.porCiudad.slice(0, 6).map((c) => ({ etiqueta: c.ciudad, valor: c.total }))} /> : <Vacio icono={MapPin} titulo="Sin datos" />}
              </View>
            </Tarjeta>

            <Tarjeta titulo="Teléfonos por tipo" icono={PieChart}>
              <View style={{ padding: 16 }}>
                {datos.telefonos.total ? <Segmentada datos={datos.telefonos.porTipo.map((t) => ({ etiqueta: t.tipo, valor: t.total, detalle: `${t.activos} activos` }))} /> : <Vacio icono={Phone} titulo="Sin teléfonos" />}
              </View>
            </Tarjeta>

            <Tarjeta titulo="Actividad reciente" icono={Activity}>
              <View style={{ padding: 10 }}>
                {datos.actividadReciente.length ? datos.actividadReciente.slice(0, 6).map((m) => (
                  <Pressable key={`${m.personaId}-${m.fecha}`} disabled={m.tipo === 'eliminada'} onPress={() => nav.navigate('DetallePersona', { id: m.personaId })}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 }}>
                    <Avatar nombre={m.persona} tamano={34} />
                    <Text style={{ flex: 1, color: color.texto2, fontSize: 13.5 }}><Text style={{ color: '#fff', fontWeight: '700' }}>{m.persona}</Text> <Text style={{ color: MOV[m.tipo].c }}>{MOV[m.tipo].v}</Text></Text>
                    <Text style={{ color: color.textoTenue, fontSize: 12 }}>{haceCuanto(m.fecha)}</Text>
                  </Pressable>
                )) : <Vacio icono={Activity} titulo="Sin actividad" />}
              </View>
            </Tarjeta>

            <Tarjeta titulo="Rangos de edad" icono={Cake}>
              <View style={{ padding: 16 }}><Barras datos={datos.personas.porRangoEdad.map((r) => ({ etiqueta: r.rango, valor: r.total }))} /></View>
            </Tarjeta>
          </>
        )}
      </ScrollView>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  bienvenida: { borderRadius: radio.xl, padding: 22, borderWidth: 1, borderColor: color.bordeFuerte },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metrica: { flexBasis: '47%', flexGrow: 1, padding: 16 },
  metricaValor: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 12, letterSpacing: -0.5 },
  metricaEtiqueta: { color: color.texto2, fontSize: 13.5, marginTop: 2 },
  metricaDetalle: { color: color.textoTenue, fontSize: 12, marginTop: 8 },
  acceso: { flexBasis: '47%', flexGrow: 1, minHeight: 96, borderRadius: radio.lg, borderWidth: 1, borderColor: color.borde, backgroundColor: 'rgba(8,11,24,0.55)', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 10 },
});
