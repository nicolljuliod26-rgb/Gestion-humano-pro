const PDFDocument = require('pdfkit');

// Identidad GestorHumano PRO: encabezado oscuro con acento azul eléctrico / violeta,
// cuerpo claro para que el documento sea legible e imprimible.
const COLOR = {
  noche: '#080B18',
  marino: '#10152B',
  texto: '#1f2937',
  suave: '#5b6474',
  linea: '#dde2ec',
  fondo: '#f2f4fa',
  acento: '#5b21d6',
  azul: '#0066FF',
  cian: '#00CFFF',
};
const MARGEN = 50;

/**
 * Dibuja el reporte de personal con pdfkit (paquete de npm).
 * Recibe datos ya organizados y devuelve el PDF completo en un Buffer,
 * así nunca se envía un PDF a medias si algo falla.
 */
function generarPdfPersonas({ personas, solicitante, generadoEn }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: MARGEN, bottom: MARGEN + 10, left: MARGEN, right: MARGEN },
        bufferPages: true,
        info: { Title: 'Reporte general de personal', Author: 'GestorHumano PRO', Subject: 'Personas activas' },
      });
      const partes = [];
      doc.on('data', (p) => partes.push(p));
      doc.on('end', () => resolve(Buffer.concat(partes)));
      doc.on('error', reject);

      const ancho = doc.page.width - MARGEN * 2;
      const limiteInferior = () => doc.page.height - doc.page.margins.bottom;
      const asegurarEspacio = (alto) => { if (doc.y + alto > limiteInferior()) doc.addPage(); };

      // ---------- Encabezado ----------
      const alturaBanda = 104;
      doc.rect(0, 0, doc.page.width, alturaBanda).fill(COLOR.noche);
      const degradado = doc.linearGradient(0, alturaBanda - 4, doc.page.width, alturaBanda);
      degradado.stop(0, COLOR.azul).stop(0.55, '#7200FF').stop(1, COLOR.cian);
      doc.rect(0, alturaBanda - 4, doc.page.width, 4).fill(degradado);
      doc.font('Helvetica-Bold').fontSize(11).fillColor(COLOR.cian).text('GestorHumano', MARGEN, 30, { continued: true })
        .fillColor('#A855F7').text(' PRO');
      doc.font('Helvetica-Bold').fontSize(20).fillColor('#ffffff').text('Reporte general de personal', MARGEN, 46);
      doc.font('Helvetica').fontSize(9.5).fillColor('#b7bfd6')
        .text('Personas activas con sus teléfonos y perfiles sociales', MARGEN, 72);
      doc.x = MARGEN;
      doc.y = alturaBanda + 16;
      const yCaja = doc.y;
      doc.roundedRect(MARGEN, yCaja, ancho, 58, 6).fill(COLOR.fondo);
      const col = ancho / 3;
      [
        ['Fecha y hora de generación', generadoEn],
        ['Solicitado por', solicitante],
        ['Total de personas', String(personas.length)],
      ].forEach(([etiqueta, valor], i) => {
        const x = MARGEN + 14 + col * i;
        doc.font('Helvetica').fontSize(8).fillColor(COLOR.suave).text(etiqueta.toUpperCase(), x, yCaja + 12, { width: col - 20 });
        doc.font('Helvetica-Bold').fontSize(10.5).fillColor(COLOR.marino).text(valor, x, yCaja + 27, { width: col - 20, ellipsis: true, height: 26 });
      });
      doc.x = MARGEN;
      doc.y = yCaja + 76;

      if (!personas.length) {
        doc.font('Helvetica').fontSize(12).fillColor(COLOR.texto)
          .text('No hay personas activas registradas.', MARGEN, doc.y, { width: ancho, align: 'center' });
      }

      // ---------- Personas ----------
      const subtitulo = (texto) => {
        doc.moveDown(0.4).font('Helvetica-Bold').fontSize(9).fillColor(COLOR.acento).text(texto.toUpperCase(), MARGEN + 12);
        doc.moveDown(0.15);
      };
      const sinRegistros = () => doc.font('Helvetica-Oblique').fontSize(9.5).fillColor(COLOR.suave).text('Sin registros', MARGEN + 12);

      personas.forEach((p, indice) => {
        asegurarEspacio(110);
        const yInicio = doc.y;
        doc.rect(MARGEN, yInicio, 3, 18).fill(COLOR.marino);
        doc.font('Helvetica-Bold').fontSize(12.5).fillColor(COLOR.marino)
          .text(`${indice + 1}. ${p.nombreCompleto}`, MARGEN + 12, yInicio + 2, { width: ancho - 12 });
        doc.moveDown(0.25).font('Helvetica').fontSize(9.5).fillColor(COLOR.texto)
          .text(`Fecha de nacimiento: ${p.fechaNacimiento}     Edad: ${p.edad} años     Ciudad: ${p.ciudad}`, MARGEN + 12, doc.y, { width: ancho - 12 });

        subtitulo('Teléfonos');
        if (!p.telefonos.length) sinRegistros();
        p.telefonos.forEach((t) => {
          asegurarEspacio(16);
          const y = doc.y;
          doc.font('Helvetica').fontSize(9.5).fillColor(COLOR.texto)
            .text(t.numero, MARGEN + 12, y, { width: 150 })
            .text(t.tipo, MARGEN + 170, y, { width: 100 })
            .fillColor(t.activo ? '#1d6b46' : COLOR.suave)
            .text(t.activo ? 'Activo' : 'Inactivo', MARGEN + 280, y, { width: 100 });
          doc.x = MARGEN;
        });

        subtitulo('Perfiles sociales');
        if (!p.perfiles.length) sinRegistros();
        p.perfiles.forEach((pf) => {
          asegurarEspacio(16);
          const y = doc.y;
          doc.font('Helvetica-Bold').fontSize(9.5).fillColor(COLOR.texto).text(pf.redSocial, MARGEN + 12, y, { width: 100 });
          doc.font('Helvetica').fillColor('#1d4ed8').text(pf.urlPerfil, MARGEN + 120, y, { width: ancho - 120 });
          doc.x = MARGEN;
        });

        doc.moveDown(0.7);
        asegurarEspacio(10);
        doc.moveTo(MARGEN, doc.y).lineTo(MARGEN + ancho, doc.y).lineWidth(0.6).strokeColor(COLOR.linea).stroke();
        doc.moveDown(0.8);
      });

      // ---------- Pie de página: "Página X de Y" ----------
      const rango = doc.bufferedPageRange();
      for (let i = rango.start; i < rango.start + rango.count; i += 1) {
        doc.switchToPage(i);
        const margenOriginal = doc.page.margins.bottom;
        doc.page.margins.bottom = 0; // evita que el pie cree una página nueva
        const y = doc.page.height - 38;
        doc.moveTo(MARGEN, y - 8).lineTo(doc.page.width - MARGEN, y - 8).lineWidth(0.5).strokeColor(COLOR.linea).stroke();
        doc.font('Helvetica').fontSize(8).fillColor(COLOR.suave)
          .text('GestorHumano PRO · Reporte general de personal', MARGEN, y, { width: ancho / 2, lineBreak: false })
          .text(`Página ${i + 1} de ${rango.count}`, MARGEN + ancho / 2, y, { width: ancho / 2, align: 'right', lineBreak: false });
        doc.page.margins.bottom = margenOriginal;
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generarPdfPersonas };
