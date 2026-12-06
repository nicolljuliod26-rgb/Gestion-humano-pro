import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, MailCheck, RefreshCw } from 'lucide-react';
import { authApi } from '../../services/api';
import { Alerta, Boton, Campo, Entrada, useAvisos } from '../../components/ui';
import AuthLayout from './AuthLayout';

/** Confirmación de registro + verificación con código (15 min, 5 intentos) + reenvío. */
export default function Verificar() {
  const { state } = useLocation();
  const navegar = useNavigate();
  const avisar = useAvisos();
  const [correo, setCorreo] = useState(state?.correo || '');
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

  const verificar = async (e) => {
    e.preventDefault();
    setError(''); setCargando(true);
    try {
      const r = await authApi.verificar({ correo, codigo });
      navegar('/login', { state: { correo, mensaje: r.mensaje }, replace: true });
    } catch (err) {
      setError(err.detalles?.[0]?.mensaje || err.message);
      setCargando(false);
    }
  };

  const reenviar = async () => {
    setError(''); setReenviando(true);
    try {
      await authApi.reenviar(correo);
      avisar('Revise su bandeja de entrada y la carpeta de spam.', 'exito', 'Código reenviado');
      setCodigo(''); setEspera(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setReenviando(false);
    }
  };

  return (
    <AuthLayout volverA="/login" textoVolver="Volver a iniciar sesión">
      <div className="icono-neon auth-icono-grande"><MailCheck /></div>
      <h1>{state?.nuevo ? 'Revise su correo' : 'Verifique su correo'}</h1>
      <p className="subtitulo">
        {correo ? <>Enviamos un código de 6 dígitos a <span className="correo-destacado">{correo}</span>. </> : 'Ingrese su correo y el código que recibió. '}
        Vence en 15 minutos y admite 5 intentos.
      </p>
      {state?.envioFallido && <Alerta tipo="aviso">La cuenta se creó, pero el correo no se pudo enviar. Use «Reenviar código».</Alerta>}
      {state?.aviso && !state?.nuevo && <Alerta tipo="info">{state.aviso}</Alerta>}
      <Alerta>{error}</Alerta>
      <form onSubmit={verificar} noValidate>
        {!state?.correo && (
          <Campo etiqueta="Correo electrónico" id="correo">
            <Entrada id="correo" icono={Mail} type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" />
          </Campo>
        )}
        <Campo etiqueta="Código de verificación" id="codigo">
          <input id="codigo" className="input codigo-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000"
            value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} aria-describedby="ayuda-codigo" />
        </Campo>
        <Boton type="submit" tamano="lg" bloque cargando={cargando} disabled={codigo.length !== 6 || !correo}>Verificar cuenta</Boton>
      </form>
      <p className="auth-pie" id="ayuda-codigo">
        ¿No le llegó?{' '}
        <button type="button" className="btn btn-fantasma btn-sm" onClick={reenviar} disabled={!correo || reenviando || espera > 0}>
          <RefreshCw size={14} />{espera ? `Reenviar en ${espera} s` : reenviando ? 'Enviando…' : 'Reenviar código'}
        </button>
      </p>
      <p className="auth-pie" style={{ marginTop: 8 }}><Link to="/login">Ya verifiqué mi cuenta</Link></p>
    </AuthLayout>
  );
}
