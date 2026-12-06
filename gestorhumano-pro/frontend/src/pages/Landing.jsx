import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowRight, CheckCircle2, Database, FileText, KeyRound, Link2, Lock, MailCheck, Phone, Server, ShieldCheck, Smartphone, Sparkles, Users, Zap,
} from 'lucide-react';
import Logo from '../components/Logo';
import Composicion from '../components/Composicion';

const FUNCIONES = [
  { icono: KeyRound, color: '', titulo: 'Acceso seguro', texto: 'Registro con correo verificado o ingreso con Google y Facebook mediante OAuth 2.0.', puntos: ['Código de verificación de un solo uso', 'Recuperación de contraseña', 'JWT firmado con HS256'] },
  { icono: Users, color: 'violeta', titulo: 'Gestión de personas', texto: 'Registre, consulte, edite y elimine personas. La edad la calcula el servidor.', puntos: ['Borrado lógico', 'Búsqueda y filtros', 'Detalle con contactos'] },
  { icono: Phone, color: 'verde', titulo: 'Teléfonos', texto: 'Asocie números a cada persona con su tipo y estado.', puntos: ['Celular, fijo, trabajo u otro', 'Activo o inactivo', 'Validación de 7 a 15 dígitos'] },
  { icono: Link2, color: 'azul', titulo: 'Redes y perfiles sociales', texto: 'Mantenga un catálogo de redes y los perfiles de cada persona.', puntos: ['Un perfil por red y persona', 'Protección de relaciones', 'Direcciones verificadas'] },
  { icono: FileText, color: '', titulo: 'Reportes PDF', texto: 'Genere el reporte general del personal con un clic, directamente desde el backend.', puntos: ['Paginación y tildes correctas', 'Teléfonos y perfiles incluidos', 'Descarga inmediata'] },
  { icono: Smartphone, color: 'violeta', titulo: 'Web y móvil', texto: 'Un único backend con tres microservicios, consumido por la web y la app React Native.', puntos: ['Misma identidad visual', 'Inicio de sesión con enlaces profundos', 'Sesión guardada de forma segura'] },
];

