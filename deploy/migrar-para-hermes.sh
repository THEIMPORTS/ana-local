#!/usr/bin/env bash
# Migra a Ana para o Hermes Agent (Nous Research), mantendo identidade, regras, skills e memorias.
# Uso: bash deploy/migrar-para-hermes.sh
set -euo pipefail
cd "$(dirname "$0")/.."
ORIGEM="$(pwd)"
HERMES="${HOME}/.hermes"

echo "==> 1/4 instalando o Hermes Agent"
if command -v hermes >/dev/null 2>&1; then
  echo "    ja instalado: $(hermes --version 2>/dev/null || echo ok)"
else
  curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
fi

echo "==> 2/4 copiando as skills da Anatech MG"
mkdir -p "$HERMES/skills"
if [ -d "$ORIGEM/skills" ]; then
  cp -r "$ORIGEM/skills/." "$HERMES/skills/" 2>/dev/null || true
  echo "    $(ls -d "$HERMES"/skills/*/ 2>/dev/null | wc -l) skills no total"
else
  echo "    pasta skills/ nao encontrada; pulando"
fi

echo "==> 3/4 criando a skill de identidade e a de memoria"
mkdir -p "$HERMES/skills/anatech-identidade" "$HERMES/skills/anatech-memoria"
{
  echo "---"
  echo "name: anatech-identidade"
  echo "description: Quem e a Ana, a marca ANATECH MG, o catalogo oficial de produtos e as regras que nunca quebram."
  echo "---"
  echo
  cat "$ORIGEM/identidade/IDENTITY.md" 2>/dev/null || echo "Sem identidade/IDENTITY.md"
  echo
  echo "## Regras permanentes"
  for f in "$ORIGEM"/regras/*.md; do
    [ -f "$f" ] && { echo; echo "### $(basename "$f" .md)"; cat "$f"; }
  done
} > "$HERMES/skills/anatech-identidade/SKILL.md"

{
  echo "---"
  echo "name: anatech-memoria"
  echo "description: Fatos duraveis do negocio da ANATECH MG (marca, produtos, precos, canais). Consultar antes de responder sobre o negocio."
  echo "---"
  echo
  echo "# Memoria da ANATECH MG"
  echo
  if [ -f "$ORIGEM/memoria/memorias.jsonl" ]; then
    python3 - "$ORIGEM/memoria/memorias.jsonl" <<'PY2'
import json, sys
for linha in open(sys.argv[1], encoding='utf-8'):
    linha = linha.strip()
    if not linha: continue
    try: d = json.loads(linha)
    except Exception: continue
    tema = d.get('categoria') or d.get('category') or 'Geral'
    txt = d.get('texto') or d.get('conteudo') or d.get('content') or ''
    if txt: print(f"- [{tema}] {txt}")
PY2
  fi
} > "$HERMES/skills/anatech-memoria/SKILL.md"

echo "==> 4/4 pronto"
cat <<'FIM'

Proximos passos, nesta ordem:

  1. hermes setup          -> escolher OpenAI e colar sua chave
  2. hermes                -> conversar no terminal
  3. hermes gateway        -> ligar o WhatsApp (escolha WhatsApp no menu e escaneie o QR)

Suas 185 skills e as regras da marca ja estao em ~/.hermes/skills.
A identidade virou a skill anatech-identidade e a memoria virou anatech-memoria,
entao a Ana continua sabendo precos, catalogo e limites mesmo em sessao nova.

Testar se carregou:
  hermes --help | head -20
  ls ~/.hermes/skills | head
FIM
