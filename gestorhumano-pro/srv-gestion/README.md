# srv-gestion

Microservicio de gestión de personal del proyecto Gestión de Personal (SENA). Tiene el CRUD de **personas** (tabla `usuario`, con borrado lógico y edad calculada), **teléfonos**, **redes sociales** y **perfiles sociales**. Usa solo el esquema `personal_management` de Supabase y **todas las rutas exigen JWT**.

## Ejecutar

```bash
npm install
cp .env.example .env
npm start              # puerto 3000 (o PORT)
```

## Endpoints (todos con `Authorization: Bearer <token>`)

| Recurso | Endpoints |
|---|---|
| Panel | `GET /api/estadisticas`: totales, activas y eliminadas, edad promedio, por ciudad y por rango de edad, registros por mes, teléfonos por tipo, perfiles por red y actividad reciente (fechas reales de creación y edición) |
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` · `GET /api/usuarios/completo` · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` · `PUT /api/perfiles-sociales/:redSocialId/:usuarioId` · `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

Reglas: borrado lógico (`estado = 0`), edad calculada en el servidor, fecha no futura, tipos `Celular | Fijo | Trabajo | Otro`, un perfil por persona y red (409), no se elimina una red con perfiles (409).

## Capas y patrones

`routes/` → `middlewares/` → `controllers/` → `services/` → `repositories/` + `models/` (clases con campos privados en `src/models/dominio.js`).
Repository en `src/repositories/` y Singleton en `src/config/db.js`.
