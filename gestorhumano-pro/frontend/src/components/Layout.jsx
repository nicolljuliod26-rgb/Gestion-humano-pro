import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarClock, FileText, LayoutDashboard, LogOut, Menu, Phone, Search, Settings, Share2, ShieldCheck, UserCircle2, Users, Link2, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { estadoServicios, gestionApi } from '../services/api';
import Logo from './Logo';
import { Avatar, Insignia } from './ui';

export const NAVEGACION = [
  { titulo: 'General', enlaces: [
    { a: '/panel', texto: 'Inicio', icono: LayoutDashboard, fin: true },
    { a: '/panel/perfil', texto: 'Mi perfil', icono: UserCircle2 },
  ] },
  { titulo: 'Gestión de personal', enlaces: [
    { a: '/panel/personas', texto: 'Personas', icono: Users },
    { a: '/panel/telefonos', texto: 'Teléfonos', icono: Phone },
    { a: '/panel/redes-sociales', texto: 'Redes sociales', icono: Share2 },
    { a: '/panel/perfiles-sociales', texto: 'Perfiles sociales', icono: Link2 },
  ] },
  { titulo: 'Informes y sistema', enlaces: [
    { a: '/panel/reportes', texto: 'Reportes', icono: FileText },
    { a: '/panel/configuracion', texto: 'Configuración', icono: Settings },
  ] },
];
const MODULOS = NAVEGACION.flatMap((g) => g.enlaces);

function Reloj() {
  const [ahora, setAhora] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setAhora(new Date()), 30_000); return () => clearInterval(t); }, []);
  const texto = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(ahora);
  return <div className="reloj"><CalendarClock size={16} /><span style={{ textTransform: 'capitalize' }}>{texto}</span></div>;
}

