import { useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Mail, User } from 'lucide-react-native';
import { authApi, ErrorApi } from '../../servicios/api';
import { Alerta, Boton, Campo, Casilla, Entrada, EntradaPassword, MedidorPassword, passwordValida } from '../../componentes/ui';
import { BotonesProveedores, ContenedorAuth, Enlace, REGEX_CORREO } from './comunes';
import { color } from '../../tema';
import type { RutasAuth } from '../../navegacion/tipos';

export default function Registro({ navigation }: NativeStackScreenProps<RutasAuth, 'Registro'>) {
  const [f, setF] = useState({ nombre: '', correo: '', password: '', confirmar: '' });
  const [terminos, setTerminos] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const cambiar = (campo: keyof typeof f) => (v: string) => { setF((x) => ({ ...x, [campo]: v })); setErrores((e) => (e[campo] ? { ...e, [campo]: '' } : e)); };

  const enviar = async () => {
    const e: Record<string, string> = {};
    if (f.nombre.trim().length < 2) e.nombre = 'Ingrese su nombre completo';
    if (!REGEX_CORREO.test(f.correo.trim())) e.correo = 'Ingrese un correo electrónico válido';
    if (!passwordValida(f.password)) e.password = 'La contraseña no cumple los requisitos';
    if (f.confirmar !== f.password || !f.confirmar) e.confirmar = 'Las contraseñas no coinciden';
    if (!terminos) e.terminos = 'Debe aceptar los términos';
    setErrores(e); setError('');
    if (Object.keys(e).length) return;
    setCargando(true);
    try {
      const r = await authApi.registro({ nombre: f.nombre, correo: f.correo, password: f.password });
      navigation.replace('Verificar', { correo: r.cuenta.correo, nuevo: true, envioFallido: !r.correoEnviado });
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof ErrorApi) setErrores(err.porCampo);
      setCargando(false);
    }
  };

  return (
    <ContenedorAuth titulo="Cree su cuenta" subtitulo="Le enviaremos un código para verificar su correo.">
      <Alerta>{error}</Alerta>
      <Campo etiqueta="Nombre completo" error={errores.nombre} obligatorio>
        <Entrada icono={User} value={f.nombre} onChangeText={cambiar('nombre')} placeholder="Nombre y apellidos" autoComplete="name" textContentType="name" maxLength={100} error={errores.nombre} />
      </Campo>
      <Campo etiqueta="Correo electrónico" error={errores.correo} obligatorio>
        <Entrada icono={Mail} value={f.correo} onChangeText={cambiar('correo')} placeholder="nombre@empresa.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errores.correo} />
      </Campo>
      <Campo etiqueta="Contraseña" error={errores.password} obligatorio>
        <EntradaPassword value={f.password} onChangeText={cambiar('password')} placeholder="Mínimo 8 caracteres" autoComplete="new-password" textContentType="newPassword" error={errores.password} />
        <MedidorPassword valor={f.password} />
      </Campo>
      <Campo etiqueta="Confirmar contraseña" error={errores.confirmar} obligatorio>
        <EntradaPassword value={f.confirmar} onChangeText={cambiar('confirmar')} placeholder="Repita la contraseña" autoComplete="new-password" error={errores.confirmar} />
      </Campo>
      <View style={{ marginBottom: 22 }}>
        <Casilla valor={terminos} onCambio={setTerminos} error={Boolean(errores.terminos)}>Acepto los términos de uso y el tratamiento de mis datos personales.</Casilla>
        {errores.terminos && <Text style={{ color: color.rojoSuave, fontSize: 12.5, marginTop: 6 }}>{errores.terminos}</Text>}
      </View>
      <Boton texto="Crear cuenta" onPress={enviar} cargando={cargando} />
      <BotonesProveedores verbo="Registrarse" />
      <Text style={{ color: color.textoSuave, textAlign: 'center', marginTop: 26 }}>¿Ya tiene cuenta? <Enlace texto="Iniciar sesión" onPress={() => navigation.navigate('Login')} /></Text>
    </ContenedorAuth>
  );
}
