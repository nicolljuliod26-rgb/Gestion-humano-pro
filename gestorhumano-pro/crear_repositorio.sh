#!/usr/bin/env bash
# =====================================================================
# Crea el repositorio git con las ramas exigidas por la evaluación:
#   main · srv-autenticacion · srv-gestion · srv-reportes  (+ frontend y movil)
# Cada rama de servicio contiene SOLO su microservicio, con package.json en la raíz.
# Los commits quedan a nombre de su identidad de git (git config user.name / user.email).
#
# Uso (en Windows, desde Git Bash), parado en la carpeta del proyecto:
#   bash crear_repositorio.sh                                    # solo crea ./repositorio
#   bash crear_repositorio.sh https://github.com/USUARIO/REPO.git  # crea y hace push de todas las ramas
# =====================================================================
set -euo pipefail

ORIGEN="$(cd "$(dirname "$0")" && pwd)"
DESTINO="$ORIGEN/repositorio"
REMOTO="${1:-}"

if ! git config user.name >/dev/null || ! git config user.email >/dev/null; then
  echo "Configure primero su identidad de git:"
  echo '  git config --global user.name "Su Nombre"'
  echo '  git config --global user.email "su@correo.com"'
  exit 1
fi
if [ -e "$DESTINO" ]; then
  echo "Ya existe $DESTINO. Bórrelo o renómbrelo antes de continuar."
  exit 1
fi

# Copia archivos sin node_modules, .env ni dist
copiar() { # copiar <carpeta_origen> <ruta1> [ruta2 ...]
  local base="$1"; shift
  (cd "$ORIGEN/$base" && tar --exclude=.git --exclude=node_modules --exclude=.env --exclude=dist --exclude=.expo -cf - "$@") | (cd "$DESTINO" && tar -xf -)
}
commit() { git add -A && git commit -q -m "$1" && echo "  ✓ $1"; }
nueva_rama() { git checkout -q --orphan "$1"; git rm -rq --cached . 2>/dev/null || true; find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +; }

mkdir -p "$DESTINO" && cd "$DESTINO"
git init -q -b main

echo "Rama main"
copiar main .gitignore parametrization
commit "Agrega scripts SQL de PostgreSQL para los esquemas authentication y personal_management"
copiar main postman docs
commit "Agrega colección de Postman y carpeta de evidencias"
copiar main README.md
commit "Documenta arquitectura, despliegue, endpoints y patrones de diseño"

echo "Rama srv-autenticacion"
nueva_rama srv-autenticacion
copiar srv-autenticacion package.json package-lock.json .gitignore .env.example src/server.js src/app.js src/config
commit "Configura servidor Express, variables de entorno y pool de PostgreSQL (Singleton)"
copiar srv-autenticacion src/utils src/validators src/middlewares src/models
commit "Agrega utilidades de hash scrypt, JWT, validación, modelo Cuenta y manejo central de errores"
copiar srv-autenticacion src/repositories
commit "Agrega repositorios de cuentas, verificación de correo y OAuth (Repository)"
copiar srv-autenticacion src/events src/services/emailService.js
commit "Envía el código de verificación con EmailJS mediante un bus de eventos (Observer)"
copiar srv-autenticacion src/adapters src/strategies src/services src/controllers src/routes
commit "Implementa registro, verificación, login, recuperación de contraseña y OAuth 2.0 con Google y Facebook (Strategy, Factory Method, Adapter)"
copiar srv-autenticacion README.md vercel.json
commit "Documenta el microservicio de autenticación y agrega configuración de Vercel"

echo "Rama srv-gestion"
nueva_rama srv-gestion
copiar srv-gestion package.json package-lock.json .gitignore .env.example src/server.js src/app.js src/config src/utils src/middlewares
commit "Configura servidor Express, conexión a Supabase, verificación de JWT y manejo de errores"
copiar srv-gestion src/validators src/models
commit "Agrega validaciones y clases de dominio con campos privados"
copiar srv-gestion src/repositories
commit "Agrega repositorios de personas, teléfonos, redes y perfiles sociales (Repository)"
copiar srv-gestion src/services src/controllers src/routes
commit "Implementa CRUD protegido con JWT, borrado lógico, edad calculada y conflictos 409"
copiar srv-gestion README.md vercel.json
commit "Documenta el microservicio de gestión de personal"

echo "Rama srv-reportes"
nueva_rama srv-reportes
copiar srv-reportes package.json package-lock.json .gitignore .env.example src/server.js src/app.js src/config src/utils src/middlewares
commit "Configura servidor Express, verificación de JWT y manejo de errores"
copiar srv-reportes src/clients
commit "Consulta a srv-gestion por HTTPS con reintentos y registro de tiempos (Decorator)"
copiar srv-reportes src/pdf src/services src/controllers src/routes
commit "Genera el reporte PDF con pdfkit, paginación y descarga (Facade)"
copiar srv-reportes README.md vercel.json
commit "Documenta el microservicio de reportes y el paquete pdfkit"

echo "Rama frontend"
nueva_rama frontend
copiar frontend package.json package-lock.json .gitignore .env.example index.html vite.config.js vercel.json src/main.jsx src/styles
commit "Configura proyecto React con Vite y sistema de diseño Neon Dark"
copiar frontend src/services src/context src/components
commit "Agrega cliente HTTP centralizado, contexto de sesión y componentes de interfaz"
copiar frontend public src/pages src/App.jsx
commit "Agrega landing, autenticación, dashboard, gestión de personal, reportes, perfil y configuración"
copiar frontend README.md
commit "Documenta el frontend"

echo "Rama movil"
nueva_rama movil
copiar movil package.json package-lock.json .gitignore .env.example app.json tsconfig.json index.ts App.tsx assets src/tema.ts src/config.ts
commit "Configura la app móvil Expo + TypeScript con el sistema de diseño Neon Dark"
copiar movil src/servicios src/auth src/hooks
commit "Agrega cliente HTTP, almacenamiento seguro del JWT, sesión y OAuth con enlace profundo"
copiar movil src/componentes src/navegacion src/pantallas
commit "Agrega navegación y pantallas móviles: autenticación, dashboard, CRUD y reportes"
copiar movil README.md
commit "Documenta la app móvil"

git checkout -q main
echo
git branch
if [ -n "$REMOTO" ]; then
  git remote add origin "$REMOTO"
  git push -u origin --all
  echo "Listo: ramas enviadas a $REMOTO"
else
  echo "Listo. Para subirlo:  cd repositorio && git remote add origin URL && git push -u origin --all"
fi
