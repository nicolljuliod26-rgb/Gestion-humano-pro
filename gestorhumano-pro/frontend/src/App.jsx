import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import Landing from './pages/Landing';
import NoEncontrada from './pages/NoEncontrada';
import Login from './pages/auth/Login';
import Registro from './pages/auth/Registro';
import Verificar from './pages/auth/Verificar';
import Recuperar from './pages/auth/Recuperar';
import OAuthResultado from './pages/auth/OAuthResultado';
import Inicio from './pages/panel/Inicio';
import Perfil from './pages/panel/Perfil';
import ListaPersonas from './pages/panel/personas/ListaPersonas';
import DetallePersona from './pages/panel/personas/DetallePersona';
import FormularioPersona from './pages/panel/personas/FormularioPersona';
import Telefonos from './pages/panel/Telefonos';
import RedesSociales from './pages/panel/RedesSociales';
import PerfilesSociales from './pages/panel/PerfilesSociales';
import Reportes from './pages/panel/Reportes';
import Configuracion from './pages/panel/Configuracion';

function PantallaCarga() {
  return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><Spinner grande etiqueta="Recuperando la sesión" /></div>;
}

/** Rutas privadas: mientras se recupera la sesión muestra carga (nunca una pantalla a medias). */
function Privada({ children }) {
  const { cuenta, cargando } = useAuth();
  const { pathname } = useLocation();
  if (cargando) return <PantallaCarga />;
  if (!cuenta) return <Navigate to="/login" replace state={{ desde: pathname }} />;
  return children;
}

/** Rutas públicas de autenticación: con sesión válida llevan directo al panel. */
function SoloPublica({ children }) {
  const { cuenta, cargando } = useAuth();
  if (cargando) return <PantallaCarga />;
  if (cuenta) return <Navigate to="/panel" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SoloPublica><Landing /></SoloPublica>} />
      <Route path="/login" element={<SoloPublica><Login /></SoloPublica>} />
      <Route path="/registro" element={<SoloPublica><Registro /></SoloPublica>} />
      <Route path="/verificar" element={<SoloPublica><Verificar /></SoloPublica>} />
      <Route path="/recuperar" element={<SoloPublica><Recuperar /></SoloPublica>} />
      <Route path="/oauth/resultado" element={<OAuthResultado />} />

      <Route path="/panel" element={<Privada><Layout /></Privada>}>
        <Route index element={<Inicio />} />
        <Route path="perfil" element={<Perfil />} />
        <Route path="personas" element={<ListaPersonas />} />
        <Route path="personas/nueva" element={<FormularioPersona />} />
        <Route path="personas/:id" element={<DetallePersona />} />
        <Route path="personas/:id/editar" element={<FormularioPersona />} />
        <Route path="telefonos" element={<Telefonos />} />
        <Route path="redes-sociales" element={<RedesSociales />} />
        <Route path="perfiles-sociales" element={<PerfilesSociales />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="configuracion" element={<Configuracion />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  );
}
