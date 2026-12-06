import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BadgeCheck, LogOut, ShieldCheck, Timer } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { Avatar, Boton, Insignia, Pantalla, Tarjeta } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { Confirmar } from '../../componentes/Formularios';
import { color } from '../../tema';

const NOMBRE_METODO: Record<string, string> = { correo: 'Correo y contraseña', google: 'Google', facebook: 'Facebook' };

export default function Perfil() {
  const { cuenta, vence, cerrarSesion, refrescarPerfil } = useAuth();
  const [confirmar, setConfirmar] = useState(false);
  const [, setTick] = useState(0);
  useEffect(() => { refrescarPerfil().catch(() => {}); const t = setInterval(() => setTick((n) => n + 1), 30_000); return () => clearInterval(t); }, [refrescarPerfil]);
  const minutos = vence ? Math.max(0, Math.round((vence.getTime() - Date.now()) / 60000)) : null;

  return (
    <Pantalla>
      <Encabezado titulo="Mi perfil" migas={['Mi perfil']} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 0, gap: 14, paddingBottom: 40 }}>
        <Tarjeta style={{ padding: 22, alignItems: 'center' }}>
          <Avatar nombre={cuenta?.nombre} tamano={78} />
          <Text style={{ color: '#fff', fontSize: 21, fontWeight: '800', marginTop: 14 }}>{cuenta?.nombre}</Text>
          <Text style={{ color: color.textoSuave, marginTop: 4 }}>{cuenta?.correo}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
            {cuenta?.verificada && <Insignia texto="Correo verificado" tono={color.verde} punto />}
            <Insignia texto={`Cuenta #${cuenta?.id}`} tono={color.purpura} />
          </View>
        </Tarjeta>
        <Tarjeta titulo="Métodos de ingreso" icono={BadgeCheck}>
          <View style={{ padding: 16, gap: 10 }}>
            {(cuenta?.metodos || []).map((m) => (
              <View key={m} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: color.texto }}>{NOMBRE_METODO[m] || m}</Text><Insignia texto="Vinculado" tono={color.verde} />
              </View>
            ))}
          </View>
        </Tarjeta>
        <Tarjeta titulo="Sesión y seguridad" icono={ShieldCheck}>
          <View style={{ padding: 16, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Timer size={18} color={color.cian} />
              <Text style={{ color: color.texto2, flex: 1 }}>La sesión vence en</Text>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{minutos === null ? '—' : minutos >= 60 ? `${Math.floor(minutos / 60)} h ${minutos % 60} min` : `${minutos} min`}</Text>
            </View>
            <Text style={{ color: color.textoTenue, fontSize: 12.5 }}>El token se guarda cifrado en el almacenamiento seguro del dispositivo y se borra al cerrar sesión o al vencer.</Text>
            <Boton texto="Cerrar sesión" icono={LogOut} variante="peligro" onPress={() => setConfirmar(true)} />
          </View>
        </Tarjeta>
      </ScrollView>
      {confirmar && <Confirmar visible titulo="Cerrar sesión" textoConfirmar="Cerrar sesión" mensaje="Se eliminará la sesión guardada en este dispositivo." onCerrar={() => setConfirmar(false)} onConfirmar={() => cerrarSesion('manual')} />}
    </Pantalla>
  );
}
