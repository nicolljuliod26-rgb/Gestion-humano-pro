import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail, RefreshCw } from 'lucide-react-native';
import { authApi, ErrorApi } from '../../servicios/api';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, Boton, Campo, Entrada, EntradaCodigo, EntradaPassword, IconoNeon, MedidorPassword, passwordValida } from '../../componentes/ui';
import { ContenedorAuth, Enlace, REGEX_CORREO } from './comunes';
import { color } from '../../tema';
import type { RutasAuth } from '../../navegacion/tipos';

const PASOS = ['Correo', 'Código', 'Nueva clave'];

function IndicadorPasos({ actual }: { actual: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }} accessibilityLabel={`Paso ${actual + 1} de 3`}>
      {PASOS.map((p, i) => (
        <View key={p} style={{ flexDirection: 'row', alignItems: 'center', flex: i < 2 ? 1 : 0 }}>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 1,
              borderColor: i < actual ? color.verde : i === actual ? color.cian : color.bordeFuerte, backgroundColor: i === actual ? 'rgba(0,102,255,0.4)' : 'transparent' }}>
              <Text style={{ color: i < actual ? color.verde : '#fff', fontWeight: '700' }}>{i < actual ? '✓' : i + 1}</Text>
            </View>
            <Text style={{ color: i <= actual ? color.texto2 : color.textoTenue, fontSize: 11 }}>{p}</Text>
          </View>
          {i < 2 && <View style={{ flex: 1, height: 2, marginHorizontal: 6, marginBottom: 16, backgroundColor: i < actual ? color.cian : color.borde }} />}
        </View>
      ))}
    </View>
  );
}

/** Recuperación real: código por EmailJS → token temporal → nueva contraseña (hash en el backend). */
export default function Recuperar({ navigation, route }: NativeStackScreenProps<RutasAuth, 'Recuperar'>) {
  const avisar = useAvisos();
  const [paso, setPaso] = useState(0);
  const [correo, setCorreo] = useState(route.params?.correo || '');
  const [codigo, setCodigo] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [espera, setEspera] = useState(0);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!espera) return undefined;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const ejecutar = async (fn: () => Promise<void>) => {
    setError(''); setCargando(true);
    try { await fn(); } catch (e) {
      const err = e as ErrorApi;
      setError(err.detalles?.[0]?.mensaje || err.message);
      if (err instanceof ErrorApi) setErrores(err.porCampo);
    } finally { setCargando(false); }
  };

  const solicitar = () => {
    if (!REGEX_CORREO.test(correo.trim())) { setErrores({ correo: 'Ingrese un correo electrónico válido' }); return; }
    setErrores({});
    ejecutar(async () => {
      await authApi.solicitarRecuperacion(correo);
      setPaso(1); setCodigo(''); setEspera(60);
      avisar('Si el correo está registrado, recibirá un código.', 'info', 'Solicitud enviada');
    });
  };
  const validar = () => ejecutar(async () => {
    const r = await authApi.validarRecuperacion({ correo, codigo });
    setToken(r.tokenRestablecimiento); setPaso(2);
  });
  const restablecer = () => {
    const e: Record<string, string> = {};
    if (!passwordValida(password)) e.password = 'La contraseña no cumple los requisitos';
    if (confirmacion !== password) e.confirmacion = 'Las contraseñas no coinciden';
    setErrores(e);
    if (Object.keys(e).length) return;
    ejecutar(async () => {
      await authApi.restablecer({ token, password, confirmacion });
      setToken(''); setPassword(''); setConfirmacion(''); setListo(true);
    });
  };

  if (listo) {
    return (
      <ContenedorAuth titulo="Contraseña actualizada" subtitulo="Ya puede iniciar sesión con su nueva contraseña." volver={false}>
        <View style={{ marginBottom: 24 }}><IconoNeon icono={CheckCircle2} tono={color.verde} tamano={64} /></View>
        <Boton texto="Iniciar sesión" icono={ArrowRight} onPress={() => navigation.replace('Login', { correo, mensaje: 'Contraseña actualizada. Inicie sesión.' })} />
      </ContenedorAuth>
    );
  }

  return (
    <ContenedorAuth titulo="Recuperar contraseña"
      subtitulo={paso === 0 ? 'Le enviaremos un código temporal a su correo.' : paso === 1 ? `Ingrese el código que enviamos a ${correo}. Vence en 15 minutos.` : 'Defina una contraseña nueva y segura.'}>
      <View style={{ marginBottom: 20 }}><IconoNeon icono={KeyRound} tono={color.purpura} tamano={56} /></View>
      <IndicadorPasos actual={paso} />
      <Alerta>{error}</Alerta>
      {paso === 0 && (
        <>
          <Campo etiqueta="Correo electrónico" error={errores.correo}>
            <Entrada icono={Mail} value={correo} onChangeText={setCorreo} keyboardType="email-address" autoCapitalize="none" placeholder="nombre@empresa.com" error={errores.correo} />
          </Campo>
          <Boton texto="Enviar código" icono={ArrowRight} onPress={solicitar} cargando={cargando} />
        </>
      )}
      {paso === 1 && (
        <>
          <Campo etiqueta="Código de recuperación"><EntradaCodigo valor={codigo} onCambio={setCodigo} /></Campo>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Boton texto="Atrás" icono={ArrowLeft} variante="secundario" onPress={() => { setPaso(0); setError(''); }} style={{ flex: 1 }} />
            <Boton texto="Siguiente" icono={ArrowRight} onPress={validar} cargando={cargando} deshabilitado={codigo.length !== 6} style={{ flex: 1.4 }} />
          </View>
          <View style={{ marginTop: 14 }}>
            <Boton texto={espera ? `Reenviar en ${espera} s` : 'Reenviar código'} icono={RefreshCw} variante="fantasma" onPress={solicitar} deshabilitado={espera > 0 || cargando} />
          </View>
        </>
      )}
      {paso === 2 && (
        <>
          <Campo etiqueta="Nueva contraseña" error={errores.password}>
            <EntradaPassword value={password} onChangeText={setPassword} autoComplete="new-password" error={errores.password} />
            <MedidorPassword valor={password} />
          </Campo>
          <Campo etiqueta="Confirmar contraseña" error={errores.confirmacion}>
            <EntradaPassword value={confirmacion} onChangeText={setConfirmacion} autoComplete="new-password" error={errores.confirmacion} />
          </Campo>
          <Boton texto="Guardar nueva contraseña" onPress={restablecer} cargando={cargando} />
        </>
      )}
      <Text style={{ color: color.textoSuave, textAlign: 'center', marginTop: 22 }}><Enlace texto="Recordé mi contraseña" onPress={() => navigation.navigate('Login', { correo })} /></Text>
    </ContenedorAuth>
  );
}
