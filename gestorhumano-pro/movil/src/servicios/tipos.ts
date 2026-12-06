/** Contratos de la API (los mismos JSON que consume la web). */
export interface Cuenta {
  id: number;
  correo: string;
  nombre: string;
  verificada: boolean;
  metodos: string[];
  creadaEn: string | null;
}

export interface Sesion { token: string; tipo: 'Bearer'; expiraEn: string; cuenta: Cuenta }

export type TipoTelefono = 'Celular' | 'Fijo' | 'Trabajo' | 'Otro';

export interface Telefono {
  id: number;
  numero: string;
  tipo: TipoTelefono;
  activo: boolean;
  usuarioId: number;
  persona?: string;
}

export interface PerfilSocial {
  redSocialId: number;
  usuarioId: number;
  urlPerfil: string;
  redSocial?: string;
  persona?: string;
}

export interface Persona {
  id: number;
  nombres: string;
  apellidos: string;
  nombreCompleto: string;
  fechaNacimiento: string;
  edad: number;
  ciudad: string;
  estado: number;
  telefonos: Telefono[];
  perfiles: PerfilSocial[];
}

export interface RedSocial { id: number; nombre: string; totalPerfiles?: number }

export interface Estadisticas {
  personas: {
    total: number;
    activas: number;
    eliminadas: number;
    edadPromedio: number | null;
    porCiudad: { ciudad: string; total: number }[];
    porRangoEdad: { rango: string; total: number }[];
    registrosPorMes: { mes: string; total: number }[];
  };
  telefonos: { total: number; activos: number; porTipo: { tipo: TipoTelefono; total: number; activos: number }[] };
  perfiles: { total: number; porRed: { redSocialId: number; red: string; total: number }[] };
  redes: { total: number };
  actividadReciente: { personaId: number; persona: string; tipo: 'registrada' | 'actualizada' | 'eliminada'; fecha: string }[];
}

export interface DetalleError { campo: string; mensaje: string }
