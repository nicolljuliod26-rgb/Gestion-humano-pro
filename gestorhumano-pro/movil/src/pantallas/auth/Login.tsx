import { useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LogIn, Mail } from 'lucide-react-native';
import { authApi, ErrorApi } from '../../servicios/api';
import { useAuth } from '../../auth/AuthContext';
import { Alerta, Boton, Campo, Entrada, EntradaPassword } from '../../componentes/ui';
import { BotonesProveedores, ContenedorAuth, Enlace, REGEX_CORREO } from './comunes';
import { color } from '../../tema';
import type { RutasAuth } from '../../navegacion/tipos';

export default function Login({ navigation, route }: NativeStackScreenProps<RutasAuth, 'Login'>) {
  const { iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState(route.params?.correo || '');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const enviar = async () => {
    const e: Record<string, string> = {};
    if (!REGEX_CORREO.test(correo.trim())) e.correo = 'Ingrese un correo electrónico válido';
    if (!password) e.password = 'Ingrese su contraseña';
    setErrores(e); setError('');
    if (Object.keys(e).length) return;
    setCargando(true);
    try {
      const { token } = await authApi.login({ correo, password });
      await iniciarSesion(token); // la navegación cambia sola a la pila privada
    } catch (err) {
      setCargando(false);
      if (err instanceof ErrorApi && err.status === 403) { navigation.navigate('Verificar', { correo, aviso: err.message }); return; }
      setError((err as Error).message);
      if (err instanceof ErrorApi) setErrores(err.porCampo);
    }
  };

  return (
    <ContenedorAuth titulo="Bienvenido de nuevo" subtitulo="Inicie sesión para acceder a su panel.">
      <Alerta tipo="exito">{route.params?.mensaje}</Alerta>
      <Alerta>{error}</Alerta>
      <Campo etiqueta="Correo electrónico" error={errores.correo}>
        <Entrada icono={Mail} value={correo} onChangeText={(v) => { setCorreo(v); setErrores((e) => ({ ...e, correo: '' })); }} placeholder="nombre@empresa.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={errores.correo} />
      </Campo>
      <Campo etiqueta="Contraseña" error={errores.password}>
        <EntradaPassword value={password} onChangeText={(v) => { setPassword(v); setErrores((e) => ({ ...e, password: '' })); }} placeholder="••••••••" autoComplete="current-password" textContentType="password" onSubmitEditing={enviar} returnKeyType="go" error={errores.password} />
      </Campo>
      <View style={{ alignItems: 'flex-end', marginTop: -4, marginBottom: 20 }}>
        <Enlace texto="¿Olvidaste tu contraseña?" onPress={() => navigation.navigate('Recuperar', { correo })} />
      </View>
      <Boton texto="Iniciar sesión" icono={LogIn} onPress={enviar} cargando={cargando} />
      <BotonesProveedores />
      <Text style={{ color: color.textoSuave, textAlign: 'center', marginTop: 26 }}>¿Aún no tiene cuenta? <Enlace texto="Crear una cuenta" onPress={() => navigation.navigate('Registro')} /></Text>
    </ContenedorAuth>
  );
}
