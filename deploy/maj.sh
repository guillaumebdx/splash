#!/usr/bin/env bash
# Met à jour le jeu sur le VPS : bash deploy/maj.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
npm ci
npm run build
echo "Splash Drive est à jour."
