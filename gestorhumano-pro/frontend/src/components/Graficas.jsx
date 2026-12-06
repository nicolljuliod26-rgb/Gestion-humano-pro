import { useId, useMemo, useState } from 'react';

/**
 * Gráficas propias en SVG/HTML (sin dependencias). Siguen las reglas de visualización:
 * un solo eje, marcas delgadas, tooltip al pasar el mouse, leyenda + etiquetas directas
 * (la identidad nunca depende solo del color) y una tabla accesible con los datos.
 * Paleta categórica validada: --serie-1..4.
 */
export const SERIES = ['var(--serie-1)', 'var(--serie-2)', 'var(--serie-3)', 'var(--serie-4)'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const etiquetaMes = (aaaaMm) => { const [a, m] = aaaaMm.split('-'); return `${MESES[Number(m) - 1]} ${a.slice(2)}`; };

function TablaDatos({ titulo, filas, columnas = ['Categoría', 'Total'] }) {
  return (
    <details className="ver-tabla">
      <summary>Ver datos en tabla</summary>
      <table>
        <caption className="sr-only">{titulo}</caption>
        <thead><tr><th>{columnas[0]}</th><th>{columnas[1]}</th></tr></thead>
        <tbody>{filas.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody>
      </table>
    </details>
  );
}

/** Área con línea para una serie temporal (registros por mes). Una sola serie: sin leyenda, el título la nombra. */
export function AreaTemporal({ datos, alto = 210, titulo = 'Personas registradas por mes' }) {
  const id = useId().replace(/:/g, '');
  const [hover, setHover] = useState(null);
  const ancho = 640;
  const m = { arriba: 16, derecha: 12, abajo: 28, izquierda: 32 };
  const max = Math.max(1, ...datos.map((d) => d.total));
  const techo = Math.max(2, Math.ceil(max * 1.15));
  const x = (i) => m.izquierda + (i * (ancho - m.izquierda - m.derecha)) / Math.max(1, datos.length - 1);
  const y = (v) => alto - m.abajo - (v / techo) * (alto - m.arriba - m.abajo);
  const puntos = datos.map((d, i) => [x(i), y(d.total)]);
  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const area = `${linea} L${x(datos.length - 1)},${alto - m.abajo} L${x(0)},${alto - m.abajo} Z`;
  const marcas = [0, Math.round(techo / 2), techo];

  return (
    <div className="grafica" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" role="img" aria-label={`${titulo}: ${datos.map((d) => `${etiquetaMes(d.mes)} ${d.total}`).join(', ')}`}>
        <defs>
          <linearGradient id={`area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00A6D6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7200FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`linea-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00CFFF" /><stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
          <filter id={`brillo-${id}`}><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {marcas.map((v) => (
          <g key={v}>
            <line className="rejilla" x1={m.izquierda} x2={ancho - m.derecha} y1={y(v)} y2={y(v)} />
            <text className="eje" x={m.izquierda - 8} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <path d={area} fill={`url(#area-${id})`} />
        <path d={linea} fill="none" stroke={`url(#linea-${id})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" filter={`url(#brillo-${id})`} />
        {datos.map((d, i) => (
          <text key={d.mes} className="eje" x={x(i)} y={alto - 8} textAnchor="middle">{etiquetaMes(d.mes)}</text>
        ))}
        {hover !== null && (
          <g>
            <line x1={puntos[hover][0]} x2={puntos[hover][0]} y1={m.arriba} y2={alto - m.abajo} stroke="rgba(0,207,255,.35)" strokeDasharray="3 4" />
            <circle cx={puntos[hover][0]} cy={puntos[hover][1]} r="5" fill="#00CFFF" stroke="#0E1328" strokeWidth="2" />
          </g>
        )}
        {/* Zonas de detección más grandes que la marca */}
        {datos.map((d, i) => (
          <rect key={`h-${d.mes}`} x={x(i) - (ancho / datos.length) / 2} y={0} width={ancho / datos.length} height={alto} fill="transparent"
            onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={-1} />
        ))}
      </svg>
      {hover !== null && (
        <div className="grafica-tooltip" style={{ left: `${(puntos[hover][0] / ancho) * 100}%`, top: `${(puntos[hover][1] / alto) * 100}%` }}>
          <strong>{datos[hover].total} {datos[hover].total === 1 ? 'persona' : 'personas'}</strong>
          <span>registradas en {etiquetaMes(datos[hover].mes)}</span>
        </div>
      )}
      <TablaDatos titulo={titulo} columnas={['Mes', 'Personas']} filas={datos.map((d) => [etiquetaMes(d.mes), d.total])} />
    </div>
  );
}

/** Barras horizontales para magnitudes de una sola serie (ciudades, rangos de edad, perfiles por red). */
export function BarrasHorizontales({ datos, titulo, unidad = '' }) {
  const max = Math.max(1, ...datos.map((d) => d.valor));
  return (
    <div>
      <div className="barras-h" role="list" aria-label={titulo}>
        {datos.map((d, i) => (
          <div key={d.etiqueta} className="barra-h" role="listitem" title={`${d.etiqueta}: ${d.valor}${unidad}`}>
            <span className="barra-h-etiqueta">{d.etiqueta}</span>
            <span className="barra-h-pista"><span className="barra-h-relleno" style={{ display: 'block', width: `${(d.valor / max) * 100}%`, animationDelay: `${i * 70}ms` }} /></span>
            <span className="barra-h-valor">{d.valor}</span>
          </div>
        ))}
      </div>
      <TablaDatos titulo={titulo} filas={datos.map((d) => [d.etiqueta, d.valor])} />
    </div>
  );
}

/** Barra segmentada (parte de un todo, máx. 4 categorías) con leyenda y valores directos. */
export function BarraSegmentada({ datos, titulo }) {
  const total = datos.reduce((a, d) => a + d.valor, 0);
  const [hover, setHover] = useState(null);
  const conColor = useMemo(() => datos.map((d, i) => ({ ...d, color: SERIES[i % SERIES.length] })), [datos]);
  if (!total) return null;
  return (
    <div>
      <div className="segmentada" role="img" aria-label={`${titulo}: ${datos.map((d) => `${d.etiqueta} ${d.valor}`).join(', ')}`}>
        {conColor.filter((d) => d.valor).map((d, i) => (
          <div key={d.etiqueta} title={`${d.etiqueta}: ${d.valor}`} onMouseEnter={() => setHover(d.etiqueta)} onMouseLeave={() => setHover(null)}
            style={{ width: `${(d.valor / total) * 100}%`, background: d.color, boxShadow: `0 0 12px ${d.color}`, animationDelay: `${i * 90}ms`, opacity: hover && hover !== d.etiqueta ? 0.45 : 1 }} />
        ))}
      </div>
      <ul className="leyenda">
        {conColor.map((d) => (
          <li key={d.etiqueta} style={{ opacity: hover && hover !== d.etiqueta ? 0.55 : 1 }}>
            <span className="muestra" style={{ background: d.color }} />
            <span>{d.etiqueta}{d.detalle && <span className="tenue" style={{ fontSize: 12 }}> · {d.detalle}</span>}</span>
            <span className="valor">{d.valor}</span>
            <span className="porcentaje">{Math.round((d.valor / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