/** Buscador global: personas (datos reales de srv-gestion) y módulos. Atajo Ctrl/Cmd + K. */
function BuscadorGlobal() {
  const navegar = useNavigate();
  const [q, setQ] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [personas, setPersonas] = useState(null);
  const [indice, setIndice] = useState(0);
  const ref = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    const atajo = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); } };
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    window.addEventListener('keydown', atajo);
    document.addEventListener('mousedown', fuera);
    return () => { window.removeEventListener('keydown', atajo); document.removeEventListener('mousedown', fuera); };
  }, []);

  const cargar = () => { if (!personas) gestionApi.personas().then(setPersonas).catch(() => setPersonas([])); };
  const termino = q.trim().toLowerCase();
  const resultados = termino ? [
    ...(personas || []).filter((p) => `${p.nombreCompleto} ${p.ciudad}`.toLowerCase().includes(termino)).slice(0, 6)
      .map((p) => ({ tipo: 'Personas', id: `p${p.id}`, texto: p.nombreCompleto, sub: p.ciudad, a: `/panel/personas/${p.id}`, nombre: p.nombreCompleto })),
    ...MODULOS.filter((m) => m.texto.toLowerCase().includes(termino)).map((m) => ({ tipo: 'Módulos', id: m.a, texto: m.texto, a: m.a, icono: m.icono })),
  ] : [];

  const ir = (r) => { navegar(r.a); setQ(''); setAbierto(false); input.current?.blur(); };
  const alTeclear = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndice((i) => Math.min(i + 1, resultados.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIndice((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && resultados[indice]) ir(resultados[indice]);
    if (e.key === 'Escape') { setAbierto(false); input.current?.blur(); }
  };

  return (
    <div className="buscador-global" ref={ref} role="search">
      <div className="input-icono">
        <Search size={17} />
        <input ref={input} className="input" placeholder="Buscar personas o módulos…" value={q} aria-label="Buscar personas o módulos"
          aria-expanded={abierto && Boolean(termino)} aria-controls="resultados-busqueda" role="combobox" aria-autocomplete="list"
          onFocus={() => { cargar(); setAbierto(true); }} onChange={(e) => { setQ(e.target.value); setIndice(0); setAbierto(true); }} onKeyDown={alTeclear} />
      </div>
      <span className="kbd">Ctrl + K</span>
      {abierto && termino && (
        <div className="desplegable buscador-resultados" id="resultados-busqueda" role="listbox">
          {!personas && <div className="vacio-busqueda">Buscando…</div>}
          {personas && !resultados.length && <div className="vacio-busqueda">Sin resultados para “{q}”</div>}
          {['Personas', 'Módulos'].map((grupo) => {
            const items = resultados.filter((r) => r.tipo === grupo);
            if (!items.length) return null;
            return (
              <div key={grupo}>
                <div className="grupo">{grupo}</div>
                {items.map((r) => {
                  const pos = resultados.indexOf(r);
                  const Icono = r.icono;
                  return (
                    <button key={r.id} role="option" aria-selected={pos === indice} className={`desplegable-item${pos === indice ? ' activo' : ''}`}
                      onMouseEnter={() => setIndice(pos)} onClick={() => ir(r)}>
                      {Icono ? <Icono size={16} /> : <Avatar nombre={r.nombre} tamano="sm" />}
                      <span style={{ flex: 1 }}>{r.texto}{r.sub && <span className="tenue" style={{ fontSize: 12 }}> · {r.sub}</span>}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MenuPerfil({ onSalir }) {
  const { cuenta } = useAuth();
  const navegar = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    const esc = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); window.removeEventListener('keydown', esc); };
  }, []);
  const ir = (a) => { setAbierto(false); navegar(a); };
  return (
    <div style={{ position: 'relative' }} ref={ref}>
      <button className="perfil-boton" onClick={() => setAbierto(!abierto)} aria-haspopup="menu" aria-expanded={abierto}>
        <Avatar nombre={cuenta?.nombre} redondo />
        <span className="perfil-texto">
          <span className="perfil-nombre" style={{ display: 'block' }}>{cuenta?.nombre}</span>
          <span className="perfil-correo" style={{ display: 'block' }}>{cuenta?.correo}</span>
        </span>
      </button>
      {abierto && (
        <div className="desplegable menu-perfil" role="menu">
          <div className="menu-perfil-cabecera">
            <Avatar nombre={cuenta?.nombre} redondo />
            <div style={{ minWidth: 0 }}>
              <div className="perfil-nombre">{cuenta?.nombre}</div>
              <div className="perfil-correo">{cuenta?.correo}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {(cuenta?.metodos || []).map((m) => <Insignia key={m} tipo="violeta">{m}</Insignia>)}
              </div>
            </div>
          </div>
          <hr />
          <button role="menuitem" className="desplegable-item" onClick={() => ir('/panel/perfil')}><UserCircle2 size={17} />Mi perfil</button>
          <button role="menuitem" className="desplegable-item" onClick={() => ir('/panel/configuracion')}><Settings size={17} />Configuración</button>
          <hr />
          <button role="menuitem" className="desplegable-item peligro" onClick={() => { setAbierto(false); onSalir(); }}><LogOut size={17} />Cerrar sesión</button>
        </div>
      )}
    </div>
  );
}

function EstadoSistema() {
  const [estado, setEstado] = useState(null);
  useEffect(() => { let vivo = true; estadoServicios().then((e) => vivo && setEstado(e)); return () => { vivo = false; }; }, []);
  const activos = estado?.filter((s) => s.ok).length;
  return (
    <div className="lateral-pie">
      <div className="titulo"><ShieldCheck size={16} color="var(--cian)" />Microservicios</div>
      <p>{!estado ? 'Comprobando servicios…' : `${activos} de 3 servicios activos`}</p>
      <div className="estado-servicios" aria-hidden="true">
        {(estado || [{}, {}, {}]).map((s, i) => <span key={s.clave || i} className={estado ? (s.ok ? 'ok' : 'mal') : ''} title={s.nombre} />)}
      </div>
    </div>
  );
}

export default function Layout() {
  const { cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [lateral, setLateral] = useState(false);

  useEffect(() => { setLateral(false); window.scrollTo({ top: 0 }); }, [ubicacion.pathname]);
  const salir = useCallback(() => { cerrarSesion('manual'); navegar('/login', { replace: true }); }, [cerrarSesion, navegar]);

  return (
    <div className="app">
      <aside className={`lateral${lateral ? ' abierto' : ''}`} aria-label="Menú principal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo a="/panel" />
          {lateral && <button className="btn-icono" onClick={() => setLateral(false)} aria-label="Cerrar menú"><X size={18} /></button>}
        </div>
        {NAVEGACION.map((g) => (
          <nav key={g.titulo} className="nav-grupo" aria-label={g.titulo}>
            <div className="nav-titulo">{g.titulo}</div>
            {g.enlaces.map(({ a, texto, icono: Icono, fin }) => (
              <NavLink key={a} to={a} end={fin} className={({ isActive }) => `nav-enlace${isActive ? ' activo' : ''}`}>
                <Icono size={19} />{texto}
              </NavLink>
            ))}
          </nav>
        ))}
        <div className="nav-grupo">
          <button className="nav-enlace salir" onClick={salir}><LogOut size={19} />Cerrar sesión</button>
        </div>
        <EstadoSistema />
      </aside>
      <div className={`fondo-oscuro${lateral ? ' visible' : ''}`} onClick={() => setLateral(false)} aria-hidden="true" />

      <div className="principal">
        <header className="superior">
          <button className="btn-icono con-borde menu-movil" onClick={() => setLateral(true)} aria-label="Abrir menú" aria-expanded={lateral}><Menu size={19} /></button>
          <BuscadorGlobal />
          <div className="superior-derecha">
            <Reloj />
            <MenuPerfil onSalir={salir} />
          </div>
        </header>
        <main className="contenido" id="contenido">
          <div key={ubicacion.pathname} className="transicion-pagina"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}
