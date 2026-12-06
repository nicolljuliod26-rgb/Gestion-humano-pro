import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { color } from '../tema';

/** Barras horizontales de una sola serie (magnitudes) con valor visible en cada fila. */
export function Barras({ datos }: { datos: { etiqueta: string; valor: number }[] }) {
  const max = Math.max(1, ...datos.map((d) => d.valor));
  return (
    <View style={{ gap: 12 }}>
      {datos.map((d) => (
        <View key={d.etiqueta} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessible accessibilityLabel={`${d.etiqueta}: ${d.valor}`}>
          <Text style={{ width: 92, color: color.texto2, fontSize: 13 }} numberOfLines={1}>{d.etiqueta}</Text>
          <View style={{ flex: 1, height: 10, borderRadius: 6, backgroundColor: 'rgba(122,140,255,0.1)', overflow: 'hidden' }}>
            {d.valor > 0 && <LinearGradient colors={['rgba(0,166,214,0.5)', color.serie[0]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: '100%', width: `${(d.valor / max) * 100}%`, borderRadius: 6 }} />}
          </View>
          <Text style={{ width: 28, textAlign: 'right', color: '#fff', fontWeight: '700', fontSize: 13 }}>{d.valor}</Text>
        </View>
      ))}
    </View>
  );
}

/** Barra segmentada (parte de un todo, ≤ 4 categorías) con leyenda, valores y porcentajes. */
export function Segmentada({ datos }: { datos: { etiqueta: string; valor: number; detalle?: string }[] }) {
  const total = datos.reduce((a, d) => a + d.valor, 0) || 1;
  return (
    <View>
      <View style={{ flexDirection: 'row', height: 12, borderRadius: 7, overflow: 'hidden', gap: 2, marginBottom: 16 }}>
        {datos.filter((d) => d.valor).map((d, i) => <View key={d.etiqueta} style={{ flex: d.valor, backgroundColor: color.serie[i % 4] }} />)}
      </View>
      {datos.map((d, i) => (
        <View key={d.etiqueta} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color.serie[i % 4] }} />
          <Text style={{ flex: 1, color: color.texto2, fontSize: 13.5 }}>{d.etiqueta}{d.detalle ? <Text style={{ color: color.textoTenue, fontSize: 12 }}>  ·  {d.detalle}</Text> : null}</Text>
          <Text style={{ color: '#fff', fontWeight: '700' }}>{d.valor}</Text>
          <Text style={{ color: color.textoTenue, fontSize: 12, width: 38, textAlign: 'right' }}>{Math.round((d.valor / total) * 100)}%</Text>
        </View>
      ))}
    </View>
  );
}
