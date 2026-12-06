const estadisticaRepository = require('../repositories/estadisticaRepository');
const { calcularEdad } = require('../models/dominio');

const RANGOS_EDAD = [
  { etiqueta: 'Menores de 18', min: 0, max: 17 },
  { etiqueta: '18 a 25', min: 18, max: 25 },
  { etiqueta: '26 a 35', min: 26, max: 35 },
  { etiqueta: '36 a 50', min: 36, max: 50 },
  { etiqueta: 'Más de 50', min: 51, max: 200 },
];

function tipoDeMovimiento(fila) {
  if (Number(fila.estado) === 0) return 'eliminada';
  const editada = new Date(fila.actualizado_en) - new Date(fila.creado_en) > 2000;
  return editada ? 'actualizada' : 'registrada';
}

/** Resumen del panel: todo sale de la base de datos, nada es estático. */
const estadisticaService = {
  async resumen() {
    const [personas, telefonos, perfiles, ciudades, fechas, porMes, actividad] = await Promise.all([
      estadisticaRepository.conteoPersonas(),
      estadisticaRepository.telefonosPorTipo(),
      estadisticaRepository.perfilesPorRed(),
      estadisticaRepository.personasPorCiudad(),
      estadisticaRepository.fechasNacimientoActivas(),
      estadisticaRepository.registrosPorMes(6),
      estadisticaRepository.actividadReciente(8),
    ]);

    const edades = fechas.map(calcularEdad);
    const sumar = (lista, campo) => lista.reduce((acc, x) => acc + x[campo], 0);

    return {
      generadoEn: new Date().toISOString(),
      personas: {
        ...personas,
        edadPromedio: edades.length ? Math.round((edades.reduce((a, b) => a + b, 0) / edades.length) * 10) / 10 : null,
        porCiudad: ciudades,
        porRangoEdad: RANGOS_EDAD.map((r) => ({ rango: r.etiqueta, total: edades.filter((e) => e >= r.min && e <= r.max).length })),
        registrosPorMes: porMes,
      },
      telefonos: {
        total: sumar(telefonos, 'total'),
        activos: sumar(telefonos, 'activos'),
        porTipo: telefonos,
      },
      perfiles: {
        total: sumar(perfiles, 'total'),
        porRed: perfiles.map((p) => ({ redSocialId: p.id, red: p.nombre, total: p.total })),
      },
      redes: { total: perfiles.length },
      actividadReciente: actividad.map((f) => ({
        personaId: f.id,
        persona: `${f.nombres} ${f.apellidos}`,
        tipo: tipoDeMovimiento(f),
        fecha: new Date(Math.max(new Date(f.creado_en), new Date(f.actualizado_en))).toISOString(),
      })),
    };
  },
};

module.exports = estadisticaService;
