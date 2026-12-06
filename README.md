# Aplicación web

Cliente web de GestorHumano PRO desarrollado con React 19, Vite y React Router. Consume los servicios REST de autenticación, gestión y reportes; no contiene una base de datos propia.

## Requisitos e instalación

Requiere Node.js 20.12 o posterior y npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Vite inicia la aplicación en `http://localhost:5173`. Para compilar y servir una vista previa:

```bash
npm run build
npm run preview
```

## Variables de entorno

| Variable | Valor local predeterminado | Uso |
|---|---|---|
| `VITE_AUTH_URL` | `http://localhost:3001` | URL base de autenticación |
| `VITE_GESTION_URL` | `http://localhost:3000` | URL base de gestión |
| `VITE_REPORTES_URL` | `http://localhost:3002` | URL base de reportes |

En despliegue, reemplaza las URL por las direcciones públicas de los servicios. Las variables `VITE_*` se incorporan al código descargado por el navegador: no pongas contraseñas, claves privadas ni otros secretos en ellas.

## Funcionalidades

- Registro, verificación de correo, inicio de sesión y recuperación de contraseña.
- Acceso con Google y Facebook mediante OAuth gestionado por el backend.
- Panel con indicadores y actividad reciente.
- Administración de personas, teléfonos, redes sociales y perfiles sociales.
- Búsqueda global, filtros, orden y paginación de personas.
- Generación y descarga del reporte PDF.
- Control de sesión, vencimiento de JWT y opción para recordar la sesión.

## Rutas principales

| Ruta | Pantalla |
|---|---|
| `/` | Página de inicio |
| `/login`, `/registro`, `/verificar`, `/recuperar` | Flujos de autenticación |
| `/oauth/resultado` | Intercambio del código OAuth por una sesión |
| `/panel` | Dashboard |
| `/panel/personas` | Listado, detalle y edición de personas |
| `/panel/telefonos` | Administración de teléfonos |
| `/panel/redes-sociales` | Administración de redes |
| `/panel/perfiles-sociales` | Administración de perfiles sociales |
| `/panel/reportes` | Descarga del PDF |
| `/panel/configuracion` | Estado de servicios y preferencia de sesión |

Las rutas no reconocidas muestran la página 404. Vercel está configurado para servir la aplicación de una sola página también cuando se abre una ruta directamente.

## Sesión y navegación

El cliente adjunta el token como `Authorization: Bearer <token>` al llamar a los recursos protegidos. La sesión se conserva en `sessionStorage` o, si se elige «recordar sesión», en `localStorage`. Al cerrar sesión se eliminan el token y los datos de sesión; la aplicación también limpia credenciales vencidas.

Las pantallas incluyen navegación de regreso, acceso al inicio y breadcrumbs. El buscador global se abre con `Ctrl + K`.

## OAuth y CORS

El backend debe permitir `https://SU-FRONTEND.vercel.app/oauth/resultado` en `APP_REDIRECT_URLS` del servicio de autenticación. Añade también el origen del frontend a `CORS_ORIGINS` de los tres servicios. Los callbacks de Google y Facebook se configuran en el backend, no en esta aplicación.

## Estructura

```text
src/
├── components/     Componentes compartidos, navegación, tablas y formularios
├── context/        Estado de autenticación
├── pages/          Páginas públicas y del panel
├── services/       Cliente HTTP y endpoints
└── styles/         Tokens de diseño, componentes y estructura
```
# Aplicación móvil

Cliente para Android e iOS desarrollado con React Native, Expo y TypeScript. Comparte las API y las cuentas con la aplicación web.

## Requisitos e instalación

Requiere Node.js 20.12 o posterior y npm. Para desarrollo puedes usar Expo Go en un dispositivo compatible.

```bash
npm install
cp .env.example .env
npm start
```

Escanea el código QR con Expo Go o usa `npm run android`, `npm run ios` o `npm run web` según tu entorno.

## Configuración de servicios

| Variable | Uso |
|---|---|
| `EXPO_PUBLIC_AUTH_URL` | URL de autenticación |
| `EXPO_PUBLIC_GESTION_URL` | URL de gestión |
| `EXPO_PUBLIC_REPORTES_URL` | URL de reportes |

