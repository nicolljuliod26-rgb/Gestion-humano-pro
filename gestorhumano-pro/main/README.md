# GestorHumano PRO: gestión de personal con microservicios, OAuth 2.0 y reportes PDF

Proyecto individual de la evaluación del SENA (Tecnólogo en Análisis y Desarrollo de Software, instructor Mauricio Rivero, fichas 3406204 y 3406211).

El backend tiene **tres microservicios independientes** en Node.js + Express. Cada uno vive en su propia rama y se despliega por separado. La base de datos es **PostgreSQL en Supabase**, con dos esquemas aislados. El mismo backend lo consumen **dos clientes** con la identidad visual *Neon Dark*: la **aplicación web en React** (rama `frontend`) y la **app móvil en React Native con Expo y TypeScript** (rama `movil`).

## Arquitectura

```mermaid
flowchart LR
  W[App web<br/>React] --> C
  M[App móvil<br/>React Native] --> C
  C{{API REST · HTTPS}} -->|HTTPS| A
  C -->|HTTPS + JWT| G
  C -->|HTTPS + JWT| R
  A[srv-autenticacion<br/>:3001 · firma el JWT] --> SA[(Supabase<br/>esquema authentication)]
  A --> X[Google · Facebook · EmailJS]
  G[srv-gestion<br/>:3000 · verifica el JWT] --> SG[(Supabase<br/>esquema personal_management)]
  R[srv-reportes<br/>:3002 · verifica el JWT] -->|HTTPS + token reenviado| G
```

- Los tres servicios comparten `JWT_SECRET`: autenticación lo **firma** (HS256) y gestión y reportes lo **verifican** cada uno por su cuenta.
- Ningún servicio consulta las tablas de otro. Reportes **no tiene base de datos**: le pide los datos a gestión por HTTPS (`GET /api/usuarios/completo`).
- Cada servicio está organizado por capas: `routes → middlewares → controllers → services → repositories/models`.

## Ramas, plataforma y direcciones

| Rama | Contenido | Plataforma | Dirección pública |
|---|---|---|---|
| `main` | README, scripts SQL, colección de Postman, evidencias | No se despliega | — |
| `srv-autenticacion` | Microservicio de autenticación | Render (Web Service) | `https://SU-SRV-AUTENTICACION.onrender.com` |
| `srv-gestion` | Microservicio de gestión de personal | Render (Web Service) | `https://SU-SRV-GESTION.onrender.com` |
| `srv-reportes` | Microservicio de reportes PDF | Render (Web Service) | `https://SU-SRV-REPORTES.onrender.com` |
| `frontend` | Aplicación web en React (Vite) | Vercel | `https://SU-FRONTEND.vercel.app` |
| `movil` | App móvil React Native (Expo + TypeScript) | Expo Go / EAS Build | — |

> Reemplace las direcciones con las suyas cuando despliegue. Las ramas de servicio no se fusionan entre sí ni en `main`.

## Estructura del repositorio

```
rama main                          rama srv-autenticacion / srv-gestion / srv-reportes
├── README.md                      ├── package.json      (npm start)
├── parametrization/               ├── .env.example
│   ├── 01_authentication.sql      ├── .gitignore
│   └── 02_personal_management.sql ├── vercel.json       (opcional, si despliega en Vercel)
├── postman/                       ├── README.md
│   └── gestion-personal.postman_collection.json
└── docs/                          └── src/
    ├── evidencias/                    ├── app.js · server.js
    └── reporte_ejemplo.pdf            ├── config/ routes/ middlewares/ controllers/
                                       └── services/ repositories/ models/ ...
```

## 1. Base de datos en Supabase

