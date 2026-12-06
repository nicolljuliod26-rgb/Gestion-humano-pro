import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { useVolver } from '../components/Navegacion';
import { useAuth } from '../context/AuthContext';

export default function NoEncontrada() {
  const { pathname } = useLocation();
  const { cuenta } = useAuth();
  const volver = useVolver(cuenta ? '/panel' : '/');
  return (
    <div className="pagina-error">
      <div>
        <div className="codigo texto-neon">404</div>
        <h1 style={{ marginTop: 10 }}>Página no encontrada</h1>
        <p className="tenue" style={{ margin: '10px auto 26px', maxWidth: 420 }}>La ruta <span className="mono">{pathname}</span> no existe en GestorHumano PRO.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn btn-secundario" onClick={volver}><ArrowLeft size={16} />Volver</button>
          <Link className="btn btn-primario" to={cuenta ? '/panel' : '/'}><Home size={16} />Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}
