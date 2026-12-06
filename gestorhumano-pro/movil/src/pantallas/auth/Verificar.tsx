import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail, MailCheck, RefreshCw } from 'lucide-react-native';
import { authApi } from '../../servicios/api';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, Boton, Campo, Entrada, EntradaCodigo, IconoNeon } from '../../componentes/ui';
import { ContenedorAuth, Enlace } from './comunes';
import { color } from '../../tema';
import type { RutasAuth } from '../../navegacion/tipos';

export default function Verificar({ navigation, route }: NativeStackScreenProps<RutasAuth, 'Verificar'>) {
  const avisar = useAvisos();
  const p = route.params || {};
  const [correo, setCorreo] = useState(p.correo || '');
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (!espera) return undefined;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const verificar = async () => {
    setError(''); setCargando(true);
    try {
      const r = await authApi.verificar({ correo, codigo });
      navigation.replace('Login', { correo, mensaje: r.mensaje });
    } catch (e: any) {
      setError(e.detalles?.[0]?.mensaje || e.message);
      setCargando(false);
    }
  };

  const reenviar = async () => {
    setError(''); setReenviando(true);
    try {
      await authApi.reenviar(correo);
      avisar('Revise su bandeja de entrada y la carpeta de spam.', 'exito', 'Código reenviado');
      setCodigo(''); setEspera(30);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setReenviando(false);
    }
  };

  return (
    <ContenedorAuth titulo={p.nuevo ? 'Revise su correo' : 'Verifique su correo'}
      subtitulo={<>{correo ? <>Enviamos un código de 6 dígitos a <Text style={{ color: '#fff', fontWeight: '700' }}>{correo}</Text>. </> : 'Ingrese su correo y el código. '}Vence en 15 minutos y admite 5 intentos.</>}>
      <View style={{ marginBottom: 20 }}><IconoNeon icono={MailCheck} tamano={60} /></View>
      {p.envioFallido && <Alerta tipo="aviso">La cuenta se creó, pero el correo no se pudo enviar. Use «Reenviar código».</Alerta>}
      {p.aviso && <Alerta tipo="info">{p.aviso}</Alerta>}
      <Alerta>{error}</Alerta>
      {!p.correo && (
        <Campo etiqueta="Correo electrónico"><Entrada icono={Mail} value={correo} onChangeText={setCorreo} keyboardType="email-address" autoCapitalize="none" /></Campo>
      )}
      <Campo etiqueta="Código de verificación"><EntradaCodigo valor={codigo} onCambio={setCodigo} /></Campo>
      <Boton texto="Verificar cuenta" onPress={verificar} cargando={cargando} deshabilitado={codigo.length !== 6 || !correo} />
      <View style={{ marginTop: 18 }}>
        <Boton texto={espera ? `Reenviar en ${espera} s` : 'Reenviar código'} icono={RefreshCw} variante="fantasma" onPress={reenviar} cargando={reenviando} deshabilitado={!correo || espera > 0} />
      </View>
      <Text style={{ color: color.textoSuave, textAlign: 'center', marginTop: 10 }}><Enlace texto="Ya verifiqué mi cuenta" onPress={() => navigation.navigate('Login', { correo })} /></Text>
    </ContenedorAuth>
  );
}
