import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CalendarDays, MapPin, Save, User } from 'lucide-react-native';
import { ErrorApi, gestionApi, type DatosPersona } from '../../servicios/api';
import { useAvisos } from '../../componentes/Avisos';
import { Alerta, Boton, Campo, Entrada, EsqueletoLista, Pantalla, Tarjeta } from '../../componentes/ui';
import { Encabezado } from '../../componentes/Encabezado';
import { color } from '../../tema';
import type { RutasApp } from '../../navegacion/tipos';

const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** Formatea mientras escribe: 19990211 → 1999-02-11 */
const mascaraFecha = (v: string) => {
  const n = v.replace(/\D/g, '').slice(0, 8);
  return [n.slice(0, 4), n.slice(4, 6), n.slice(6, 8)].filter(Boolean).join('-');
};
const fechaReal = (v: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
};

/** Crear o editar persona. Solo se envían los campos editables: la edad y el estado los controla el servidor. */
export default function FormularioPersona({ route, navigation }: NativeStackScreenProps<RutasApp, 'FormularioPersona'>) {
  const id = route.params?.id;
  const avisar = useAvisos();
  const [f, setF] = useState<DatosPersona>({ nombres: '', apellidos: '', fechaNacimiento: '', ciudad: '' });
  const [cargandoDatos, setCargandoDatos] = useState(Boolean(id));
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!id) return;
    gestionApi.persona(id)
      .then((p) => setF({ nombres: p.nombres, apellidos: p.apellidos, fechaNacimiento: p.fechaNacimiento, ciudad: p.ciudad }))
      .catch((e) => setError(e.message))
      .finally(() => setCargandoDatos(false));
  }, [id]);

  const guardar = async () => {
    const e: Record<string, string> = {};
    if (!f.nombres.trim()) e.nombres = 'Los nombres son obligatorios';
    if (!f.apellidos.trim()) e.apellidos = 'Los apellidos son obligatorios';
    if (!fechaReal(f.fechaNacimiento)) e.fechaNacimiento = 'Use una fecha real con formato AAAA-MM-DD';
    else if (f.fechaNacimiento > hoy()) e.fechaNacimiento = 'La fecha no puede ser futura';
    if (!f.ciudad.trim()) e.ciudad = 'La ciudad es obligatoria';
    setErrores(e); setError('');
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const p = id ? await gestionApi.editarPersona(id, f) : await gestionApi.crearPersona(f);
      avisar(`${p.nombreCompleto} · ${p.edad} años`, 'exito', id ? 'Persona actualizada' : 'Persona registrada');
      if (id) navigation.goBack();
      else navigation.replace('DetallePersona', { id: p.id });
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof ErrorApi) setErrores(err.porCampo);
      setGuardando(false);
    }
  };

  const cambiar = (campo: keyof DatosPersona) => (v: string) => {
    setF((x) => ({ ...x, [campo]: campo === 'fechaNacimiento' ? mascaraFecha(v) : v }));
    setErrores((e) => (e[campo] ? { ...e, [campo]: '' } : e));
  };

  return (
    <Pantalla>
      <Encabezado titulo={id ? 'Editar persona' : 'Registrar persona'} migas={['Personas', id ? 'Editar' : 'Nueva']} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 0, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {cargandoDatos ? <EsqueletoLista filas={4} /> : (
            <Tarjeta style={{ padding: 18 }}>
              <Alerta>{error}</Alerta>
              <Campo etiqueta="Nombres" error={errores.nombres} obligatorio><Entrada icono={User} value={f.nombres} onChangeText={cambiar('nombres')} maxLength={60} error={errores.nombres} /></Campo>
              <Campo etiqueta="Apellidos" error={errores.apellidos} obligatorio><Entrada icono={User} value={f.apellidos} onChangeText={cambiar('apellidos')} maxLength={60} error={errores.apellidos} /></Campo>
              <Campo etiqueta="Fecha de nacimiento" error={errores.fechaNacimiento} ayuda="Formato AAAA-MM-DD, no puede ser futura" obligatorio>
                <Entrada icono={CalendarDays} value={f.fechaNacimiento} onChangeText={cambiar('fechaNacimiento')} keyboardType="number-pad" placeholder="1999-02-11" maxLength={10} error={errores.fechaNacimiento} />
              </Campo>
              <Campo etiqueta="Ciudad" error={errores.ciudad} obligatorio><Entrada icono={MapPin} value={f.ciudad} onChangeText={cambiar('ciudad')} maxLength={60} error={errores.ciudad} /></Campo>
              <Text style={{ color: color.textoTenue, fontSize: 12.5, marginBottom: 18 }}>La edad la calcula el servidor y el estado lo controla el backend.</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Boton texto="Cancelar" variante="secundario" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
                <Boton texto="Guardar" icono={Save} onPress={guardar} cargando={guardando} style={{ flex: 1.4 }} />
              </View>
            </Tarjeta>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Pantalla>
  );
}
