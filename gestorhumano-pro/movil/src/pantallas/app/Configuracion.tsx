import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { CheckCircle2, Link2, RefreshCw, Server, XCircle } from 'lucide-react-native';
import { estadoServicios } from '../../servicios/api';
import { URL_RETORNO_OAUTH } from '../../config';
import { Boton, Esqueleto, IconoNeon, Insignia, Pantalla, Tarjeta } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { color } from '../../tema';

type Estado = Awaited<ReturnType<typeof estadoServicios>>;

export default function Configuracion() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [comprobando, setComprobando] = useState(false);
  const comprobar = useCallback(async () => { setComprobando(true); setEstado(await estadoServicios()); setComprobando(false); }, []);
  useEffect(() => { comprobar(); }, [comprobar]);

  return (
    <Pantalla>
      <Encabezado titulo="Configuración" migas={['Configuración']} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 14, paddingBottom: 40 }}>
        <Tarjeta titulo="Microservicios" icono={Server}>
          <View style={{ padding: 16, gap: 14 }}>
            {!estado && [0, 1, 2].map((i) => <Esqueleto key={i} alto={40} />)}
            {estado?.map((s) => (
              <View key={s.clave} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <IconoNeon icono={s.ok ? CheckCircle2 : XCircle} tono={s.ok ? color.verde : color.rojo} tamano={36} />
                <View style={{ flex: 1 }}><Text style={{ color: '#fff', fontWeight: '600' }}>{s.nombre}</Text><Text style={{ color: color.textoTenue, fontSize: 11.5 }} numberOfLines={1}>{s.url}</Text></View>
                <Insignia texto={s.ok ? `${s.ms} ms` : 'Sin respuesta'} tono={s.ok ? color.verde : color.rojoSuave} punto />
              </View>
            ))}
            <Boton texto="Comprobar de nuevo" icono={RefreshCw} variante="secundario" compacto onPress={comprobar} cargando={comprobando} />
          </View>
        </Tarjeta>
        <Tarjeta titulo="Enlace profundo para OAuth" icono={Link2}>
          <View style={{ padding: 16, gap: 8 }}>
            <Text style={{ color: color.texto2 }}>Agregue esta dirección a <Text style={{ fontWeight: '700', color: '#fff' }}>APP_REDIRECT_URLS</Text> de srv-autenticacion:</Text>
            <Text selectable style={{ color: color.cian, fontFamily: 'monospace', fontSize: 13 }}>{URL_RETORNO_OAUTH}</Text>
          </View>
        </Tarjeta>
      </ScrollView>
    </Pantalla>
  );
}
