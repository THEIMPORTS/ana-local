# Pacote de agentes e skills do ECC

Isto é uma seleção do repositório **affaan-m/ECC** (https://github.com/affaan-m/ECC), licença MIT, 317 mil estrelas. O repo original tem 311 agentes, 1.089 skills e 454 comandos; aqui ficou só o que serve para a operação da Anatech MG e para o stack Node/Python/web.

## O que veio

**19 agentes** em `.opencode/prompts/agents/`:

planner, architect, code-reviewer, security-reviewer, tdd-guide, build-error-resolver, e2e-runner, refactor-cleaner, performance-optimizer, docs-lookup, code-explorer, database-reviewer, python-reviewer, react-reviewer, typescript-reviewer, silent-failure-hunter, chief-of-staff, marketing-agent, seo-specialist.

**9 comandos** em `.opencode/command/`:

`/plan`, `/tdd`, `/code-review`, `/security`, `/build-fix`, `/e2e`, `/refactor-clean`, `/quality-gate`, `/checkpoint`.

**31 skills** em `skills-ecc/`, lidas pelo motor da Ana (`/skills` lista) e pelos agentes:

tdd-workflow, coding-standards, security-review, api-design, backend-patterns, frontend-patterns, react-patterns, typescript-patterns, python-patterns, python-testing, postgres-patterns, database-migrations, docker-patterns, error-handling, git-workflow, verification-loop, e2e-testing, codebase-onboarding, deployment-patterns, cost-tracking, prompt-caching-strategy, seo, marketing-campaign, content-engine, article-writing, brand-voice, lead-intelligence, social-publisher, data-scraper-agent, deep-research, email-ops.

## Como usar

**No OpenCode**: entre na pasta do repositório e rode `opencode`. O arquivo `opencode.json` já registra os agentes e comandos, e o `AGENTS.md` dá o contexto do projeto. Para chamar um agente: `@code-reviewer`, `@planner`, `@security-reviewer`.

**No motor da Ana**: `node src/index.js` e `/skills` para ver a lista. As skills entram no índice automaticamente.

**No Hermes**: `powershell -ExecutionPolicy Bypass -File .\instalar-agentes.ps1 -Hermes` (Windows) ou `bash instalar-agentes.sh --hermes` (Linux/VPS). O script copia regras, comandos e skills para `~/.hermes`.

## O que ficou de fora, e por quê

- Agentes e skills de linguagens que você não usa (Go, Rust, Java, Kotlin, C#, Swift, PHP, Ruby, Dart, Flutter, F#, HarmonyOS).
- Skills de infraestrutura corporativa (Kubernetes, Terraform, BGP, VLAN, HIPAA, EDI) e de nicho financeiro.
- Hooks e plugins do Claude Code, que dependem do harness deles e não têm função aqui.

## Atualizar depois

O pacote é uma cópia, não um espelho. Para pegar novidades, clone o original e copie o que interessar:

```
git clone --depth 1 https://github.com/affaan-m/ECC
```

## Licença

MIT, copyright Affaan Mustafa. O texto está em `LICENSE-ECC.txt`. Pode usar, alterar e redistribuir mantendo o aviso de licença.
