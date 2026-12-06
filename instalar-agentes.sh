#!/usr/bin/env bash
# Instala o pacote de agentes do ECC na Ana local (Linux/VPS).
# Uso: bash instalar-agentes.sh [--hermes]
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")" && pwd)"
cd "$RAIZ"

if [ ! -d "$RAIZ/skills-ecc" ]; then
  echo "ERRO: pasta skills nao encontrada. Rode o script dentro da pasta ana-local."
  exit 1
fi

N_SKILLS=$(find "$RAIZ/skills-ecc" -maxdepth 1 -mindepth 1 -type d | wc -l | tr -d ' ')
N_AGENTES=$(find "$RAIZ/.opencode/prompts/agents" -name '*.txt' | wc -l | tr -d ' ')
echo "Skills na pasta  : $N_SKILLS"
echo "Agentes no pacote: $N_AGENTES"
echo "OpenCode         : configurado em opencode.json e .opencode/"

if [ "${1:-}" = "--hermes" ]; then
  DEST="${HOME}/.hermes"
  mkdir -p "$DEST/rules/ecc" "$DEST/commands" "$DEST/skills/ecc"
  cp -R "$RAIZ/hermes/rules/ecc/." "$DEST/rules/ecc/"
  cp -f "$RAIZ/hermes/commands/." "$DEST/commands/"
  cp -R "$RAIZ/skills-ecc/." "$DEST/skills/ecc/"
  [ -f "$DEST/AGENTS.md" ] || cp "$RAIZ/hermes/AGENTS.md" "$DEST/AGENTS.md"
  echo "Hermes           : instalado em $DEST"
else
  echo "Hermes           : nao instalado (rode com --hermes se for usar)"
fi

echo ""
echo "Pronto. No OpenCode rode: opencode"
echo "No motor da Ana rode  : node src/index.js  e depois /skills"
