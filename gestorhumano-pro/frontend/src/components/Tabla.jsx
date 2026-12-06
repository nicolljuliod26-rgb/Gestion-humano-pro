import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function usePaginacion(lista, porPagina = 8) {
  const [pagina, setPagina] = useState(1);
  const total = Math.max(1, Math.ceil(lista.length / porPagina));
  useEffect(() => { if (pagina > total) setPagina(total); }, [pagina, total]);
  const visibles = useMemo(() => lista.slice((pagina - 1) * porPagina, pagina * porPagina), [lista, pagina, porPagina]);
  return { pagina, setPagina, total, visibles, desde: lista.length ? (pagina - 1) * porPagina + 1 : 0, hasta: Math.min(pagina * porPagina, lista.length) };
}

export function Paginacion({ pagina, total, setPagina, cantidad, desde, hasta }) {
  const numeros = Array.from({ length: total }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === total || Math.abs(n - pagina) <= 1);
  return (
    <nav className="paginacion" aria-label="Paginación">
      <span>Mostrando {desde}–{hasta} de {cantidad} {cantidad === 1 ? 'registro' : 'registros'}</span>
      <div className="paginacion-botones">
        <button className="btn-icono con-borde" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button>
        {numeros.map((n, i) => (
          <span key={n} style={{ display: 'contents' }}>
            {i > 0 && n - numeros[i - 1] > 1 && <span className="tenue">…</span>}
            <button className={`paginacion-num${n === pagina ? ' activo' : ''}`} onClick={() => setPagina(n)} aria-current={n === pagina ? 'page' : undefined} aria-label={`Página ${n}`}>{n}</button>
          </span>
        ))}
        <button className="btn-icono con-borde" disabled={pagina >= total} onClick={() => setPagina(pagina + 1)} aria-label="Página siguiente"><ChevronRight size={16} /></button>
      </div>
    </nav>
  );
}

/** Fecha relativa en español ("hace 5 min"). */
export function haceCuanto(fecha) {
  const seg = Math.round((Date.now() - new Date(fecha).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  if (seg < 60) return 'hace un momento';
  if (seg < 3600) return rtf.format(-Math.round(seg / 60), 'minute');
  if (seg < 86400) return rtf.format(-Math.round(seg / 3600), 'hour');
  if (seg < 2592000) return rtf.format(-Math.round(seg / 86400), 'day');
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' }).format(new Date(fecha));
}

export const fechaLarga = (aaaaMmDd) => {
  if (!aaaaMmDd) return '';
  const [a, m, d] = aaaaMmDd.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(a, m - 1, d)));
};