Completa las URL en `.env.example` copiado a `.env`. Para probar en un teléfono físico, `localhost` no apunta a tu computador: usa la dirección IP del computador en la red local o las URL públicas HTTPS. Las variables `EXPO_PUBLIC_*` son accesibles desde la app y no deben contener secretos.

## Funcionalidades

- Registro, verificación de correo, inicio de sesión y recuperación de contraseña.
- Inicio de sesión con Google o Facebook mediante el backend.
- Dashboard con estadísticas de gestión.
- Consulta, búsqueda y edición de personas.
- Gestión de teléfonos, redes y perfiles sociales.
- Descarga y uso compartido del reporte PDF.
- Almacenamiento del JWT con `expo-secure-store`.

Las contraseñas no se almacenan en el dispositivo. El token se guarda en Keychain en iOS o Keystore en Android; al cerrar sesión se elimina del almacenamiento seguro.

## OAuth y enlaces de retorno

La app inicia OAuth en un navegador seguro y el backend devuelve un código de un solo uso. La app lo intercambia por el JWT a través de la API; el token no se incluye en la URL.

Agrega el enlace de retorno a `APP_REDIRECT_URLS` en el servicio de autenticación:

| Ejecución | Enlace |
|---|---|
| Build de desarrollo o producción | `gestorhumano://auth` |
| Expo Go | `exp://<IP>:8081/--/auth` |

En Expo Go, la dirección puede cambiar al cambiar de red. La pantalla **Más → Configuración** muestra la URL correspondiente. Los proveedores Google y Facebook deben usar las URL callback HTTPS del backend.

## Comandos

| Comando | Acción |
|---|---|
| `npm start` | Inicia Expo |
| `npm run android` | Inicia Expo y abre Android |
| `npm run ios` | Inicia Expo y abre iOS |
| `npm run web` | Ejecuta el cliente web de Expo |
| `npm run typecheck` | Comprueba los tipos TypeScript |
| `npm run export:android` | Genera una exportación para Android |

Para generar builds instalables con EAS, instala `eas-cli` y sigue el flujo de build para el perfil y la plataforma deseados.

## Organización del código

```text
src/
├── auth/            Sesión y flujo OAuth
├── componentes/    Componentes de interfaz compartidos
├── hooks/           Carga y actualización de datos
├── navegacion/      Pestañas, pilas y rutas
├── pantallas/       Pantallas de autenticación y gestión
├── servicios/       Cliente API y almacenamiento seguro
└── config.ts        URL de servicios y configuración
```

## Validación

```bash
npm run typecheck
npm run export:android
```

La exportación y comprobación de tipos no sustituyen las pruebas en dispositivos físicos. Prueba inicio de sesión, enlaces de retorno OAuth y apertura/compartición del PDF en Android o iOS antes de distribuir un build.

Consulta la [guía técnica general](../main/README.md) para el modelo de datos y la configuración del backend.
# Servicio de autenticación

API REST de autenticación para GestorHumano PRO. Administra cuentas, verifica correos, emite JWT y coordina el ingreso con Google y Facebook mediante OAuth 2.0. Usa el esquema `authentication` de PostgreSQL.

## Requisitos e inicio local

Requiere Node.js 20.12 o posterior.

```bash
npm install
cp .env.example .env
npm run dev
```

El servicio escucha en `http://localhost:3001` por defecto. `npm start` inicia el servidor sin el modo de recarga automática.

## Configuración

Completa `.env` con valores propios. Variables principales:

| Variable | Descripción |
|---|---|
| `PORT` | Puerto HTTP; predeterminado `3001` |
| `DATABASE_URL` | Cadena de conexión PostgreSQL del esquema de autenticación |
| `DB_SSL` | Habilita SSL para la conexión de base de datos |
| `JWT_SECRET` | Clave compartida con `srv-gestion` y `srv-reportes` |
| `JWT_EXPIRES_IN` | Vigencia del JWT, por ejemplo `1h` |
| `CORS_ORIGINS` | Orígenes web permitidos, separados por comas |
| `APP_REDIRECT_URL`, `APP_REDIRECT_URLS` | Destinos de retorno OAuth autorizados |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Credenciales y callback de Google |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_CALLBACK_URL` | Credenciales y callback de Facebook |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Envío de mensajes con EmailJS |
| `EMAILJS_TEMPLATE_RECUPERACION_ID` | Plantilla opcional para recuperación |
| `EMAIL_MODO` | `consola` para pruebas locales; `emailjs` para envío normal |

No publiques el `.env`. Utiliza el mismo `JWT_SECRET` en los tres servicios del backend.

## Funcionalidades

- Registro con verificación de correo y reenvío del código.
- Inicio de sesión con correo y contraseña.
- Inicio con Google y Facebook mediante OAuth Authorization Code.
- Vinculación de identidades externas a cuentas existentes.
- Emisión de JWT y endpoint de perfil autenticado.
- Recuperación y restablecimiento de contraseña.

Los códigos temporales se guardan como hashes/HMAC y se limitan por tiempo e intentos. El JWT no se envía en la URL durante OAuth: el cliente canjea un código de un solo uso.

## Rutas

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | Estado del servicio |
| `POST` | `/api/auth/registro` | Crear cuenta |
| `POST` | `/api/auth/verificar` | Verificar correo |
| `POST` | `/api/auth/reenviar-verificacion` | Solicitar otro código |
| `POST` | `/api/auth/login` | Iniciar sesión |
| `GET` | `/api/auth/google` | Comenzar OAuth de Google |
| `GET` | `/api/auth/facebook` | Comenzar OAuth de Facebook |
| `POST` | `/api/auth/oauth/token` | Canjear código temporal por JWT |
| `GET` | `/api/auth/oauth/resultado` | Página de resultado OAuth |
| `GET` | `/api/auth/perfil` | Consultar perfil autenticado |
| `POST` | `/api/auth/recuperar-password` | Solicitar recuperación |
| `POST` | `/api/auth/recuperar-password/validar` | Validar código de recuperación |
| `POST` | `/api/auth/restablecer-password` | Cambiar contraseña |

Los endpoints de Google y Facebook incluyen sus callbacks `/google/callback` y `/facebook/callback`.

## OAuth y correo

Registra el callback HTTPS del servicio en la consola del proveedor y configura la misma dirección en la variable `*_CALLBACK_URL`. Añade el destino web o móvil en `APP_REDIRECT_URLS`; el servicio solo acepta los destinos incluidos en la lista permitida.

Para pruebas locales sin consumir el servicio de correo, usa `EMAIL_MODO=consola`. Configura EmailJS y usa `EMAIL_MODO=emailjs` cuando quieras probar los mensajes reales.

## Organización

```text
src/
├── adapters/       Adaptación de perfiles OAuth
├── config/         Variables de entorno y pool PostgreSQL
├── controllers/    Manejo de solicitudes HTTP
├── events/         Eventos de cuenta y notificaciones
├── repositories/   Consultas a la base de datos
├── routes/         Endpoints
├── services/       Reglas de autenticación y cuentas
└── strategies/     Estrategias por método de ingreso
```

La guía con el esquema SQL, despliegue y configuración de cada proveedor está en [main/README.md](../main/README.md).
# Servicio de gestión de personal

API REST para administrar personas y sus datos de contacto y redes sociales. Usa PostgreSQL en el esquema `personal_management`. Todas las rutas de gestión requieren un JWT válido emitido por `srv-autenticacion`.

## Requisitos e inicio local

Requiere Node.js 20.12 o posterior.

```bash
npm install
cp .env.example .env
npm run dev
```

El servicio escucha en `http://localhost:3000` por defecto. `npm start` inicia el servidor sin recarga automática.

## Configuración

| Variable | Descripción |
|---|---|
| `PORT` | Puerto HTTP; predeterminado `3000` |
| `DATABASE_URL` | Cadena de conexión PostgreSQL |
| `DB_SSL` | Habilita SSL para la conexión |
| `JWT_SECRET` | Debe coincidir con `srv-autenticacion` y `srv-reportes` |
| `CORS_ORIGINS` | Orígenes web permitidos separados por comas |

Define los valores en `.env` local o en el panel de variables del proveedor de despliegue. No publiques valores privados.

## Recursos y rutas

Todas las rutas de `/api` requieren `Authorization: Bearer <token>`.

| Recurso | Rutas |
|---|---|
| Estadísticas | `GET /api/estadisticas` |
| Personas | `GET /api/usuarios`, `GET /api/usuarios/:id`, `GET /api/usuarios/completo`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos`, `GET /api/telefonos/usuario/:usuarioId`, `POST /api/telefonos`, `PUT /api/telefonos/:id`, `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales`, `POST /api/redes-sociales`, `PUT /api/redes-sociales/:id`, `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales`, `GET /api/perfiles-sociales/usuario/:usuarioId`, `POST /api/perfiles-sociales`, `PUT /api/perfiles-sociales/:redSocialId/:usuarioId`, `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

