import { useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle2, Download, FileText, Share2 } from 'lucide-react-native';
import { descargarReporte } from '../../servicios/api';
import { useAuth } from '../../auth/AuthContext';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, Boton, Pantalla, Tarjeta } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { color, radio } from '../../tema';

const CONTENIDO = ['Fecha y hora, correo de quien lo pide y total de personas', 'Personas activas con fecha de nacimiento, edad y ciudad', 'Teléfonos con tipo y estado · perfiles con red y dirección', '«Sin registros» cuando falta información', 'Paginación, tildes y eñes correctas'];

/** Descarga el PDF real de srv-reportes, lo guarda en el dispositivo y permite abrirlo o compartirlo. */
export default function Reportes() {
  const { cuenta } = useAuth();
  const avisar = useAvisos();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [ultimo, setUltimo] = useState<{ uri: string; nombre: string; tamano: number } | null>(null);

  const abrir = async (archivo: { uri: string; nombre: string }) => {
    if (Platform.OS === 'web') { await Linking.openURL(archivo.uri); return; }
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(archivo.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: archivo.nombre });
    } else {
      avisar('Este dispositivo no permite abrir el archivo desde la app.', 'info');
    }
  };

  const generar = async () => {
    setCargando(true); setError('');
    try {
      const r = await descargarReporte();
      setUltimo(r);
      avisar(`${r.nombre} guardado en el dispositivo.`, 'exito', 'Reporte generado');
      await abrir(r);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <Pantalla>
      <Encabezado titulo="Reportes" migas={['Informes', 'Reportes']} volver={false} inicio={false} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 14, paddingBottom: 40 }}>
        <Alerta>{error}</Alerta>
        <Tarjeta style={{ padding: 22, alignItems: 'center' }}>
          <LinearGradient colors={['rgba(0,102,255,0.5)', 'rgba(114,0,255,0.5)']} style={{ width: 84, height: 104, borderRadius: radio.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(168,85,247,0.5)', marginBottom: 16 }}>
            <FileText size={34} color="#fff" />
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11, letterSpacing: 2, marginTop: 6 }}>PDF</Text>
          </LinearGradient>
          <Text style={{ color: '#fff', fontSize: 19, fontWeight: '800' }}>Reporte general de personal</Text>
          <Text style={{ color: color.textoSuave, textAlign: 'center', marginTop: 8, marginBottom: 18 }}>Se genera a nombre de <Text style={{ color: '#fff', fontWeight: '600' }}>{cuenta?.correo}</Text> con los datos actuales del sistema.</Text>
          <Boton texto={cargando ? 'Generando…' : 'Generar reporte PDF'} icono={Download} onPress={generar} cargando={cargando} style={{ alignSelf: 'stretch' }} />
          {cargando && <Text style={{ color: color.textoTenue, fontSize: 12, marginTop: 10, textAlign: 'center' }}>Si los servicios estaban inactivos puede tardar cerca de un minuto.</Text>}
        </Tarjeta>
        {ultimo && (
          <Tarjeta titulo="Último reporte" icono={FileText}>
            <View style={{ padding: 16, gap: 12 }}>
              <Text style={{ color: '#fff', fontWeight: '600' }}>{ultimo.nombre}</Text>
              <Text style={{ color: color.textoSuave, fontSize: 12.5 }}>{Math.max(1, Math.round(ultimo.tamano / 1024))} KB · guardado en el dispositivo</Text>
              <Boton texto="Abrir o compartir" icono={Share2} variante="secundario" compacto onPress={() => abrir(ultimo)} />
            </View>
          </Tarjeta>
        )}
        <Tarjeta titulo="Contenido del documento" icono={CheckCircle2}>
          <View style={{ padding: 16, gap: 10 }}>
            {CONTENIDO.map((t) => <View key={t} style={{ flexDirection: 'row', gap: 10 }}><CheckCircle2 size={16} color={color.verde} /><Text style={{ color: color.texto2, flex: 1 }}>{t}</Text></View>)}
          </View>
        </Tarjeta>
      </ScrollView>
    </Pantalla>
  );
}
