# Guia completo: rodar o time todo no seu notebook, sem gastar

Este guia leva do zero ao funcionando. Siga na ordem. Cada fase termina com um teste:
se o teste passar, siga; se falhar, pare ali e me chame.

## Antes de comecar: o que voce NAO perde

O que faz a Ana ser a Ana nao e o servidor. E isto, e esta tudo neste projeto:

- identidade/IDENTITY.md: quem ela e e como fala
- regras/: marca, catalogo, precos, limites, atendimento por voz
- skills/: as 185 habilidades
- memoria/memorias.jsonl: as memorias do negocio
- estrutura/: os oito sistemas e o segundo cerebro

Nada disso fica preso no Base44. O que fica para tras: o modelo deles (nao e exportavel),
os conectores OAuth prontos, os workflows agendados e as entidades.

---

## Fase 1 - O motor (15 minutos)

1. Instale o Node.js 20 ou maior. No Windows, abra o PowerShell e rode:

   winget install OpenJS.NodeJS.LTS

   No Linux: sudo apt install nodejs npm
   Confira: node -v (precisa aparecer v20 ou maior)

2. Instale o Git:

   winget install Git.Git

3. Baixe o projeto:

   git clone https://github.com/THEIMPORTS/ana-local.git
   cd ana-local

4. Rode o instalador:

   Windows:  powershell -ExecutionPolicy Bypass -File instalar.ps1
   Linux:    bash instalar.sh

TESTE: o instalador termina dizendo que criou o .env e as pastas.

---

## Fase 2 - Cerebro gratis (10 minutos)

Escolha UM provedor gratuito:

1. Gemini (Google AI Studio): aistudio.google.com/apikey
2. Groq: console.groq.com/keys
3. OpenRouter: openrouter.ai/keys (modelos com :free)

Rode:

   Linux:    bash deploy/ativar-modelo-gratis.sh
   Windows:  powershell -ExecutionPolicy Bypass -File deploy/ativar-modelo-gratis.ps1

Ele grava a chave no .env e faz uma chamada real de teste.

TESTE: aparecer FUNCIONOU.

Depois conversar:

   node src/index.js

TESTE: ela responde e sabe o preco do Pacote IA.

---

## Fase 3 - WhatsApp (30 minutos, precisa do Docker)

1. Instale o Docker Desktop e deixe aberto.
2. Rode:

   Linux:    bash deploy/subir-whatsapp.sh 5531989513698
   Windows:  no Git Bash, o mesmo comando

3. Ele sobe a Evolution API, cria a instancia e salva o QR em deploy/qr.png
4. Abra o QR e escaneie no WhatsApp: Aparelhos conectados, Conectar aparelho
5. Suba o atendimento: node src/whatsapp.js

TESTE: mande um oi de outro numero e receba resposta.

---

## Fase 4 - Rotinas automaticas (10 minutos)

Sem o Base44, quem acorda a Ana e o agendador do sistema.

Windows (Agendador de Tarefas), crie uma tarefa diaria as 8h apontando para:

   powershell -Command "cd C:\caminho\ana-local; node src/rotinas.js briefing >> estado\briefing.txt"

Linux (crontab -e):

   0 8 * * 1-5 cd ~/ana-local && node src/rotinas.js briefing >> estado/briefing.txt

Repita para as 9h com caixa e segunda-feira com editorial.

TESTE: rode o comando na mao e veja o texto sair.

---

## Fase 5 - O que voce publica e vende (20 minutos)

1. Sites e paginas: GitHub Pages, gratis. Voce ja usa nos repos escritorio-anatechmg, rifa-anatechmg e cursos-anatechmg.
2. Banco de dados: SQLite no proprio notebook, ou Supabase free (500MB) se quiser na nuvem.
3. Backend de verdade (API que o site chama): Cloudflare Workers free, 100 mil chamadas por dia.
4. Automacoes com varios servicos: n8n self-hosted, gratis para uso proprio. E o que mais se parece com os workflows do Base44.
5. Painel de agentes: Paperclip (ja tem o script).

---

## Fase 6 - Desenvolvimento de novos sistemas

Para criar sistemas novos sem gastar, a ordem e:

1. Escreva a regra de negocio em estrutura/sistemas/ (o que entra, o que sai, quem aprova)
2. Escreva o estado em estado/<sistema>.json (o que o sistema sabe)
3. Escreva a rotina em src/rotinas.js (o que ele faz todo dia)
4. So depois escreva a tela

Isso evita o erro que travou o time: 58 tarefas criadas e nenhuma executada.

TESTE: um sistema novo so esta pronto quando a rotina roda sem ninguem apertar nada.

---

## Tabela: o que o Base44 entrega e o substituto gratis

| O que voce usa hoje | Substituto sem custo | Limite honesto |
|---|---|---|
| Chat com a Ana | ana-local (node src/index.js) | roda no seu notebook |
| Memoria e contexto | memoria/memorias.jsonl + skills | voce faz backup do arquivo |
| 185 skills | skills/ (mesmo formato SKILL.md) | portavel para o Hermes |
| Entidades (banco) | SQLite ou Supabase free | Supabase free 500MB |
| Workflows agendados | Agendador do Windows / cron | sem painel visual, so log |
| Backend functions | Cloudflare Workers free | 100 mil chamadas por dia |
| Conectores OAuth | OAuth proprio + n8n | exige criar app em cada servico |
| WhatsApp | Evolution API self-host | precisa de maquina ligada |
| Sites e landing | GitHub Pages | so site estatico |
| Painel de agentes | Paperclip | usa sua chave de modelo |
| Geracao de imagem | Gemini free / Pollinations | limite diario baixo |
| Geracao de video | nao ha gratis viavel | Kling e pago, nao tem jeito |
| Telefonia | nao ha gratis viavel | Twilio e pago |
| E-mail marketing | Brevo free (300/dia) | limite diario |

## Ordem recomendada para nao parar a operacao

1. Hoje: Fase 1 e 2 no notebook. Voce volta a conversar com a Ana e a produzir texto, sem gastar.
2. Amanha: Fase 3. O WhatsApp volta a atender.
3. Esta semana: Fase 4 e 5. As rotinas e os sites voltam a rodar sozinhos.
4. Depois: Fase 6. Construir os sistemas novos ja no formato novo.

## Se travar

Cada fase tem um teste. Se o teste falhar, me mande o texto do erro e a fase.
Nao pule fase: 90% dos problemas vem de pular a Fase 1 (Node antigo) ou a Fase 2 (chave errada).

## Rodar 24 horas sem deixar o notebook ligado

Quando quiser 24h no ar, use a Oracle Always Free (VM ARM, pede cartao so para verificar,
nao cobra) e rode o mesmo projeto com:

   sudo bash deploy/instalar-tudo.sh 5531989513698

O notebook fica como ambiente de trabalho; a VPS como plantao.
