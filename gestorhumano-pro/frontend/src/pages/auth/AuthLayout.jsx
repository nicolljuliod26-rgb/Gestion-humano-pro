import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Lock, ShieldCheck } from 'lucide-react';
import Logo from '../../components/Logo';
import Composicion from '../../components/Composicion';
import { authApi } from '../../services/api';
import { IconoFacebook, IconoGoogle } from '../../components/ui';

export default function AuthLayout({ children, volverA = '/', textoVolver = 'Volver al inicio' }) {
  return (
    <div className="auth">
      <aside className="auth-visual">
        <Logo />
        <div>
          <Composicion />
          <h2 style={{ marginTop: 28 }}>La gestión de su personal, <span className="texto-neon">segura y en un solo lugar.</span></h2>
          <p className="lead">Personas, teléfonos, redes y perfiles sociales administrados desde la web o el móvil, con reportes PDF generados por el backend.</p>
          <div className="auth-puntos">
            <div className="auth-punto"><span className="icono-neon sm"><ShieldCheck size={16} /></span>Correo verificado, Google o Facebook (OAuth 2.0)</div>
            <div className="auth-punto"><span className="icono-neon sm violeta"><Lock size={16} /></span>Sesiones con JWT firmado y contraseñas con hash</div>
            <div className="auth-punto"><span className="icono-neon sm verde"><FileText size={16} /></span>Reportes con los datos reales del sistema</div>
          </div>
        </div>
        <small className="tenue">© {new Date().getFullYear()} GestorHumano PRO · SENA ADSO</small>
      </aside>
      <main className="auth-formulario">
        <div className="auth-formulario-barra">
          <Link to={volverA} className="btn btn-fantasma btn-sm"><ArrowLeft size={16} />{textoVolver}</Link>
        </div>
        <div className="auth-centro">
          <div className="auth-caja">
            <div className="logo-movil"><Logo /></div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

/** Botones OAuth: navegan al backend, que redirige al proveedor (Authorization Code). */
export function BotonesProveedores({ verbo = 'Continuar' }) {
  return (
    <>
      <div className="separador">o continúe con</div>
      <div className="auth-proveedores">
        <a className="btn btn-proveedor" href={authApi.urlOAuth('google')}><IconoGoogle />{verbo === 'Continuar' ? 'Google' : `${verbo} con Google`}</a>
        <a className="btn btn-proveedor" href={authApi.urlOAuth('facebook')}><IconoFacebook />{verbo === 'Continuar' ? 'Facebook' : `${verbo} con Facebook`}</a>
      </div>
    </>
  );
}
