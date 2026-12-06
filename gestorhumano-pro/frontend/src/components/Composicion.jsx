import { FileText, KeyRound, Users } from 'lucide-react';
import { Isotipo } from './Logo';

/**
 * Composición visual del sistema: el núcleo GestorHumano conectado a sus tres
 * microservicios reales (autenticación, gestión y reportes). Es ilustrativa: no muestra cifras.
 */
export default function Composicion() {
  return (
    <div className="orbe" aria-hidden="true">
      <span className="orbe-anillo" />
      <span className="orbe-anillo" />
      <span className="orbe-anillo" />
      <svg className="orbe-lineas" viewBox="0 0 520 520">
        <defs>
          <linearGradient id="grad-linea" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#00CFFF" stopOpacity="0.9" />
            <stop offset="1" stopColor="#A855F7" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path d="M260 92 L260 186" />
        <path d="M118 392 L206 314" />
        <path d="M402 392 L314 314" />
      </svg>
      <div className="orbe-nucleo"><Isotipo tamano={80} /></div>
      <div className="orbe-nodo n1"><span className="icono-neon sm"><KeyRound size={16} /></span><div><strong>Autenticación</strong><span>Correo · Google · Facebook</span></div></div>
      <div className="orbe-nodo n2"><span className="icono-neon sm violeta"><Users size={16} /></span><div><strong>Gestión</strong><span>Personas y contactos</span></div></div>
      <div className="orbe-nodo n3"><span className="icono-neon sm verde"><FileText size={16} /></span><div><strong>Reportes</strong><span>PDF al instante</span></div></div>
    </div>
  );
}
