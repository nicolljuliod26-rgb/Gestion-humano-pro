# srv-autenticacion

Microservicio de autenticación del proyecto Gestión de Personal (SENA). Se encarga del registro con correo, la verificación con código enviado por **EmailJS** desde el backend, el inicio de sesión, la emisión del **JWT (HS256)** y el ingreso con **Google y Facebook (OAuth 2.0 Authorization Code)**. Usa solo el esquema `authentication` de Supabase.

## Ejecutar

```bash
npm install
cp .env.example .env   # complete los valores
npm start              # puerto 3001 (o PORT)
```

Render: Build `npm install`, Start `npm start`, rama `srv-autenticacion`.

## Endpoints

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `GET /` | — | Estado del servicio |
| `POST /api/auth/registro` | correo, password, nombre | 201 · 400 · 409 |
| `POST /api/auth/verificar` | correo, codigo | 200 · 400 |
| `POST /api/auth/reenviar-verificacion` | correo | 200 · 429 · 503 |
| `POST /api/auth/login` | correo, password | 200 token · 401 · 403 |
| `GET /api/auth/google`, `/google/callback` | — | Redirección OAuth y regreso con `?codigo=` |
| `GET /api/auth/facebook`, `/facebook/callback` | — | Redirección OAuth y regreso con `?codigo=` |
| `POST /api/auth/oauth/token` | codigo | 200 token · 401 |
| `GET /api/auth/oauth/resultado` | codigo | Página que muestra el código y permite canjearlo |
| `GET /api/auth/perfil` | Bearer token | 200 · 401 |

### Complementarios (no alteran los obligatorios)

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/recuperar-password` | correo | 200 genérico (no revela si existe) · 429 si pide otro antes de 60 s · 503 si falla EmailJS |
| `POST /api/auth/recuperar-password/validar` | correo, codigo | 200 `{ tokenRestablecimiento, minutos }` · 400 inválido, usado, vencido o sin intentos |
| `POST /api/auth/restablecer-password` | token, password, confirmacion | 200 · 400 contraseña débil o no coincide · 401 token inválido, usado o vencido |

`GET /api/auth/google` y `/facebook` aceptan `?redirect=` para volver a la web o a la app móvil. Solo se aceptan direcciones que estén en `APP_REDIRECT_URL` o en `APP_REDIRECT_URLS`. La dirección elegida se guarda junto al `state`.

## Capas y patrones

`routes/` → `middlewares/` → `controllers/` → `services/` → `repositories/` + `models/`

- Strategy: `src/strategies/estrategiasAutenticacion.js`
- Factory Method: `src/strategies/fabricaEstrategias.js`
- Adapter: `src/adapters/perfilAdapters.js`
- Observer: `src/events/eventBus.js` + `src/events/listeners.js` (verificación, reenvío y recuperación)
- Repository: `src/repositories/`
- Singleton: `src/config/db.js`

La documentación completa (variables, Google, Facebook, EmailJS y despliegue) está en el README de la rama `main`.
