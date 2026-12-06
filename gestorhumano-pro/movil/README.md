# GestorHumano PRO: app móvil (React Native + Expo + TypeScript)

Cliente móvil para Android e iOS con la misma identidad visual **Neon Dark** de la web. Consume **el mismo backend**: los tres microservicios (autenticación, gestión y reportes). No hay un backend aparte para el móvil.

```
App web (React)  ─┐
                  ├─►  srv-autenticacion · srv-gestion · srv-reportes  ─►  Supabase
App móvil (RN)   ─┘
```

## Tecnología

- Expo SDK 58, React Native 0.88 y TypeScript estricto.
- React Navigation 7: pila de autenticación, pestañas inferiores y pila privada, con enlaces profundos.
- `expo-secure-store`: el JWT se guarda en Keychain (iOS) o Keystore (Android). Nunca se guardan contraseñas.
- `expo-web-browser` + `expo-linking`: OAuth 2.0 con Google y Facebook mediante el enlace profundo `gestorhumano://auth`.
- `expo-file-system` + `expo-sharing`: descarga el PDF real, lo guarda en el dispositivo y lo abre o comparte.
- `lucide-react-native` y `react-native-svg` para los iconos y el logo. `expo-linear-gradient` para los degradados.

## Pantallas

Bienvenida · Iniciar sesión · Registro (con medidor de seguridad) · Verificación de correo (con reenvío) · Recuperación de contraseña (3 pasos) · Ingreso con Google · Ingreso con Facebook · Dashboard (datos reales de `/api/estadisticas`) · Personas (búsqueda y filtro) · Detalle de persona (teléfonos y perfiles) · Crear y editar persona · Teléfonos · Redes sociales · Perfiles sociales (consulta por persona) · Reportes PDF · Mi perfil · Configuración (estado de los servicios) · Cerrar sesión.

La navegación tiene botón de volver, botón de inicio y ruta de migas en cada pantalla, pestañas inferiores (Inicio, Personas, Teléfonos, Reportes, Más), «tirar para actualizar» y recarga de datos al volver a una pantalla.

## Estructura

```
movil/
├── App.tsx                     proveedores (área segura, avisos, sesión) y navegación
├── app.json                    nombre, esquema "gestorhumano", tema oscuro, plugins
└── src/
    ├── config.ts               URLs (EXPO_PUBLIC_*) y enlace de retorno OAuth
    ├── tema.ts                 tokens Neon Dark (los mismos de la web)
    ├── servicios/              api.ts (cliente HTTP central), almacenamiento.ts, tipos.ts
    ├── auth/                   AuthContext (sesión, vencimiento del JWT), useOAuth
    ├── navegacion/             Navegacion.tsx (pilas, pestañas, enlaces), tipos.ts
    ├── componentes/            ui, Encabezado, Formularios, Graficas, Avisos, Marca
    ├── hooks/useDatos.ts       carga al enfocar la pantalla + tirar para actualizar
    └── pantallas/auth|app/     pantallas
```

## Instalación y ejecución

```bash
cd movil
npm install
cp .env.example .env        # ponga las URL HTTPS de sus servicios desplegados
npx expo start              # escanee el QR con Expo Go, o pulse "a" (Android) / "i" (iOS)
npm run typecheck           # verificación de tipos
```

En un teléfono, `localhost` es el propio teléfono. Use las URL de Render/Vercel o la IP de su computador en la red local (por ejemplo, `http://192.168.1.20:3001`).

## OAuth con Google y Facebook en el móvil

1. La app abre `GET {AUTH}/api/auth/google?redirect=<enlace>` en un navegador seguro (Chrome Custom Tabs en Android, ASWebAuthenticationSession en iOS).
2. Todo el intercambio con el proveedor lo hace el backend. Los secretos nunca están en la app.
3. El backend vuelve a `<enlace>?codigo=...` con un código de un solo uso que vence en 5 minutos.
4. La app cambia ese código por el JWT con `POST /api/auth/oauth/token`. **El JWT nunca viaja en la URL.**

El enlace de retorno depende de cómo ejecute la app. La pantalla **Más → Configuración** lo muestra:

| Cómo ejecuta la app | Enlace de retorno |
|---|---|
| Build de desarrollo o de producción | `gestorhumano://auth` |
| Expo Go | `exp://<IP>:8081/--/auth` (cambia con la red) |

Agregue ese enlace a `APP_REDIRECT_URLS` de srv-autenticacion, separado por comas. Por ejemplo: `APP_REDIRECT_URLS=https://su-frontend.vercel.app/oauth/resultado,gestorhumano://auth`. En Google Cloud y Meta **no** se registra el enlace de la app: allá solo van las direcciones de callback HTTPS del backend.

## Builds instalables (opcional)

```bash
npm install -g eas-cli
eas build --profile preview --platform android   # genera un APK para instalar
```

## Qué se probó

- `tsc --noEmit` sin errores y `expo export --platform android` empaqueta correctamente.
- 18 comprobaciones de punta a punta sobre la versión web de la app (390×844) contra los servicios reales en local: bienvenida, validaciones, login, dashboard, listado, detalle, volver, crear persona con máscara de fecha, agregar teléfono, borrado lógico con confirmación, teléfonos, descarga del reporte, perfiles, redes, perfil, cierre de sesión y recuperación. Sin errores de consola.

**No se probó en un teléfono físico ni en un emulador** (este entorno no los tiene). Antes de la revisión, pruebe en su teléfono con Expo Go: el inicio de sesión, el ingreso con Google y Facebook (requiere el enlace en `APP_REDIRECT_URLS`) y abrir el PDF.
