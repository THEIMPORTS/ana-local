# Operacao com custo zero

Objetivo: a operacao nao para enquanto o plano do Base44 nao e resolvido.
Tudo aqui roda com software livre e camadas gratuitas.

## O que cada peca custa

| Peca | Solucao gratis | Limite honesto |
|---|---|---|
| Cérebro (modelo) | Google AI Studio (Gemini), Groq ou OpenRouter :free | Limite diario de requisicoes. Serve para operar; se crescer, volta a pagar. |
| Motor do agente | ana-local (este repo) ou Hermes Agent (MIT) | Nenhum. Roda na sua maquina. |
| WhatsApp | Evolution API self-host | Nenhum custo de licenca. Precisa de maquina ligada. |
| Sites e landings | GitHub Pages | Gratis para repositorios publicos. |
| Banco e memoria | JSONL e SQLite local | Nenhum. |
| Agendamento | cron ou systemd timer | Nenhum. |
| Painel de custo | src/painel.js | Nenhum. |
| Servidor 24h | Oracle Cloud Always Free (ARM) | Exige cartao para verificacao, sem cobranca. |

Custo mensal de software: R$ 0.

## Caminho mais curto para voltar a operar hoje

No seu computador, dentro da pasta ana-local:

    bash deploy/ativar-modelo-gratis.sh

Ele pergunta qual provedor gratis usar (padrao: Google AI Studio), grava a chave no .env,
troca o modelo e testa a conexao de verdade. Se responder "FUNCIONOU", ja da para conversar:

    node src/index.js

Para atender no WhatsApp:

    bash deploy/subir-whatsapp.sh 5531989513698

## Quando o limite diario do gratis bater

O motor ja aceita qualquer provedor compativel com a API da OpenAI. Trocar e so mudar duas linhas no .env:

    OPENAI_BASE_URL=...
    ANA_MODEL=...

Rodar o script de novo escolhe outro provedor. A memoria, as skills e as regras nao mudam.

## O que continua parado sem pagar

1. Base44: workflows agendados, entidades e conectores OAuth continuam la. Sem plano, param.
2. Os sites que ainda apontam para o Base44 (rifa e cursos) precisam terminar a migracao para GitHub Pages.
3. Modelo gratuito tem limite: para volume alto, o custo volta.

## Ordem sugerida

1. Hoje: rodar com modelo gratis no PC e voltar a atender.
2. Esta semana: subir na Oracle Free para ficar 24h no ar.
3. Depois: migrar rifa e cursos para GitHub Pages e cancelar o que so existe no Base44.