const BENEFICIOS = [
  { icono: ShieldCheck, titulo: 'Seguridad desde el diseño', texto: 'Contraseñas con hash y sal, códigos de un solo uso con vencimiento, consultas parametrizadas y secretos fuera del código.' },
  { icono: Zap, titulo: 'Arquitectura que escala', texto: 'Autenticación, gestión y reportes se despliegan por separado: si uno se actualiza, los demás siguen funcionando.' },
  { icono: CheckCircle2, titulo: 'Datos confiables', texto: 'Las reglas de negocio viven en el servidor: fechas válidas, tipos permitidos, sin duplicados y sin datos inventados.' },
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo lema={false} />
        <nav aria-label="Secciones">
          <a href="#funciones">Funciones</a>
          <a href="#beneficios">Beneficios</a>
          <a href="#arquitectura">Arquitectura</a>
        </nav>
        <div className="acciones">
          <Link to="/login" className="btn btn-fantasma">Iniciar sesión</Link>
          <Link to="/registro" className="btn btn-primario">Comenzar <ArrowRight size={16} /></Link>
        </div>
      </header>

      <main>
        <section className="seccion hero">
          <div style={{ animation: 'aparecer 600ms var(--curva)' }}>
            <span className="chip-anuncio"><b>Nuevo</b>Web y app móvil sobre el mismo backend</span>
            <h1><span className="texto-gradiente">Gestione su personal</span><br /><span className="texto-neon">con precisión y seguridad.</span></h1>
            <p className="lead">GestorHumano PRO centraliza personas, teléfonos, redes y perfiles sociales en una plataforma con autenticación moderna y reportes PDF al instante.</p>
            <div className="hero-acciones">
              <Link to="/registro" className="btn btn-primario btn-lg">Comenzar ahora <ArrowRight size={18} /></Link>
              <Link to="/login" className="btn btn-secundario btn-lg">Iniciar sesión</Link>
            </div>
            <div className="hero-sello">
              <span><CheckCircle2 size={16} />OAuth 2.0 con Google y Facebook</span>
              <span><CheckCircle2 size={16} />Correo verificado</span>
              <span><CheckCircle2 size={16} />Reportes PDF</span>
            </div>
          </div>
          <Composicion />
        </section>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <a href="#funciones" className="btn-icono con-borde" aria-label="Ver funciones" style={{ animation: 'flotar 3s ease-in-out infinite' }}><ArrowDown size={18} /></a>
        </div>

        <section className="seccion" id="funciones">
          <div className="titulo-seccion">
            <span className="sobretitulo">Funcionalidades</span>
            <h2>Todo lo que su equipo necesita, <span className="texto-neon">sin módulos de relleno</span></h2>
            <p>Cada pantalla de la plataforma está conectada a una API real. Esto es exactamente lo que puede hacer.</p>
          </div>
          <div className="rejilla-funciones">
            {FUNCIONES.map(({ icono: Icono, color, titulo, texto, puntos }) => (
              <article key={titulo} className="tarjeta interactiva funcion">
                <span className={`icono-neon ${color}`}><Icono size={22} /></span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
                <ul>{puntos.map((p) => <li key={p}><CheckCircle2 size={14} />{p}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section className="seccion" id="beneficios">
          <div className="beneficios">
            <div>
              <div className="titulo-seccion" style={{ textAlign: 'left', margin: '0 0 24px' }}>
                <span className="sobretitulo">Beneficios</span>
                <h2>Pensado para equipos que valoran la confianza</h2>
              </div>
              {BENEFICIOS.map(({ icono: Icono, titulo, texto }) => (
                <div key={titulo} className="beneficio">
                  <span className="icono-neon sm"><Icono size={17} /></span>
                  <div><h3>{titulo}</h3><p>{texto}</p></div>
                </div>
              ))}
            </div>
            <div className="tarjeta" style={{ padding: 28 }} id="arquitectura">
              <div className="titulo-seccion" style={{ textAlign: 'left', margin: '0 0 22px' }}>
                <span className="sobretitulo">Arquitectura</span>
                <h2 style={{ fontSize: 24 }}>Dos clientes, un backend, tres microservicios</h2>
              </div>
              <div className="arq-capa">
                <div className="arq-caja"><Sparkles size={20} /><strong>App web</strong><span>React</span></div>
                <div className="arq-caja"><Smartphone size={20} /><strong>App móvil</strong><span>React Native</span></div>
              </div>
              <div className="arq-flecha"><ArrowDown size={18} /></div>
              <div className="arq-capa">
                <div className="arq-caja"><Lock size={20} /><strong>Autenticación</strong><span>JWT · OAuth · EmailJS</span></div>
                <div className="arq-caja"><Server size={20} /><strong>Gestión</strong><span>API REST</span></div>
                <div className="arq-caja"><FileText size={20} /><strong>Reportes</strong><span>PDF</span></div>
              </div>
              <div className="arq-flecha"><ArrowDown size={18} /></div>
              <div className="arq-capa">
                <div className="arq-caja" style={{ maxWidth: 'none' }}><Database size={20} /><strong>PostgreSQL en Supabase</strong><span>Un esquema por servicio</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="seccion" style={{ paddingTop: 0 }}>
          <div className="tarjeta cta-final">
            <span className="icono-neon" style={{ margin: '0 auto 20px' }}><MailCheck size={22} /></span>
            <h2>Empiece en menos de un minuto</h2>
            <p>Cree su cuenta con su correo o entre directamente con Google o Facebook.</p>
            <div className="hero-acciones">
              <Link to="/registro" className="btn btn-primario btn-lg">Crear cuenta gratis <ArrowRight size={18} /></Link>
              <Link to="/login" className="btn btn-secundario btn-lg">Ya tengo cuenta</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-pie">
        <span>© {new Date().getFullYear()} GestorHumano PRO · Proyecto SENA ADSO</span>
        <span>Node.js · Express · PostgreSQL · React · React Native</span>
      </footer>
    </div>
  );
}
