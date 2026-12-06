import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Eye, EyeOff, Info, Inbox, Lock, X } from 'lucide-react';

/* ---------- Básicos ---------- */
export function Spinner({ grande, etiqueta = 'Cargando' }) {
  return <span className={`spinner${grande ? ' grande' : ''}`} role="status" aria-label={etiqueta} />;
}

export function Boton({ cargando, children, variante = 'primario', tamano, bloque, className = '', type = 'button', ...props }) {
  const clases = ['btn', `btn-${variante}`, tamano && `btn-${tamano}`, bloque && 'btn-bloque', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={clases} disabled={cargando || props.disabled} aria-busy={cargando || undefined} {...props}>
      {cargando && <Spinner />}
      {children}
    </button>
  );
}

export function Campo({ etiqueta, error, ayuda, obligatorio, id, children }) {
  return (
    <div className="campo">
      {etiqueta && <label htmlFor={id}>{etiqueta}{obligatorio && <span className="obligatorio" aria-hidden="true">*</span>}</label>}
      {children}
      {error
        ? <span className="error-campo" id={id ? `${id}-error` : undefined} role="alert"><AlertCircle size={13} />{error}</span>
        : ayuda ? <span className="ayuda">{ayuda}</span> : null}
    </div>
  );
}

/** Input con icono opcional, estado de error y atributos de accesibilidad. */
export function Entrada({ id, icono: Icono, error, className = '', ...props }) {
  const input = (
    <input id={id} className={`input${error ? ' invalido' : ''} ${className}`} aria-invalid={Boolean(error) || undefined}
      aria-describedby={error ? `${id}-error` : undefined} {...props} />
  );
  return Icono ? <div className="input-icono"><Icono size={17} />{input}</div> : input;
}

export function EntradaPassword({ id, error, valor, onCambio, autoComplete = 'current-password', placeholder = '••••••••', ...props }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="input-icono con-accion">
      <Lock size={17} />
      <input id={id} className={`input${error ? ' invalido' : ''}`} type={ver ? 'text' : 'password'} value={valor}
        onChange={(e) => onCambio(e.target.value)} autoComplete={autoComplete} placeholder={placeholder}
        aria-invalid={Boolean(error) || undefined} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      <button type="button" className="btn-icono" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
        {ver ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}

const ICONOS_ALERTA = { error: AlertCircle, exito: CheckCircle2, info: Info, aviso: AlertTriangle };
export function Alerta({ tipo = 'error', children }) {
  if (!children) return null;
  const Icono = ICONOS_ALERTA[tipo];
  return (
    <div className={`alerta alerta-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono size={17} />
      <div>{children}</div>
    </div>
  );
}

export function Insignia({ tipo, punto, children }) {
  return <span className={`insignia${tipo ? ` ${tipo}` : ''}`}>{punto && <i className="punto" />}{children}</span>;
}

export function Tarjeta({ titulo, icono: Icono, accion, children, className = '', cuerpo = true, ...props }) {
  return (
    <section className={`tarjeta ${className}`} {...props}>
      {titulo && (
        <header className="tarjeta-cabecera">
          <h3>{Icono && <Icono size={18} />}{titulo}</h3>
          {accion}
        </header>
      )}
      {cuerpo ? <div className="tarjeta-cuerpo">{children}</div> : children}
    </section>
  );
}

export function Vacio({ icono: Icono = Inbox, titulo, texto, accion }) {
  return (
    <div className="vacio">
      <div className="vacio-icono"><Icono size={34} strokeWidth={1.6} /></div>
      <h3>{titulo}</h3>
      {texto && <p>{texto}</p>}
      {accion}
    </div>
  );
}

export function Esqueleto({ ancho = '100%', alto = 14, radio, style }) {
  return <div className="esqueleto" style={{ width: ancho, height: alto, borderRadius: radio, ...style }} aria-hidden="true" />;
}

export function EsqueletoTabla({ filas = 6 }) {
  return (
    <div role="status" aria-label="Cargando registros">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="esqueleto-fila">
          <Esqueleto ancho={38} alto={38} radio={12} />
          <div style={{ flex: 1, display: 'grid', gap: 8 }}><Esqueleto ancho="38%" /><Esqueleto ancho="22%" alto={10} /></div>
          <Esqueleto ancho={90} alto={24} radio={99} />
        </div>
      ))}
    </div>
  );
}

export const iniciales = (nombre = '') => nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
export function Avatar({ nombre, tamano, redondo }) {
  return <span className={`avatar${tamano ? ` ${tamano}` : ''}${redondo ? ' redondo' : ''}`} aria-hidden="true">{iniciales(nombre)}</span>;
}

/* ---------- Modal accesible ---------- */
export function Modal({ titulo, descripcion, onCerrar, children, pie, tamano }) {
  const ref = useRef(null);
  useEffect(() => {
    const previo = document.activeElement;
    const primero = ref.current?.querySelector('input, select, textarea, button:not([aria-label="Cerrar"])');
    primero?.focus();
    const alPulsar = (e) => { if (e.key === 'Escape') onCerrar(); };
    window.addEventListener('keydown', alPulsar);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', alPulsar); document.body.style.overflow = ''; previo?.focus?.(); };
  }, [onCerrar]);
  return (
    <div className="capa" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={ref} className={`modal${tamano ? ` ${tamano}` : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <div className="modal-cabecera">
          <div><h3 id="modal-titulo">{titulo}</h3>{descripcion && <p>{descripcion}</p>}</div>
          <button className="btn-icono" onClick={onCerrar} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="modal-cuerpo">{children}</div>
        {pie && <div className="modal-pie">{pie}</div>}
      </div>
    </div>
  );
}

export function Confirmar({ titulo, mensaje, textoConfirmar = 'Eliminar', onConfirmar, onCerrar }) {
  const [cargando, setCargando] = useState(false);
  const confirmar = async () => {
    setCargando(true);
    try { await onConfirmar(); onCerrar(); } catch { setCargando(false); }
  };
  return (
    <Modal titulo={titulo} onCerrar={onCerrar} tamano="sm"
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton variante="peligro" cargando={cargando} onClick={confirmar}>{textoConfirmar}</Boton></>}>
      <div className="modal-peligro-icono"><AlertTriangle size={24} /></div>
      <p style={{ color: 'var(--texto-2)', lineHeight: 1.6 }}>{mensaje}</p>
    </Modal>
  );
}

/* ---------- Toasts ---------- */
const AvisosContext = createContext(() => {});
const ICONOS_TOAST = { exito: CheckCircle2, error: AlertCircle, info: Info };
const DURACION = 4500;

export function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const quitar = useCallback((id) => setAvisos((a) => a.filter((x) => x.id !== id)), []);
  const avisar = useCallback((texto, tipo = 'exito', titulo) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setAvisos((a) => [...a.slice(-3), { id, texto, tipo, titulo }]);
    setTimeout(() => quitar(id), DURACION);
  }, [quitar]);
  return (
    <AvisosContext.Provider value={avisar}>
      {children}
      <div className="toasts" aria-live="polite" aria-atomic="false">
        {avisos.map((a) => {
          const Icono = ICONOS_TOAST[a.tipo] || Info;
          return (
            <div key={a.id} className={`toast ${a.tipo}`} role={a.tipo === 'error' ? 'alert' : 'status'}>
              <Icono size={18} />
              <div className="toast-texto">{a.titulo && <div className="toast-titulo">{a.titulo}</div>}{a.texto}</div>
              <button className="btn-icono" style={{ width: 26, height: 26 }} onClick={() => quitar(a.id)} aria-label="Cerrar aviso"><X size={14} /></button>
              <span className="toast-progreso" style={{ animationDuration: `${DURACION}ms` }} />
            </div>
          );
        })}
      </div>
    </AvisosContext.Provider>
  );
}
export const useAvisos = () => useContext(AvisosContext);

