# GestorHumano PRO: aplicación web (React + Vite)

Interfaz web **Neon Dark** de GestorHumano PRO. Consume los tres microservicios por HTTP con `Authorization: Bearer <token>`. No usa datos simulados: todo lo que muestra viene del backend.

```bash
npm install
cp .env.example .env    # VITE_AUTH_URL, VITE_GESTION_URL, VITE_REPORTES_URL
npm run dev             # http://localhost:5173
npm run build           # genera dist/
```

## Pantallas y rutas

| Ruta | Pantalla |
|---|---|
| `/` | Landing (con sesión válida lleva a `/panel`) |
| `/login` · `/registro` · `/verificar` · `/recuperar` | Autenticación: «recordar sesión», medidor de seguridad, reenvío del código y recuperación en 3 pasos |
| `/oauth/resultado` | Canjea el código de un solo uso de Google o Facebook por el JWT |
| `/panel` | Dashboard con datos reales (`GET /api/estadisticas`) |
| `/panel/perfil` | Mi perfil: métodos vinculados, vencimiento de la sesión, cambiar contraseña y cerrar sesión |
| `/panel/personas` · `/nueva` · `/:id` · `/:id/editar` | Personas: lista con búsqueda, filtro, orden y paginación; detalle con anterior/siguiente; formulario |
| `/panel/telefonos` · `/panel/redes-sociales` · `/panel/perfiles-sociales` | CRUD con filtros y confirmaciones |
| `/panel/reportes` | Generación y descarga del PDF real |
| `/panel/configuracion` | Estado de los microservicios y preferencia «recordar sesión» |
| cualquier otra | Página 404 con botones de volver e inicio |

## Navegación y sesión

- Cada pantalla tiene botón **Volver** (retrocede en el historial de la app, o va a la ruta padre si se entró por URL), botón **Inicio** y **breadcrumbs**.
- El buscador global (Ctrl + K) busca personas y módulos.
- Al recargar, la sesión se recupera desde el token. Si el token venció, se limpia la sesión y se pide autenticación. Todas las rutas funcionan al entrar directo por URL (`vercel.json` redirige a `index.html`).
- **Cerrar sesión** borra el token de `localStorage` y `sessionStorage`, el estado y los datos en memoria, muestra un aviso y lleva al login. Después de eso, el botón atrás no muestra páginas privadas. La sesión también se cierra sola cuando vence el JWT.

## Sistema de diseño

Los tokens están en `src/styles/tokens.css` (paleta Neon Dark, gradientes, glow, radios y tiempos). Los componentes van en `componentes.css` y la estructura en `estructura.css`. Los componentes reutilizables están en `src/components/`: `ui.jsx`, `Navegacion.jsx`, `Graficas.jsx`, `Formularios.jsx`, `Tabla.jsx`, `Layout.jsx` y `Logo.jsx`. La paleta de las gráficas pasó las pruebas de daltonismo y contraste.

## OAuth

Los botones de Google y Facebook abren `GET {AUTH}/api/auth/{proveedor}?redirect=<origen>/oauth/resultado`. Agregue `https://SU-FRONTEND.vercel.app/oauth/resultado` a `APP_REDIRECT_URLS` en srv-autenticacion, y la URL del frontend a `CORS_ORIGINS` de los tres servicios.
