const env = require('../config/env');
const authService = require('../services/authService');
const recuperacionService = require('../services/recuperacionService');
const { ErrorOAuth } = require('../utils/errores');

/** Construye la URL de retorno al cliente (APP_REDIRECT_URL o la elegida y permitida) con parámetros, sin el JWT. */
function urlRetorno(params, destino) {
  const url = new URL(destino || env.APP_REDIRECT_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}

const escaparHtml = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const authController = {
  async registro(req, res) {
    const { cuenta, correoEnviado } = await authService.registrar(req.body);
    res.status(201).json({
      mensaje: correoEnviado
        ? 'Cuenta creada. Enviamos un código de verificación a su correo.'
        : 'Cuenta creada, pero no fue posible enviar el correo. Solicite el reenvío del código.',
      correoEnviado,
      cuenta,
    });
  },

  async verificar(req, res) {
    res.json(await authService.verificar(req.body));
  },

  async reenviarVerificacion(req, res) {
    res.json(await authService.reenviarVerificacion(req.body));
  },

  async login(req, res) {
    res.json(await authService.login(req.body));
  },

  iniciarOAuth(proveedor) {
    return async (req, res) => {
      res.redirect(302, await authService.iniciarOAuth(proveedor, req.query.redirect));
    };
  },

  callbackOAuth(proveedor) {
    return async (req, res) => {
      try {
        const { codigo, redirect } = await authService.completarOAuth(proveedor, req.query);
        res.redirect(302, urlRetorno({ codigo }, redirect));
      } catch (err) {
        const mensaje = err instanceof ErrorOAuth ? err.message : 'No fue posible completar el inicio de sesión';
        console.error(`[oauth:${proveedor}]`, err.message, err.causa?.message || '');
        res.redirect(302, urlRetorno({ error: mensaje, proveedor }, err.redirect));
      }
    };
  },

  async solicitarRecuperacion(req, res) {
    res.json(await recuperacionService.solicitar(req.body));
  },

  async validarCodigoRecuperacion(req, res) {
    res.json(await recuperacionService.validarCodigo(req.body));
  },

  async restablecerPassword(req, res) {
    res.json(await recuperacionService.restablecer(req.body));
  },

  async canjearCodigo(req, res) {
    res.json(await authService.canjearCodigo(req.body));
  },

  /** Página de prueba: muestra el código recibido y permite canjearlo desde el navegador. */
  resultadoOAuth(req, res) {
    const codigo = typeof req.query.codigo === 'string' ? req.query.codigo : '';
    const error = typeof req.query.error === 'string' ? req.query.error : '';
    const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Resultado OAuth · srv-autenticacion</title>
<style>
 body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f4f6fa;color:#0f1d3a;display:grid;place-items:center;min-height:100vh;margin:0}
 main{background:#fff;border:1px solid #e3e8f0;border-radius:12px;padding:32px;max-width:560px;width:calc(100% - 32px);box-shadow:0 8px 24px rgba(15,29,58,.06)}
 h1{font-size:20px;margin:0 0 8px} p{color:#56627a} code,pre{background:#f4f6fa;border-radius:8px;padding:10px;display:block;word-break:break-all;white-space:pre-wrap;font-size:13px}
 button{background:#0f1d3a;color:#fff;border:0;border-radius:8px;padding:10px 16px;font-weight:600;cursor:pointer} .err{color:#b42318}
</style></head><body><main>
${error
    ? `<h1 class="err">No se completó el inicio de sesión</h1><p>${escaparHtml(error)}</p>`
    : `<h1>Código de un solo uso recibido</h1>
<p>Vence en ${env.CODIGO_INTERCAMBIO_MINUTOS} minutos. Cámbielo por el JWT con <b>POST /api/auth/oauth/token</b>.</p>
<code id="codigo">${escaparHtml(codigo || '(sin código)')}</code>
<p><button id="canjear" ${codigo ? '' : 'disabled'}>Canjear por JWT</button></p><pre id="salida" hidden></pre>`}
</main>
<script nonce="${res.locals.nonce}">
 const b=document.getElementById('canjear');
 if(b)b.onclick=async()=>{const s=document.getElementById('salida');s.hidden=false;s.textContent='Canjeando...';
  const r=await fetch('/api/auth/oauth/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:document.getElementById('codigo').textContent})});
  s.textContent=JSON.stringify(await r.json(),null,2);b.disabled=true;};
</script></body></html>`;
    res.status(200).type('html').send(html);
  },

  async perfil(req, res) {
    res.json(await authService.perfil(req.cuenta.id));
  },
};

module.exports = authController;
