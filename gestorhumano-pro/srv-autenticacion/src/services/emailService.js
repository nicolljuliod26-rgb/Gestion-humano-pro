const emailjs = require('@emailjs/nodejs');
const env = require('../config/env');

/**
 * Envío de códigos con EmailJS desde el backend (@emailjs/nodejs).
 * Variables disponibles en las plantillas: {{to_email}} (en "To Email"), {{to_name}}, {{codigo}},
 * {{minutos}}, {{asunto}} y {{mensaje}}. La recuperación usa EMAILJS_TEMPLATE_RECUPERACION_ID
 * si está definida; si no, reutiliza la plantilla de verificación con otro {{asunto}} y {{mensaje}}.
 */
async function enviar({ cuenta, codigo, plantilla, asunto, mensaje, minutos }) {
  if (env.EMAIL_MODO === 'consola' && env.NODE_ENV !== 'production') {
    console.log(`[email:consola] ${asunto} para ${cuenta.correo}: ${codigo}`);
    return;
  }
  if (!env.EMAILJS_SERVICE_ID || !plantilla || !env.EMAILJS_PUBLIC_KEY || !env.EMAILJS_PRIVATE_KEY) {
    throw new Error('EmailJS no está configurado (revise las variables EMAILJS_*)');
  }
  try {
    await emailjs.send(
      env.EMAILJS_SERVICE_ID,
      plantilla,
      { to_email: cuenta.correo, to_name: cuenta.nombre, codigo, minutos: String(minutos), asunto, mensaje },
      { publicKey: env.EMAILJS_PUBLIC_KEY, privateKey: env.EMAILJS_PRIVATE_KEY },
    );
  } catch (err) {
    // EmailJS responde { status, text }; se registra en el servidor y se propaga sin detalles.
    console.error('[email] EmailJS rechazó el envío:', err?.status, err?.text || err?.message);
    throw new Error('No fue posible enviar el correo');
  }
}

const emailService = {
  enviarCodigoVerificacion(cuenta, codigo) {
    return enviar({
      cuenta,
      codigo,
      plantilla: env.EMAILJS_TEMPLATE_ID,
      asunto: 'Verifique su correo · GestorHumano PRO',
      mensaje: 'Use este código para verificar su cuenta.',
      minutos: env.CODIGO_MINUTOS,
    });
  },

  enviarCodigoRecuperacion(cuenta, codigo) {
    return enviar({
      cuenta,
      codigo,
      plantilla: env.EMAILJS_TEMPLATE_RECUPERACION_ID || env.EMAILJS_TEMPLATE_ID,
      asunto: 'Recuperación de contraseña · GestorHumano PRO',
      mensaje: 'Recibimos una solicitud para restablecer su contraseña. Si no fue usted, ignore este correo.',
      minutos: env.RECUPERACION_MINUTOS,
    });
  },
};

module.exports = emailService;