`GET /` devuelve el estado del servicio. La ruta `GET /api/usuarios/completo` también permite que el servicio de reportes obtenga los datos necesarios para construir el PDF.

## Reglas de negocio

- El borrado de personas es lógico; una persona eliminada conserva `estado = 0`.
- La edad se calcula en el servidor a partir de la fecha de nacimiento.
- La fecha de nacimiento no puede ser futura.
- Los tipos de teléfono permitidos son `Celular`, `Fijo`, `Trabajo` y `Otro`.
- Una persona puede tener un único perfil por red social.
- No se elimina una red social que todavía tenga perfiles vinculados.

El servidor valida las entradas y responde con códigos HTTP adecuados; los conflictos de unicidad o relaciones se informan como `409`.

## Organización

```text
src/
├── config/         Configuración y conexión PostgreSQL
├── controllers/    Controladores HTTP
├── middlewares/    Autenticación y tratamiento de errores
├── models/         Entidades y reglas de dominio
├── repositories/   Consultas SQL parametrizadas
├── routes/         Rutas REST
├── services/       Reglas de negocio
└── validators/     Validación de solicitudes
```

Para crear las tablas, consulta los scripts del esquema de gestión en [main/README.md](../main/README.md).

# Servicio de reportes PDF

API REST que genera un reporte PDF del personal. Solicita los datos a `srv-gestion` por HTTP(S) y reenvía el token del usuario autenticado. No tiene conexión directa con PostgreSQL.

## Requisitos e inicio local

Requiere Node.js 20.12 o posterior.

```bash
npm install
cp .env.example .env
npm run dev
```

El servicio escucha en `http://localhost:3002` por defecto. `npm start` inicia el servidor sin recarga automática. La dependencia `pdfkit` ya está declarada en `package.json`.

## Configuración

| Variable | Descripción |
|---|---|
| `PORT` | Puerto HTTP; predeterminado `3002` |
| `JWT_SECRET` | Debe coincidir con autenticación y gestión |
| `CORS_ORIGINS` | Orígenes web permitidos separados por comas |
| `GESTION_URL` | URL base de `srv-gestion`; local: `http://localhost:3000` |
| `GESTION_TIMEOUT_MS` | Tiempo máximo para la solicitud a gestión |
| `GESTION_REINTENTOS` | Reintentos para errores de red o respuestas temporales |
| `ZONA_HORARIA` | Zona horaria que se muestra en el reporte |

Guarda los valores privados en `.env` o en las variables del proveedor de despliegue. No publiques el archivo `.env`.

## Endpoint

| Método y ruta | Respuesta |
|---|---|
| `GET /` | Estado del servicio |
| `GET /api/reportes/personas` | PDF descargable; requiere `Authorization: Bearer <token>` |

El reporte se descarga con un nombre basado en la fecha, por ejemplo `reporte_personas_AAAA-MM-DD.pdf`. Incluye fecha y hora, correo de quien lo solicita, total de personas, datos personales, teléfonos, perfiles sociales y numeración de páginas.

Si el usuario no está autenticado, la respuesta es `401`. Si gestión no responde o devuelve un error transitorio agotados los reintentos, el servicio responde con un error JSON `502` o `503`; no devuelve un archivo PDF incompleto.

## Flujo de generación

1. El middleware valida el JWT.
2. El cliente HTTP consulta `GET /api/usuarios/completo` en gestión y reenvía el token.
3. El servicio compone el documento PDF con PDFKit.
4. El controlador envía el archivo como descarga.

## Organización

```text
src/
├── clients/        Cliente HTTP y decoradores de reintentos/tiempos
├── config/         Variables de entorno
├── controllers/    Controladores HTTP
├── middlewares/    Autenticación y manejo de errores
├── pdf/            Generador del documento
├── routes/         Endpoints
└── services/       Coordinación del reporte (Facade)
```

Para la configuración del backend, consulta la [guía técnica general](../main/README.md).

#pdf_ imagenes
[Evidencias_GestorHumano_PRO.pdf](https://github.com/user-attachments/files/35929072/Evidencias_GestorHumano_PRO.pdf)