1. Cree un proyecto en [supabase.com](https://supabase.com).
2. Abra **SQL Editor** y ejecute, en este orden:
   - `parametrization/01_authentication.sql`
   - `parametrization/02_personal_management.sql`
   - `parametrization/03_recuperacion_y_oauth_clientes.sql` (recuperación de contraseña y OAuth para varios clientes; se puede ejecutar dos veces sin problema)
3. Los scripts crean los esquemas `authentication` y `personal_management` (no `public`, para que la Data API no los exponga), con llaves, restricciones, índices, RLS sin políticas y datos ficticios de ejemplo.
4. Para la cadena de conexión, vaya a **Connect → Connection string → Session pooler**: la conexión directa del plan gratuito solo funciona por IPv6.
   - Render: modo *session*, puerto **5432**.
   - Vercel: modo *transaction*, puerto **6543**.
   - Formato: `postgresql://postgres.SU_REF:SU_PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres`

El script crea la cuenta de prueba `demo@ejemplo.com` / `Demo12345`, ya verificada. Úsela solo para probar en local. Para la entrega, cree su propia cuenta verificada y envíe sus credenciales por un medio privado.

### Modelo de datos

- **authentication**: `cuenta` (quien inicia sesión) · `identidad_proveedor` (Google/Facebook vinculados a la cuenta, único por `proveedor + id_proveedor`) · `verificacion_correo` (hash del código, vencimiento, intentos, usado/anulado) · `oauth_state` (state persistido, de un solo uso) · `codigo_intercambio` (código de un solo uso para obtener el JWT).
- **personal_management**: `usuario` (persona administrada, borrado lógico con `estado`) · `telefono` (FK a usuario, tipo restringido) · `red_social` (nombre único) · `perfil_social` (llave compuesta `red_social_id + usuario_id`: una persona no puede tener dos perfiles en la misma red).

Las cuentas que inician sesión son distintas de las personas administradas.

## 2. Instalación local

Requisitos: Node.js 20.12 o superior y una base PostgreSQL (Supabase o local).

```bash
# En cada rama de servicio (o carpeta, si las tiene lado a lado)
git checkout srv-autenticacion
npm install
cp .env.example .env      # complete los valores
npm start                 # http://localhost:3001

git checkout srv-gestion   && npm install && cp .env.example .env && npm start   # :3000
git checkout srv-reportes  && npm install && cp .env.example .env && npm start   # :3002

git checkout frontend      && npm install && cp .env.example .env && npm run dev # :5173
```

Para probar en local sin gastar cuota de EmailJS, ponga `EMAIL_MODO=consola` en `srv-autenticacion`: el código se imprime en la consola del servidor. En producción esta opción se ignora y siempre se usa EmailJS.

`GET /` en cada servicio responde `{ "servicio": "...", "estado": "activo" }`.

## 3. Variables de entorno

| Servicio | Variable | Descripción |
|---|---|---|
| todos | `PORT` | Puerto (Render y Vercel lo asignan solos) |
| todos | `JWT_SECRET` | **El mismo valor en los tres servicios** |
| todos | `CORS_ORIGINS` | Orígenes web permitidos, separados por coma (ej. la URL del frontend) |
| auth, gestión | `DATABASE_URL`, `DB_SSL` | Conexión al pooler de Supabase (`DB_SSL=true`) |
| auth | `JWT_EXPIRES_IN` | Duración del token (ej. `1h`) |
| auth | `APP_REDIRECT_URL` | A dónde vuelve el flujo OAuth con `?codigo=` cuando el cliente no pide otra dirección |
| auth | `APP_REDIRECT_URLS` | Lista permitida de direcciones adicionales (web y móvil) que un cliente puede pedir con `?redirect=` |
| auth | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Credenciales de Google |
| auth | `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_CALLBACK_URL` | Credenciales de Meta |
| auth | `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | EmailJS |
| auth | `EMAILJS_TEMPLATE_RECUPERACION_ID` | Opcional: plantilla de recuperación de contraseña (si falta se usa la de verificación) |
| reportes | `GESTION_URL` | Dirección pública HTTPS de srv-gestion |
| reportes | `GESTION_TIMEOUT_MS`, `GESTION_REINTENTOS` | Espera y reintentos hacia gestión (Render tarda en despertar) |
| frontend | `VITE_AUTH_URL`, `VITE_GESTION_URL`, `VITE_REPORTES_URL` | Direcciones de los tres servicios |
| movil | `EXPO_PUBLIC_AUTH_URL`, `EXPO_PUBLIC_GESTION_URL`, `EXPO_PUBLIC_REPORTES_URL` | Las mismas direcciones para la app móvil |

Los valores reales van solo en `.env` (local) y en el panel de Render o Vercel. Los `.env` están excluidos en `.gitignore`.

## 4. Configuración de proveedores

### Google (Google Cloud Console)
1. **APIs y servicios → Pantalla de consentimiento de OAuth**: tipo *Externo*. Agregue su correo como *usuario de prueba*.
2. **Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
3. URI de redireccionamiento autorizado: `https://SU-SRV-AUTENTICACION.onrender.com/api/auth/google/callback`
4. Copie el ID y el secreto en `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`, y esa misma URI en `GOOGLE_CALLBACK_URL`.
5. Alcances pedidos: `openid email profile`.

### Facebook (Meta for Developers)
1. Cree una app de tipo *Consumidor* (o "Autenticar y solicitar datos a los usuarios") y agregue **Inicio de sesión con Facebook**.
2. En **Configuración → URI de redireccionamiento de OAuth válidos**: `https://SU-SRV-AUTENTICACION.onrender.com/api/auth/facebook/callback`
3. Copie el *ID de la app* y la *clave secreta* en `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`.
4. Permisos: `email`, `public_profile`. En modo desarrollo solo pueden entrar las cuentas con un rol en la app.
5. Si la cuenta de Facebook no entrega correo, el servicio responde con un error claro y no crea la cuenta.

### EmailJS
1. **Email Services**: conecte Gmail (u otro).
2. **Email Templates**: cree una plantilla con **To Email** = `{{to_email}}` y **Subject** = `{{asunto}}`. En el cuerpo use `{{to_name}}`, `{{mensaje}}`, `{{codigo}}` y `{{minutos}}`. Ejemplo:
   > Hola {{to_name}}. {{mensaje}} Su código es **{{codigo}}** y vence en {{minutos}} minutos.

   Esa misma plantilla sirve para la verificación y para la recuperación de contraseña, porque el backend cambia `{{asunto}}` y `{{mensaje}}`. Si prefiere una plantilla distinta para la recuperación (el plan gratuito permite 2), ponga su ID en `EMAILJS_TEMPLATE_RECUPERACION_ID`.
3. **Account → API Keys**: copie la *Public Key* y la *Private Key*.
4. **Account → Security**: active *Allow EmailJS API for non-browser applications* (viene desactivado).
5. Pruebe enviando a un correo distinto del suyo. Tenga en cuenta que el plan gratuito permite 200 envíos al mes y 1 por segundo.

### APP_REDIRECT_URL y APP_REDIRECT_URLS
- `APP_REDIRECT_URL` (la que exige la evaluación): `https://SU-SRV-AUTENTICACION.onrender.com/api/auth/oauth/resultado`. Se usa cuando el cliente no pide otra dirección, por ejemplo al probar desde Postman o el navegador.
- `APP_REDIRECT_URLS`: las direcciones de los clientes, separadas por coma, para que la web y el móvil usen OAuth a la vez sin cambiar variables. Por ejemplo: `https://SU-FRONTEND.vercel.app/oauth/resultado,gestorhumano://auth`. Si usa Expo Go, agregue también el `exp://…/--/auth` que muestra la app en *Más → Configuración*.
- Los clientes piden volver con `GET /api/auth/google?redirect=<dirección>`. El backend solo acepta direcciones de la lista (así evita redirecciones abiertas) y guarda la elegida junto al `state`.

## 5. Despliegue

### Render (recomendado para los tres servicios)
Cree un **Web Service** por microservicio:
- *Branch*: `srv-autenticacion`, `srv-gestion` o `srv-reportes`
- *Build Command*: `npm install` · *Start Command*: `npm start`
- *Environment*: copie las variables de su `.env.example` con valores reales
- Despliegue primero autenticación y gestión. Luego ponga la URL de gestión en `GESTION_URL` de reportes.

### Vercel (alternativa)
Cada rama de servicio trae un `vercel.json`. Cree un proyecto por rama y en **Settings → Environments → Production → Branch Tracking** elija la rama. Use el pooler en modo *transaction* (puerto 6543). Para reportes es más confiable Render, porque `pdfkit` lee sus fuentes desde `node_modules`.

### Frontend en Vercel
Proyecto desde la rama `frontend`, framework *Vite*, con las variables `VITE_*` apuntando a los servicios. Después agregue la URL del frontend en `CORS_ORIGINS` de los tres servicios.

### Antes de la revisión en clase
Compruebe que Supabase no esté pausado y abra la URL de cada servicio para despertarlo. Verifique que el enlace profundo de la app esté en `APP_REDIRECT_URLS` y tenga a mano sus cuentas de Google, Facebook y correo.

### App móvil
Vea `movil/README.md` (rama `movil`): `npm install`, `.env` con las URL HTTPS y `npx expo start`.

## 6. Endpoints

Formato de error común a los tres servicios: `{ "error": "mensaje", "detalles": [ { "campo": "...", "mensaje": "..." } ] }`.

### srv-autenticacion (puerto 3001)

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | 201 y envío del código · 400 datos inválidos · 409 correo existente |
| `POST /api/auth/verificar` | `correo`, `codigo` | 200 · 400 inválido, usado, vencido o sin intentos |
| `POST /api/auth/reenviar-verificacion` | `correo` | 200 (anula el código anterior) · 429 si pide otro antes de 30 s · 503 si falla el envío |
| `POST /api/auth/login` | `correo`, `password` | 200 `{ token, tipo, expiraEn, cuenta }` · 401 (mismo mensaje para correo o clave) · 403 sin verificar |
| `GET /api/auth/google` · `/google/callback` | — | Redirección a Google y regreso a `APP_REDIRECT_URL?codigo=` |
| `GET /api/auth/facebook` · `/facebook/callback` | — | Redirección a Facebook y regreso a `APP_REDIRECT_URL?codigo=` |
| `POST /api/auth/oauth/token` | `codigo` | 200 con el token · 401 inválido, usado o vencido (5 min) |
| `GET /api/auth/oauth/resultado` | `codigo` o `error` | 200 HTML que muestra el código y permite canjearlo |
| `GET /api/auth/perfil` | Bearer token | 200 datos de la cuenta, sin información sensible · 401 |

Complementarios (recuperación de contraseña; no modifican los obligatorios):

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/recuperar-password` | `correo` | 200 genérico (no revela si la cuenta existe) · 429 si pide otro antes de 60 s · 503 si falla EmailJS |
| `POST /api/auth/recuperar-password/validar` | `correo`, `codigo` | 200 `{ tokenRestablecimiento, minutos }` · 400 inválido, usado, vencido o sin intentos |
| `POST /api/auth/restablecer-password` | `token`, `password`, `confirmacion` | 200 · 400 contraseña débil o no coincide · 401 token inválido, usado o vencido |

### srv-gestion (puerto 3000) — todas exigen `Authorization: Bearer <token>`

| Recurso | Endpoints |
|---|---|
| Panel | `GET /api/estadisticas`: totales, activas y eliminadas, edad promedio, distribución por ciudad y por rango de edad, registros por mes, teléfonos por tipo, perfiles por red y actividad reciente. Todo sale de la base |
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` (con teléfonos y perfiles) · `GET /api/usuarios/completo` (todas con teléfonos y perfiles, lo usa reportes) · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` (lógico) |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` (409 si tiene perfiles) |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` (409 si se repite la red) · `PUT` y `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

Cuerpos: persona `{ nombres, apellidos, fechaNacimiento: "AAAA-MM-DD", ciudad }` · teléfono `{ numero, tipo: Celular|Fijo|Trabajo|Otro, usuarioId, activo? }` · red `{ nombre }` · perfil `{ redSocialId, usuarioId, urlPerfil }`. La `edad` y el `estado` se ignoran si el cliente los envía.

### srv-reportes (puerto 3002)

| Método y ruta | Resultado |
|---|---|
| `GET /api/reportes/personas` | 200 `application/pdf` con `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"` · 401 sin token · 502/503 JSON si gestión no responde (nunca un PDF incompleto) |

## 7. Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación / uso real |
|---|---|---|---|
| **Strategy** | auth · `src/strategies/estrategiasAutenticacion.js` | Tres formas de ingresar (correo, Google, Facebook) con pasos distintos | `EstrategiaCorreo`, `EstrategiaGoogle` y `EstrategiaFacebook` exponen `autenticar()` y devuelven una `Cuenta`. La emisión del JWT es la misma para las tres. Se usa en cada login y en cada callback OAuth. |
| **Factory Method** | auth · `src/strategies/fabricaEstrategias.js` | Que los servicios no dependan de las clases concretas | `FabricaEstrategias.crear('google')` crea la estrategia según la ruta. Agregar un proveedor solo exige registrarlo. Lo usan `authService.login`, `iniciarOAuth` y `completarOAuth`. |
| **Adapter** | auth · `src/adapters/perfilAdapters.js` | Google y Facebook entregan perfiles con formatos distintos | `GoogleProfileAdapter` y `FacebookProfileAdapter` convierten `{sub,email,...}` y `{id,name,email}` a `{proveedor, idProveedor, correo, nombre}`, que es lo que usa la vinculación de cuentas. |
| **Observer** | auth · `src/events/eventBus.js`, `src/events/listeners.js` | Desacoplar el registro del envío de correo | El registro, el reenvío y la recuperación publican `cuenta.registrada`, `verificacion.reenviada` y `recuperacion.solicitada`. El observador de correo envía el código con EmailJS. Si falla, `publicar()` lo informa sin detener el servicio. |
| **Repository** | auth y gestión · `src/repositories/*.js` | Aislar el SQL de la lógica de negocio | Todo el SQL parametrizado vive en los repositorios. Los servicios y controladores no contienen SQL. |
| **Singleton** | auth y gestión · `src/config/db.js` | Un solo pool de conexiones al pooler de Supabase | `BaseDatos.obtener()` crea el `Pool` una vez y lo comparte. |
| **Facade** | reportes · `src/services/reporteFacade.js` | Generar el reporte implica consultar, organizar y dibujar | `reporteFacade.generarReporte()` hace los tres pasos. El controlador solo llama a ese método. |
| **Decorator** | reportes · `src/clients/clienteHttp.js` | Añadir reintentos y medición de tiempos a la llamada entre servicios sin tocar el cliente | `new ConRegistroTiempos(new ConReintentos(new ClienteHttp()))` en `gestionClient.js`. Reintenta ante caídas o 502/503/504 (Render dormido). |

## 8. Paquete para el PDF

Se usa **[pdfkit](https://www.npmjs.com/package/pdfkit)**, instalado con:

```bash
npm install pdfkit
```

Queda declarado en `dependencies` del `package.json` de la rama `srv-reportes`. El PDF incluye título, fecha y hora (zona America/Bogota), correo de quien lo pidió, total de personas, cada persona con fecha de nacimiento, edad y ciudad, sus teléfonos (número, tipo, estado) y perfiles (red y dirección), "Sin registros" cuando no tiene, y paginación "Página X de Y". Usa la fuente Helvetica (WinAnsi), que muestra bien las tildes y la ñ. El documento se arma completo en memoria antes de enviarlo.

## 9. Seguridad, validación y errores

- Contraseñas con `crypto.scrypt` y sal aleatoria de 16 bytes. Nunca se guardan ni se devuelven.
- Códigos de verificación de 6 dígitos con `crypto.randomInt`. Se guarda solo su HMAC-SHA256, vencen a los 15 minutos, admiten 5 intentos, son de un solo uso y el reenvío anula el anterior.
- OAuth Authorization Code con `state` aleatorio guardado en la base (hash, 10 minutos, un solo uso). El callback entrega un código de un solo uso de 5 minutos. **El JWT nunca viaja en la URL.**
- Una cuenta por correo. Si el correo ya existe, se vincula la identidad. Si esa cuenta no estaba verificada, se anula su contraseña.
- Login: mismo mensaje 401 para correo inexistente o clave errada, y se compara contra un hash ficticio para igualar tiempos. 403 si la cuenta no está verificada.
- Validación en el servidor con 400 y el detalle de cada campo: correo, contraseña, textos y tamaños, fecha real y no futura, teléfono de 7 a 15 dígitos, tipo permitido, URL http(s), identificadores enteros positivos.
- Clases de dominio con campos privados (`#`) y setters que validan: `Cuenta`, `Persona`, `Telefono`, `RedSocial`, `PerfilSocial`.
- Manejador de errores central en cada servicio. Traduce los errores de PostgreSQL: `23505` → 409; `23503` → 400 al insertar o actualizar y 409 al borrar. El cliente nunca recibe trazas ni SQL.
- `helmet`, CORS configurable, límite de peticiones en las rutas sensibles de autenticación y `trust proxy` para Render y Vercel.
- **Recuperación de contraseña:** código de 6 dígitos guardado como HMAC, que vence a los 15 minutos, admite 5 intentos y exige 60 s de espera entre solicitudes. El código se cambia por un token temporal de un solo uso (10 minutos). Al restablecer, el backend guarda el nuevo hash y anula lo pendiente. La respuesta de la solicitud es la misma exista o no la cuenta.
- **Cierre de sesión:** los JWT son sin estado y cada servicio los verifica por su cuenta. Para revocarlos en el servidor, gestión y reportes tendrían que consultar la base de autenticación, y eso rompería la separación de datos. Por eso el cierre de sesión borra el token en el cliente (almacenamiento del navegador, o SecureStore en el móvil), limpia los datos en memoria y los clientes cierran la sesión solos cuando el token vence. La duración corta del token (`JWT_EXPIRES_IN=1h`) limita el riesgo.

## 10. Pruebas realizadas

Se probaron en local contra PostgreSQL 16 con los scripts de este repositorio:

- Registro (201, 400 con detalle, 409), verificación (código incorrecto con intentos restantes, código correcto, reutilización), login (401, 403, 200), perfil (200, 401) y JSON inválido (400).
- OAuth Google simulado: generación y consumo del `state`, vinculación con una cuenta existente por correo, canje del código de un solo uso y rechazo al reutilizarlo. También el `state` falso y la cancelación (redirección con error).
- CRUD completo de personas, teléfonos, redes y perfiles, con 400, 404 y 409, borrado lógico (`estado = 0`) y edad calculada.
- Reporte: 401 sin token, PDF de 1 y de 6 páginas, PDF vacío, y 503 en JSON cuando gestión está caída.
- Recuperación de contraseña: respuesta genérica, espera de 60 s (429), código incorrecto con intentos restantes, código reutilizado (400), contraseña débil o que no coincide (400), token reutilizado (401) y login con la nueva clave. Redirección OAuth no permitida (400) y retorno simulado al enlace profundo móvil, también al cancelar.
- **Web (Playwright, 28 comprobaciones):** landing, ruta privada sin sesión, validaciones, login con regreso a la ruta pedida, dashboard con datos reales, recarga sin perder la ruta, buscador global, detalle por ruta, botón volver, crear, editar y eliminar personas, teléfono desde el detalle, 409 por perfil duplicado y por red con perfiles, descarga del PDF, configuración con los 3 servicios activos, 404, cierre de sesión con aviso, token borrado, «atrás» sin acceso a páginas privadas, token vencido, medidor de contraseña, recuperación en 3 pasos y «recordar sesión».
- **Móvil:** `tsc --noEmit` sin errores, `expo export --platform android` correcto y 18 comprobaciones de punta a punta sobre la versión web de la app (390×844) sin errores de consola.

**Pendiente de probar con sus credenciales reales:** el envío de correo por EmailJS (verificación y recuperación), el ingreso real con Google y con Facebook (web y móvil), el despliegue en Render y Vercel con Supabase, y la app móvil en un teléfono físico.

## 11. Evidencias (docs/evidencias/)

Agregue capturas, sin secretos visibles, de: el despliegue de cada servicio con su rama, el registro y el correo de verificación recibido, el ingreso con Google, el ingreso con Facebook, una operación de cada recurso, errores controlados y el reporte descargado. Guarde también un PDF generado por el sistema desplegado en `docs/reporte_ejemplo.pdf`.

## 12. Colección de Postman

`postman/gestion-personal.postman_collection.json` trae las variables `auth_url`, `gestion_url`, `reportes_url` y `token`. La petición **Login** guarda el token automáticamente. Cambie las tres URL por las direcciones desplegadas antes de exportar las evidencias.

## 13. Clientes: aplicación web y app móvil

Los dos clientes consumen **las mismas direcciones** de los tres microservicios y tienen la misma identidad visual *Neon Dark* (los tokens están en `frontend/src/styles/tokens.css` y en `movil/src/tema.ts`).

| Cliente | Rama | Tecnología | Sesión | OAuth vuelve a |
|---|---|---|---|---|
| Web | `frontend` | React 19 + Vite + React Router | `sessionStorage`, o `localStorage` con «recordar sesión» | `https://SU-FRONTEND.vercel.app/oauth/resultado` |
| Móvil | `movil` | React Native 0.88 + Expo SDK 58 + TypeScript + React Navigation | `expo-secure-store` (Keychain / Keystore) | `gestorhumano://auth` |

Las instrucciones detalladas están en `frontend/README.md` y `movil/README.md`.
