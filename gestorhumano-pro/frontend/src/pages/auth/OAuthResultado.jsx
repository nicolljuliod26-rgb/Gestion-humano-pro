import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { authApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Alerta, Spinner } from '../../components/ui';
import AuthLayout from './AuthLayout';

/** Recibe ?codigo= (un solo uso, 5 min) y lo canjea por el JWT. El JWT nunca viaja en la URL. */
export default function OAuthResultado() {
  const [params] = useSearchParams();
  const { iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const [error, setError] = useState(params.get('error') || '');
  const procesado = useRef(false);

  useEffect(() => {
    const codigo = params.get('codigo');
    if (procesado.current || error) return;
    if (!codigo) { setError('No se recibió el código de autorización.'); return; }
    procesado.current = true; // evita canjear dos veces el código (modo estricto de React)
    window.history.replaceState(window.history.state, '', '/oauth/resultado'); // quita el código de la barra de direcciones
    authApi.canjearCodigo(codigo)
      .then(({ token }) => iniciarSesion(token, true))
      .then(() => navegar('/panel', { replace: true }))
      .catch((err) => setError(err.message));
  }, [params, error, iniciarSesion, navegar]);

  return (
    <AuthLayout volverA="/login" textoVolver="Volver a iniciar sesión">
      {error ? (
        <>
          <div className="icono-neon auth-icono-grande" style={{ color: '#FF8FA3', borderColor: 'rgba(255,77,109,.35)' }}><ShieldAlert /></div>
          <h1>No se completó el ingreso</h1>
          <p className="subtitulo">El proveedor no autorizó el inicio de sesión o el enlace venció.</p>
          <Alerta>{error}</Alerta>
          <Link className="btn btn-primario btn-lg btn-bloque" to="/login" replace>Volver a intentarlo</Link>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <Spinner grande />
          <h1 style={{ marginTop: 22 }}>Completando el ingreso…</h1>
          <p className="subtitulo">Validamos su cuenta de forma segura.</p>
        </div>
      )}
    </AuthLayout>
  );
}
