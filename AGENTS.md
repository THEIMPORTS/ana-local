# AGENTS.md — instruções para os agentes de código

Este repositório é a **Ana local**: a assistente da Anatech MG rodando no terminal do dono, com modelo gratuito (Gemini, Groq ou OpenRouter).

## Como o projeto é organizado

- `src/` — motor: `brain.js` (conversa), `tools.js`, `memory.js`, `skills.js`, `whatsapp.js`, `ads.js`, `googleads.js`, `leads.js`, `painel.js`, `rotinas.js`.
- `regras/` — regras de negócio (marca, voz, catálogo, script de vendas). Valem para toda resposta ao cliente.
- `skills/` — skills lidas sob demanda pelo motor (`/skills` lista) e pelos agentes.
- `estrutura/agentes/` — funcionários de IA do negócio (tráfego, etc.), em português.
- `estado/` — estado dos sistemas em JSON. `identidade/` e `memoria/` guardam quem a Ana é.

## Regras que não se quebram

1. Marca: **ANATECH MG** na escrita e **Anatech MG** em texto que vai para voz. Nunca "Anatechmg", "Anatec" ou "Anatechman".
2. Preço só do catálogo oficial em `regras/script_vendas.md`. Nunca inventar preço, desconto ou prazo.
3. Nunca prometer rendimento no QuantBot nem ganho na Rifa.
4. Nunca commitar `.env` nem chave de API. Chave fica só no `.env` local.
5. Código e comentários em português; nomes de arquivo do projeto também.

## Antes de fechar qualquer tarefa

1. Rodar o teste rápido que existir (`node src/teste.js`).
2. Conferir se nenhuma regra de marca ou preço foi violada no texto gerado.
3. Descrever o que mudou em uma frase, sem jargão.

## Agentes disponíveis (pasta `.opencode/prompts/agents`)

Use o agente certo em vez de fazer tudo com um só: `planner`, `architect`, `code-reviewer`, `security-reviewer`, `tdd-guide`, `build-error-resolver`, `e2e-runner`, `refactor-cleaner`, `performance-optimizer`, `docs-lookup`, `code-explorer`, `database-reviewer`, `python-reviewer`, `react-reviewer`, `typescript-reviewer`, `silent-failure-hunter`, `chief-of-staff`, `marketing-agent`, `seo-specialist`.

O pacote completo está descrito em `AGENTES-ECC.md`.
