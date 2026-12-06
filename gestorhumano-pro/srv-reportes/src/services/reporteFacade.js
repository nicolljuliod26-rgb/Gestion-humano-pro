const env = require('../config/env');
const gestionClient = require('../clients/gestionClient');
const { generarPdfPersonas } = require('../pdf/generadorPdfPersonas');
const { ErrorDependencia } = require('../clients/clienteHttp');
const { errores, ErrorHttp } = require('../utils/errores');

/** Fecha 'AAAA-MM-DD' y fecha-hora legible en la zona horaria configurada. */
function marcasDeTiempo(fecha = new Date()) {
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: env.ZONA_HORARIA }).format(fecha);
  const legible = new Intl.DateTimeFormat('es-CO', {
    timeZone: env.ZONA_HORARIA, dateStyle: 'long', timeStyle: 'short',
  }).format(fecha);
  return { dia, legible };
}

/** Normaliza la respuesta de gestión: solo los campos que lleva el reporte. */
function organizar(personas) {
  if (!Array.isArray(personas)) throw new ErrorDependencia('El servicio de gestión devolvió un formato inesperado', { status: 502 });
  return personas
    .filter((p) => p && Number(p.estado ?? 1) === 1)
    .map((p) => ({
      nombreCompleto: p.nombreCompleto || `${p.nombres} ${p.apellidos}`,
      fechaNacimiento: p.fechaNacimiento,
      edad: p.edad,
      ciudad: p.ciudad,
      telefonos: (p.telefonos || []).map((t) => ({ numero: t.numero, tipo: t.tipo, activo: Boolean(t.activo) })),
      perfiles: (p.perfiles || []).map((pf) => ({ redSocial: pf.redSocial || 'Red', urlPerfil: pf.urlPerfil })),
    }))
    .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'));
}

/**
 * Patrón Facade: generarReporte() oculta los pasos de consultar a gestión (HTTPS),
 * organizar los datos y dibujar el PDF. El controlador solo llama a este método.
 */
const reporteFacade = {
  async generarReporte({ token, correo }) {
    let personas;
    try {
      personas = organizar(await gestionClient.obtenerPersonasCompletas(token));
    } catch (err) {
      if (!(err instanceof ErrorDependencia)) throw err;
      console.error('[reportes] Fallo al consultar gestión:', err.message, err.causa?.message || '');
      if (err.status === 401) throw errores.noAutorizado('El servicio de gestión rechazó el token');
      if (err.status && err.status < 500) throw new ErrorHttp(502, 'El servicio de gestión respondió con un error');
      throw new ErrorHttp(err.status === 502 ? 502 : 503, 'El servicio de gestión de personal no está disponible. Intente de nuevo en un minuto.');
    }

    const { dia, legible } = marcasDeTiempo();
    try {
      const pdf = await generarPdfPersonas({ personas, solicitante: correo, generadoEn: legible });
      return { pdf, nombreArchivo: `reporte_personas_${dia}.pdf` };
    } catch (err) {
      console.error('[reportes] Error al generar el PDF:', err);
      throw new ErrorHttp(500, 'No fue posible generar el PDF');
    }
  },
};

module.exports = reporteFacade;
