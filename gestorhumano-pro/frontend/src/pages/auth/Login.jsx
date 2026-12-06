import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { authApi, ErrorApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Alerta, Boton, Campo, Entrada, EntradaPassword } from '../../components/ui';
import AuthLayout, { BotonesProveedores } from './AuthLayout';

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const { iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const { state } = useLocation();
  const [correo, setCorreo] = useState(state?.correo || '');
  const [password, setPassword] = useState('');
  const [recordar, setRecordar] = useState(false);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    const locales = {};
    if (!REGEX_CORREO.test(correo.trim())) locales.correo = 'Ingrese un correo electrónico válido';
    if (!password) locales.password = 'Ingrese su contraseña';
    setErrores(locales); setError('');
    if (Object.keys(locales).length) return;

    setCargando(true);
    try {
      const { token } = await authApi.login({ correo, password });
      await iniciarSesion(token, recordar);
      navegar(state?.desde || '/panel', { replace: true });
    } catch (err) {
      if (err instanceof ErrorApi && err.status === 403) {
        navegar('/verificar', { state: { correo, aviso: err.message } });
        return;
      }
      setError(err.message);
      setErrores(err.porCampo || {});
      setCargando(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Bienvenido de nuevo</h1>
      <p className="subtitulo">Inicie sesión para acceder a su panel de gestión.</p>
      <Alerta tipo="exito">{state?.mensaje}</Alerta>
      <Alerta>{error}</Alerta>
      <form onSubmit={enviar} noValidate>
        <Campo etiqueta="Correo electrónico" id="correo" error={errores.correo}>
          <Entrada id="correo" icono={Mail} type="email" value={correo} onChange={(e) => { setCorreo(e.target.value); setErrores((x) => ({ ...x, correo: '' })); }} autoComplete="email" placeholder="nombre@empresa.com" error={errores.correo} />
        </Campo>
        <Campo etiqueta="Contraseña" id="password" error={errores.password}>
          <EntradaPassword id="password" valor={password} onCambio={(v) => { setPassword(v); setErrores((x) => ({ ...x, password: '' })); }} error={errores.password} />
        </Campo>
        <div className="auth-opciones">
          <label className="check"><input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />Recordar sesión en este equipo</label>
          <Link to="/recuperar" state={{ correo }}>¿Olvidaste tu contraseña?</Link>
        </div>
        <Boton type="submit" tamano="lg" bloque cargando={cargando}>Iniciar sesión {!cargando && <ArrowRight size={17} />}</Boton>
      </form>
      <BotonesProveedores />
      <p className="auth-pie">¿Aún no tiene cuenta? <Link to="/registro">Crear una cuenta</Link></p>
    </AuthLayout>
  );
}
