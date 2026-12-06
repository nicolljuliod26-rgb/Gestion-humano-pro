# srv-reportes

Microservicio de reportes del proyecto Gestión de Personal (SENA). Genera el **PDF del personal** con los datos que entrega `srv-gestion` por HTTPS, reenviando el token del usuario. **No se conecta a la base de datos.**

## Paquete para el PDF

[pdfkit](https://www.npmjs.com/package/pdfkit), declarado en `dependencies`:

```bash
npm install pdfkit
```

## Ejecutar

```bash
npm install
cp .env.example .env   # GESTION_URL = dirección pública de srv-gestion
npm start              # puerto 3002 (o PORT)
```

## Endpoint

| Método y ruta | Resultado |
|---|---|
| `GET /` | Estado del servicio |
| `GET /api/reportes/personas` | 200 PDF (`attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`) · 401 · 502/503 JSON si gestión no responde |

## Capas y patrones

`routes/` → `middlewares/` → `controllers/` → `services/` (Facade) → `clients/` (Decorator) + `pdf/`

- Facade: `src/services/reporteFacade.js` (`generarReporte()`)
- Decorator: `src/clients/clienteHttp.js` (`ConReintentos`, `ConRegistroTiempos`), compuesto en `src/clients/gestionClient.js`
