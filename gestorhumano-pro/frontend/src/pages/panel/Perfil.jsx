import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CalendarClock, KeyRound, LogOut, Mail, ShieldCheck, Timer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EncabezadoPagina } from '../../components/Navegacion';
import { Avatar, Boton, Insignia, Tarjeta, IconoFacebook, IconoGoogle } from '../../components/ui';

const METODOS = {
  correo: { texto: 'Correo y contraseña', icono: <Mail size={16} /> },
  google: { texto: 'Google', icono: <IconoGoogle /> },
  facebook: { texto: 'Facebook', icono: <IconoFacebook /> },
};

function CuentaRegresiva({ hasta }) {
  const [, forzar] = useState(0);
  useEffect(() => { const t = setInterval(() => forzar((n) => n + 1), 30_000); return () => clearInterval(t); }, []);
  if (!hasta) return '—';
  const min = Math.max(0, Math.round((hasta - Date.now()) / 60000));
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
}

export default function Perfil() {
  const { cuenta, vence, cerrarSesion, refrescarPerfil } = useAuth();
  useEffect(() => { refrescarPerfil().catch(() => {}); }, [refrescarPerfil]);
  const creada = cuenta?.creadaEn ? new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(new Date(cuenta.creadaEn)) : '—';

  return (
    <>
      <EncabezadoPagina titulo="Mi perfil" descripcion="Datos de la cuenta con la que inició sesión (diferente de las personas que administra)."
        migas={[{ texto: 'Mi perfil' }]} />
      <section className="tarjeta perfil-cabecera" style={{ marginBottom: 18 }}>
        <Avatar nombre={cuenta?.nombre} tamano="lg" redondo />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2>{cuenta?.nombre}</h2>
          <p className="tenue" style={{ marginTop: 4 }}>{cuenta?.correo}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {cuenta?.verificada && <Insignia tipo="exito" punto>Correo verificado</Insignia>}
            <Insignia tipo="violeta">Cuenta #{cuenta?.id}</Insignia>
          </div>
        </div>
      </section>
      <div className="rejilla-dos" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <Tarjeta titulo="Información de la cuenta" icono={BadgeCheck}>
          <dl className="lista-datos">
            <div><dt>Nombre</dt><dd>{cuenta?.nombre}</dd></div>
            <div><dt>Correo</dt><dd>{cuenta?.correo}</dd></div>
            <div><dt>Creada el</dt><dd>{creada}</dd></div>
            <div><dt>Estado</dt><dd>{cuenta?.verificada ? 'Verificada' : 'Pendiente'}</dd></div>
          </dl>
          <div className="subtitulo-seccion" style={{ margin: '22px 0 10px', fontSize: 12, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--texto-tenue)' }}>Métodos de ingreso vinculados</div>
          <ul className="lista-items">
            {(cuenta?.metodos || []).map((m) => <li key={m}><span style={{ display: 'grid', placeItems: 'center', width: 24 }}>{METODOS[m]?.icono}</span><span className="crece">{METODOS[m]?.texto || m}</span><Insignia tipo="exito">Vinculado</Insignia></li>)}
          </ul>
        </Tarjeta>
        <Tarjeta titulo="Sesión y seguridad" icono={ShieldCheck}>
          <ul className="lista-items" style={{ marginBottom: 18 }}>
            <li><span className="icono-neon sm"><Timer size={15} /></span><span className="crece">La sesión vence en</span><strong style={{ color: '#fff' }}><CuentaRegresiva hasta={vence} /></strong></li>
            <li><span className="icono-neon sm violeta"><CalendarClock size={15} /></span><span className="crece">Hora de vencimiento</span><strong style={{ color: '#fff' }}>{vence ? new Intl.DateTimeFormat('es-CO', { timeStyle: 'short' }).format(vence) : '—'}</strong></li>
          </ul>
          <p className="tenue" style={{ fontSize: 13, marginBottom: 16 }}>Por seguridad la sesión se cierra sola cuando vence el token. Si olvidó su contraseña puede definir una nueva con el código que enviamos a su correo.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/recuperar" state={{ correo: cuenta?.correo }} className="btn btn-secundario" onClick={() => cerrarSesion('cambio-clave')}><KeyRound size={16} />Cambiar contraseña</Link>
            <Boton variante="peligro" onClick={() => cerrarSesion('manual')}><LogOut size={16} />Cerrar sesión</Boton>
          </div>
        </Tarjeta>
      </div>
    </>
  );
}
