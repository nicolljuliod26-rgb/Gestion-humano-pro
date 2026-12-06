/** Error con código HTTP. El manejador central lo traduce a { error, detalles }. */
class ErrorHttp extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.status = status;
    this.detalles = detalles;
  }
}

/** Error del flujo OAuth: se devuelve al cliente por redirección, no como JSON. */
class ErrorOAuth extends Error {
  constructor(mensaje, causa) {
    super(mensaje);
    this.name = 'ErrorOAuth';
    this.causa = causa;
  }
}

const errores = {
  datosInvalidos: (detalles, mensaje = 'Datos inválidos') => new ErrorHttp(400, mensaje, detalles),
  noAutorizado: (mensaje = 'No autorizado') => new ErrorHttp(401, mensaje),
  prohibido: (mensaje) => new ErrorHttp(403, mensaje),
  noEncontrado: (mensaje = 'Recurso no encontrado') => new ErrorHttp(404, mensaje),
  conflicto: (mensaje) => new ErrorHttp(409, mensaje),
  demasiadas: (mensaje) => new ErrorHttp(429, mensaje),
  servicioNoDisponible: (mensaje) => new ErrorHttp(503, mensaje),
};

module.exports = { ErrorHttp, ErrorOAuth, errores };
