import { Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

/**
 * Volver sin depender del botón del navegador: si hay historial dentro de la app
 * (React Router guarda el índice en history.state.idx) retrocede; si se entró
 * directamente por URL, va a la ruta padre. No altera ni bloquea el historial.
 */
export function useVolver(rutaPadre = '/panel') {
  const navegar = useNavigate();
  return () => {
    const idx = window.history.state?.idx;
    if (typeof idx === 'number' && idx > 0) navegar(-1);
    else navegar(rutaPadre);
  };
}

export function Migas({ items }) {
  return (
    <nav aria-label="Ruta de navegación">
      <ol className="migas">
        {items.map((m, i) => (
          <Fragment key={`${m.texto}-${i}`}>
            <li>
              {m.a && i < items.length - 1
                ? <Link to={m.a}>{m.texto}</Link>
                : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{m.texto}</span>}
            </li>
            {i < items.length - 1 && <li aria-hidden="true" className="sep"><ChevronRight size={13} /></li>}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/** Encabezado estándar de cada pantalla del panel: volver, inicio, migas, título y acciones. */
export function EncabezadoPagina({ titulo, descripcion, migas, acciones, rutaPadre, sinVolver }) {
  const volver = useVolver(rutaPadre);
  return (
    <>
      <div className="nav-interna">
        {!sinVolver && <button className="btn-icono con-borde" onClick={volver} aria-label="Volver" title="Volver"><ArrowLeft size={17} /></button>}
        <Link to="/panel" className="btn-icono con-borde" aria-label="Ir al inicio del panel" title="Inicio"><Home size={16} /></Link>
        {migas && <Migas items={[{ texto: 'Inicio', a: '/panel' }, ...migas]} />}
      </div>
      <header className="encabezado-pagina">
        <div>
          <h1>{titulo}</h1>
          {descripcion && <p className="descripcion">{descripcion}</p>}
        </div>
        {acciones && <div className="encabezado-acciones">{acciones}</div>}
      </header>
    </>
  );
}

/** Indicador de pasos para flujos secuenciales (recuperación de contraseña). */
export function Pasos({ pasos, actual }) {
  return (
    <ol className="pasos" aria-label={`Paso ${actual + 1} de ${pasos.length}`}>
      {pasos.map((p, i) => (
        <li key={p} className={`paso${i === actual ? ' activo' : ''}${i < actual ? ' hecho' : ''}`} aria-current={i === actual ? 'step' : undefined}>
          <span className="paso-num">{i < actual ? '✓' : i + 1}</span>
          <span className="paso-etiqueta">{p}</span>
          {i < pasos.length - 1 && <span className="paso-linea" />}
        </li>
      ))}
    </ol>
  );
}
