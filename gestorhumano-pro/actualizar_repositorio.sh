#!/usr/bin/env bash
# =====================================================================
# Aplica esta versión (GestorHumano PRO) sobre un repositorio YA EXISTENTE
# creado con crear_repositorio.sh: un commit descriptivo por rama y la rama nueva "movil".
# Los commits quedan a nombre de su identidad de git.
#
# Uso (Git Bash en Windows), parado en la carpeta de este proyecto:
#   bash actualizar_repositorio.sh /ruta/a/su/repositorio           # solo crea los commits
#   bash actualizar_repositorio.sh /ruta/a/su/repositorio --push    # y además los sube
#
# No toca docs/evidencias ni archivos propios de la rama main que no estén en esta versión.
# =====================================================================
set -euo pipefail

ORIGEN="$(cd "$(dirname "$0")" && pwd)"
REPO="${1:?Indique la ruta del repositorio. Ej.: bash actualizar_repositorio.sh ../mi-repo}"
EMPUJAR="${2:-}"

cd "$REPO"
git rev-parse --git-dir >/dev/null 2>&1 || { echo "$REPO no es un repositorio git"; exit 1; }
if [ -n "$(git status --porcelain)" ]; then
  echo "El repositorio tiene cambios sin guardar. Haga commit o descártelos antes de continuar."
  exit 1
fi
RAMA_INICIAL="$(git rev-parse --abbrev-ref HEAD)"

copiar() { # copiar <carpeta_origen>: copia todo menos node_modules, .env, dist y .expo
  (cd "$ORIGEN/$1" && tar --exclude=.git --exclude=node_modules --exclude=.env --exclude=dist --exclude=.expo -cf - .) | tar -xf -
}
confirmar() { git add -A; if git diff --cached --quiet; then echo "  (sin cambios)"; else git commit -q -m "$1"; echo "  ✓ $1"; fi; }

actualizar_servicio() { # <rama> <carpeta> <mensaje>
  echo "Rama $1"
  git checkout -q "$1"
  rm -rf src            # el código del servicio se reemplaza completo; el historial conserva la versión anterior
  copiar "$2"
  confirmar "$3"
}

echo "Rama main"
git checkout -q main
copiar main
confirmar "Documenta recuperación de contraseña, OAuth para web y móvil, estadísticas y app móvil; agrega migración 03 y nuevas pruebas de Postman"

actualizar_servicio srv-autenticacion srv-autenticacion \
  "Agrega recuperación de contraseña (código EmailJS, token temporal de un solo uso) y retorno OAuth por cliente con lista permitida"
actualizar_servicio srv-gestion srv-gestion \
  "Agrega GET /api/estadisticas con conteos, distribuciones y actividad reciente reales para el panel"
actualizar_servicio srv-reportes srv-reportes \
  "Aplica la identidad GestorHumano PRO al encabezado y pie del reporte PDF"

echo "Rama frontend"
if git show-ref --verify --quiet refs/heads/frontend; then git checkout -q frontend; else git checkout -q --orphan frontend; git rm -rq --cached . 2>/dev/null || true; fi
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
copiar frontend
confirmar "Rediseña la web con el sistema Neon Dark: landing, autenticación completa, dashboard con datos reales, navegación interna y módulos"

echo "Rama movil"
if git show-ref --verify --quiet refs/heads/movil; then git checkout -q movil; else git checkout -q --orphan movil; git rm -rq --cached . 2>/dev/null || true; fi
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
copiar movil
confirmar "Agrega la app móvil React Native (Expo + TypeScript) que consume los tres microservicios"

git checkout -q "$RAMA_INICIAL"
echo
git log --oneline -1 --all --decorate | head -1
if [ "$EMPUJAR" = "--push" ]; then
  git push origin main srv-autenticacion srv-gestion srv-reportes frontend movil
  echo "Listo: ramas enviadas."
else
  echo "Listo. Revise los commits y súbalos con:  git push origin --all"
fi
