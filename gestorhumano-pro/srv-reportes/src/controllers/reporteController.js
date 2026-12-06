const reporteFacade = require('../services/reporteFacade');

/** Controlador: delega en la fachada y envía el PDF ya completo (nunca un PDF a medias). */
const reporteController = {
  async personas(req, res) {
    const { pdf, nombreArchivo } = await reporteFacade.generarReporte({ token: req.token, correo: req.cuenta.correo });
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      'Content-Length': pdf.length,
      'Cache-Control': 'no-store',
    });
    res.status(200).end(pdf);
  },
};

module.exports = reporteController;
