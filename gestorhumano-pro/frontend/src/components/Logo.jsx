import { useId } from 'react';
import { Link } from 'react-router-dom';

/** Isotipo de GestorHumano PRO: una "G" neón que termina en un nodo (la persona dentro del sistema). */
export function Isotipo({ tamano = 40 }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${id}`} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00CFFF" />
          <stop offset="0.5" stopColor="#0066FF" />
          <stop offset="1" stopColor="#A855F7" />
        </linearGradient>
        <filter id={`f-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter={`url(#f-${id})`}>
        <path d="M34.5 13.5A14 14 0 1 0 38 28H25" stroke={`url(#g-${id})`} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="25" cy="28" r="3.6" fill="#00CFFF" />
        <circle cx="36.5" cy="9.5" r="3.2" fill="#A855F7" />
      </g>
    </svg>
  );
}

export default function Logo({ a = '/', lema = true, tamano = 40 }) {
  return (
    <Link to={a} className="marca" aria-label="GestorHumano PRO, ir al inicio">
      <Isotipo tamano={tamano} />
      <span className="marca-texto">
        <span className="marca-nombre">GestorHumano <span className="marca-pro">PRO</span></span>
        {lema && <span className="marca-lema">Personas · Contacto · Reportes</span>}
      </span>
    </Link>
  );
}