/* ---------- Medidor de seguridad de contraseña ---------- */
const REGLAS = [
  { prueba: (v) => v.length >= 8, texto: 'Mínimo 8 caracteres' },
  { prueba: (v) => /[A-Z]/.test(v), texto: 'Una mayúscula' },
  { prueba: (v) => /[a-z]/.test(v), texto: 'Una minúscula' },
  { prueba: (v) => /\d/.test(v), texto: 'Un número' },
];
export const passwordValida = (v) => REGLAS.every((r) => r.prueba(v));
export function MedidorPassword({ valor }) {
  const cumplidas = REGLAS.filter((r) => r.prueba(valor)).length + (valor.length >= 12 && /[^A-Za-z0-9]/.test(valor) ? 1 : 0);
  const nivel = Math.min(4, valor ? Math.max(1, cumplidas - (cumplidas > 4 ? 1 : 0)) : 0);
  const niveles = [
    { texto: 'Sin contraseña', color: 'transparent' },
    { texto: 'Débil', color: '#FF4D6D' },
    { texto: 'Regular', color: '#FFB547' },
    { texto: 'Buena', color: '#00CFFF' },
    { texto: cumplidas > 4 ? 'Excelente' : 'Segura', color: '#00E5A0' },
  ];
  return (
    <div className="medidor" aria-live="polite">
      <div className="medidor-barras" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => <i key={n} style={{ background: n <= nivel ? niveles[nivel].color : undefined, boxShadow: n <= nivel ? `0 0 8px ${niveles[nivel].color}` : undefined }} />)}
      </div>
      <div className="medidor-texto"><span>Seguridad de la contraseña</span><strong style={{ color: niveles[nivel].color === 'transparent' ? undefined : niveles[nivel].color }}>{niveles[nivel].texto}</strong></div>
      <ul className="medidor-reglas">
        {REGLAS.map((r) => <li key={r.texto} className={r.prueba(valor) ? 'ok' : ''}><CheckCircle2 size={12} />{r.texto}</li>)}
      </ul>
    </div>
  );
}

/* ---------- Iconos de marca para OAuth ---------- */
export const IconoGoogle = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);
export const IconoFacebook = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
    <path fill="#fff" d="m16.7 15.5.5-3.5h-3.4V9.8c0-1 .5-1.9 2-1.9h1.5v-3s-1.4-.2-2.7-.2c-2.7 0-4.5 1.6-4.5 4.7V12h-3v3.5h3v8.4a12 12 0 0 0 3.7 0v-8.4h2.9z" />
  </svg>
);
