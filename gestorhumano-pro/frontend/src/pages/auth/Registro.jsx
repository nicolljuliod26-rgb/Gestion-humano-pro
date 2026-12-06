import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User } from 'lucide-react';
import { authApi } from '../../services/api';
import { Alerta, Boton, Campo, Entrada, EntradaPassword, MedidorPassword, passwordValida } from '../../components/ui';
import AuthLayout, { BotonesProveedores } from './AuthLayout';

export default function Registro() {
  const navegar = useNavigate();
  const [f, setF] = useState({ nombre: '', correo: '', password: '', confirmar: '', terminos: false });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const cambiar = (campo) => (v) => { setF((x) => ({ ...x, [campo]: v })); setErrores((e) => (e[campo] ? { ...e, [campo]: '' } : e)); };

  const validar = () => {
    const e = {};
    if (f.nombre.trim().length < 2) e.nombre = 'Ingrese su nombre completo';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.correo.trim())) e.correo = 'Ingrese un correo electrónico válido';
    if (!passwordValida(f.password)) e.password = 'La contraseña no cumple los requisitos';
    if (!f.confirmar) e.confirmar = 'Confirme la contraseña';
    else if (f.confirmar !== f.password) e.confirmar = 'Las contraseñas no coinciden';
    if (!f.terminos) e.terminos = 'Debe aceptar los términos y el tratamiento de datos';
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    const locales = validar();
    setErrores(locales); setError('');
    if (Object.keys(locales).length) return;
    setCargando(true);
    try {
      const r = await authApi.registro({ nombre: f.nombre, correo: f.correo, password: f.password });
      navegar('/verificar', { state: { correo: r.cuenta.correo, nuevo: true, envioFallido: !r.correoEnviado } });
    } catch (err) {
      setError(err.message);
      setErrores(err.porCampo || {});
      setCargando(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Cree su cuenta</h1>
      <p className="subtitulo">Le enviaremos un código para verificar su correo.</p>
      <Alerta>{error}</Alerta>
      <form onSubmit={enviar} noValidate>
        <Campo etiqueta="Nombre completo" id="nombre" error={errores.nombre} obligatorio>
          <Entrada id="nombre" icono={User} value={f.nombre} onChange={(e) => cambiar('nombre')(e.target.value)} autoComplete="name" maxLength={100} placeholder="Nombre y apellidos" error={errores.nombre} />
        </Campo>
        <Campo etiqueta="Correo electrónico" id="correo" error={errores.correo} obligatorio>
          <Entrada id="correo" icono={Mail} type="email" value={f.correo} onChange={(e) => cambiar('correo')(e.target.value)} autoComplete="email" placeholder="nombre@empresa.com" error={errores.correo} />
        </Campo>
        <Campo etiqueta="Contraseña" id="password" error={errores.password} obligatorio>
          <EntradaPassword id="password" valor={f.password} onCambio={cambiar('password')} autoComplete="new-password" error={errores.password} />
          <MedidorPassword valor={f.password} />
        </Campo>
        <Campo etiqueta="Confirmar contraseña" id="confirmar" error={errores.confirmar} obligatorio>
          <EntradaPassword id="confirmar" valor={f.confirmar} onCambio={cambiar('confirmar')} autoComplete="new-password" error={errores.confirmar} />
        </Campo>
        <Campo error={errores.terminos}>
          <label className={`check${errores.terminos ? ' invalido' : ''}`}>
            <input type="checkbox" checked={f.terminos} onChange={(e) => cambiar('terminos')(e.target.checked)} />
            <span>Acepto los términos de uso y el tratamiento de mis datos personales para operar la plataforma.</span>
          </label>
        </Campo>
        <Boton type="submit" tamano="lg" bloque cargando={cargando}>Crear cuenta</Boton>
      </form>
      <BotonesProveedores verbo="Registrarse" />
      <p className="auth-pie">¿Ya tiene una cuenta? <Link to="/login">Iniciar sesión</Link></p>
    </AuthLayout>
  );
}
