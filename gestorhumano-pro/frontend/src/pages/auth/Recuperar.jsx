import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail, RefreshCw } from 'lucide-react';
import { authApi } from '../../services/api';
import { Alerta, Boton, Campo, Entrada, EntradaPassword, MedidorPassword, passwordValida, useAvisos } from '../../components/ui';
import { Pasos } from '../../components/Navegacion';
import AuthLayout from './AuthLayout';

const PASOS = ['Correo', 'Código', 'Nueva contraseña'];

/**
 * Recuperación real de contraseña:
 *  1. correo  → POST /api/auth/recuperar-password (EmailJS envía el código)
 *  2. código  → POST /api/auth/recuperar-password/validar (devuelve un token temporal de un solo uso)
 *  3. clave   → POST /api/auth/restablecer-password (el backend guarda el nuevo hash)
 * El token vive solo en memoria: si se recarga la página, el flujo vuelve al paso 1.
 */
export default function Recuperar() {
  const { state } = useLocation();
  const navegar = useNavigate();
  const avisar = useAvisos();
  const [paso, setPaso] = useState(0);
  const [correo, setCorreo] = useState(state?.correo || '');
  const [codigo, setCodigo] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState({});
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [espera, setEspera] = useState(0);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!espera) return undefined;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const ejecutar = async (fn) => {
    setError(''); setCargando(true);
    try { await fn(); } catch (err) { setError(err.detalles?.[0]?.mensaje || err.message); setErrores(err.porCampo || {}); } finally { setCargando(false); }
  };

  const solicitar = (e) => {
    e?.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())) { setErrores({ correo: 'Ingrese un correo electrónico válido' }); return; }
    setErrores({});
    ejecutar(async () => {
      await authApi.solicitarRecuperacion(correo);
      setPaso(1); setCodigo(''); setEspera(60);
      avisar('Si el correo está registrado, recibirá un código.', 'info', 'Solicitud enviada');
    });
  };

  const validarCodigo = (e) => {
    e.preventDefault();
    ejecutar(async () => {
      const r = await authApi.validarRecuperacion({ correo, codigo });
      setToken(r.tokenRestablecimiento); setPaso(2);
    });
  };

  const restablecer = (e) => {
    e.preventDefault();
    const locales = {};
    if (!passwordValida(password)) locales.password = 'La contraseña no cumple los requisitos';
    if (confirmacion !== password) locales.confirmacion = 'Las contraseñas no coinciden';
    setErrores(locales);
    if (Object.keys(locales).length) return;
    ejecutar(async () => {
      await authApi.restablecer({ token, password, confirmacion });
      setToken(''); setPassword(''); setConfirmacion(''); setListo(true);
    });
  };

  if (listo) {
    return (
      <AuthLayout volverA="/login" textoVolver="Ir a iniciar sesión">
        <div className="icono-neon verde auth-icono-grande"><CheckCircle2 /></div>
        <h1>Contraseña actualizada</h1>
        <p className="subtitulo">Su contraseña se cambió correctamente. Ya puede iniciar sesión con la nueva clave.</p>
        <Boton tamano="lg" bloque onClick={() => navegar('/login', { replace: true, state: { correo, mensaje: 'Contraseña actualizada. Inicie sesión.' } })}>
          Iniciar sesión <ArrowRight size={17} />
        </Boton>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout volverA="/login" textoVolver="Volver a iniciar sesión">
      <div className="icono-neon violeta auth-icono-grande"><KeyRound /></div>
      <h1>Recuperar contraseña</h1>
      <p className="subtitulo">
        {paso === 0 && 'Ingrese el correo de su cuenta y le enviaremos un código temporal.'}
        {paso === 1 && <>Ingrese el código de 6 dígitos que enviamos a <span className="correo-destacado">{correo}</span>. Vence en 15 minutos.</>}
        {paso === 2 && 'Defina una contraseña nueva y segura.'}
      </p>
      <Pasos pasos={PASOS} actual={paso} />
      <Alerta>{error}</Alerta>

      {paso === 0 && (
        <form onSubmit={solicitar} noValidate>
          <Campo etiqueta="Correo electrónico" id="correo" error={errores.correo}>
            <Entrada id="correo" icono={Mail} type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" placeholder="nombre@empresa.com" error={errores.correo} />
          </Campo>
          <Boton type="submit" tamano="lg" bloque cargando={cargando}>Enviar código <ArrowRight size={17} /></Boton>
        </form>
      )}

      {paso === 1 && (
        <form onSubmit={validarCodigo} noValidate>
          <Campo etiqueta="Código de recuperación" id="codigo">
            <input id="codigo" className="input codigo-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000"
              value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
          </Campo>
          <div style={{ display: 'flex', gap: 10 }}>
            <Boton variante="secundario" tamano="lg" onClick={() => { setPaso(0); setError(''); }}><ArrowLeft size={17} />Atrás</Boton>
            <Boton type="submit" tamano="lg" bloque cargando={cargando} disabled={codigo.length !== 6}>Siguiente <ArrowRight size={17} /></Boton>
          </div>
          <p className="auth-pie">
            <button type="button" className="btn btn-fantasma btn-sm" onClick={solicitar} disabled={cargando || espera > 0}>
              <RefreshCw size={14} />{espera ? `Reenviar código en ${espera} s` : 'Reenviar código'}
            </button>
          </p>
        </form>
      )}

      {paso === 2 && (
        <form onSubmit={restablecer} noValidate>
          <Campo etiqueta="Nueva contraseña" id="password" error={errores.password}>
            <EntradaPassword id="password" valor={password} onCambio={setPassword} autoComplete="new-password" error={errores.password} />
            <MedidorPassword valor={password} />
          </Campo>
          <Campo etiqueta="Confirmar nueva contraseña" id="confirmacion" error={errores.confirmacion}>
            <EntradaPassword id="confirmacion" valor={confirmacion} onCambio={setConfirmacion} autoComplete="new-password" error={errores.confirmacion} />
          </Campo>
          <Boton type="submit" tamano="lg" bloque cargando={cargando}>Guardar nueva contraseña</Boton>
        </form>
      )}
      <p className="auth-pie"><Link to="/login">Recordé mi contraseña</Link></p>
    </AuthLayout>
  );
}
