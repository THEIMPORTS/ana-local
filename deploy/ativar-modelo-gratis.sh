#!/usr/bin/env bash
# Coloca a Ana para rodar com modelo GRATUITO, sem a API paga da OpenAI.
# Uso: bash deploy/ativar-modelo-gratis.sh
set -euo pipefail
cd "$(dirname "$0")/.."
ENVFILE=".env"
[ -f "$ENVFILE" ] || cp .env.example "$ENVFILE" 2>/dev/null || touch "$ENVFILE"

echo "Escolha o provedor gratuito:"
echo "  1) Google AI Studio (Gemini) - free tier, bom para texto e audio"
echo "  2) Groq - free tier, muito rapido"
echo "  3) OpenRouter - modelos com final :free"
read -rp "Numero [1]: " OPCAO
OPCAO="${OPCAO:-1}"

case "$OPCAO" in
  1) BASE="https://generativelanguage.googleapis.com/v1beta/openai"; MODELO_PADRAO="gemini-2.5-flash"; NOME="Google AI Studio"; ONDE="https://aistudio.google.com/apikey" ;;
  2) BASE="https://api.groq.com/openai/v1"; MODELO_PADRAO="llama-3.3-70b-versatile"; NOME="Groq"; ONDE="https://console.groq.com/keys" ;;
  3) BASE="https://openrouter.ai/api/v1"; MODELO_PADRAO="deepseek/deepseek-chat-v3.1:free"; NOME="OpenRouter"; ONDE="https://openrouter.ai/keys" ;;
  *) echo "Opcao invalida"; exit 1 ;;
esac

echo
echo "Pegue a chave gratis em: $ONDE"
read -rp "Cole a chave: " CHAVE
[ -n "$CHAVE" ] || { echo "Sem chave nao da. Rode de novo quando tiver."; exit 1; }

python3 - "$ENVFILE" "$BASE" "$MODELO_PADRAO" "$CHAVE" <<'PY2'
import re, sys
caminho, base, modelo, chave = sys.argv[1:5]
texto = open(caminho).read() if caminho else ''
def troca(t, k, v):
    if re.search(rf'^{k}=.*$', t, re.M):
        return re.sub(rf'^{k}=.*$', f'{k}={v}', t, flags=re.M)
    return t.rstrip() + f'\n{k}={v}\n'
texto = troca(texto, 'OPENAI_BASE_URL', base)
texto = troca(texto, 'OPENAI_API_KEY', chave)
texto = troca(texto, 'ANA_MODEL', modelo)
open(caminho, 'w').write(texto)
print('  .env atualizado: modelo', modelo)
PY2

echo
echo "Testando a conexao..."
RESP=$(curl -s -m 30 -X POST "$BASE/chat/completions" \
  -H "Authorization: Bearer $CHAVE" -H "Content-Type: application/json" \
  -d "{\"model\":\"$MODELO_PADRAO\",\"messages\":[{\"role\":\"user\",\"content\":\"responda apenas: ok\"}],\"max_tokens\":10}")
if echo "$RESP" | grep -q '"content"'; then
  echo "  FUNCIONOU com $NOME."
  echo
  echo "Agora rode: node src/index.js"
else
  echo "  Falhou. Resposta do provedor:"
  echo "$RESP" | head -c 300
  echo
  echo "Confira se a chave esta certa e se o modelo '$MODELO_PADRAO' esta liberado na sua conta."
  echo "Para trocar o modelo: edite ANA_MODEL no .env"
fi
