# AGENTS.md — Hermes

Este diretório instala o pacote de agentes e skills do ECC no Hermes, apontando para a Ana local.

## Onde está cada coisa

- `rules/ecc/` — regras de código condensadas.
- `commands/` — comandos de barra (plan, tdd, code-review, security, build-fix, e2e, refactor-clean, quality-gate, checkpoint).
- `skills/ecc/` — skills copiadas de `../skills-ecc` no momento da instalação.

## Instalação

No Windows, dentro da pasta do repositório:

```
powershell -ExecutionPolicy Bypass -File .\instalar-agentes.ps1 -Hermes
```

No Linux ou VPS:

```
bash instalar-agentes.sh --hermes
```

Se o seu Hermes usar outra pasta de configuração, rode com o caminho no lugar de `-Hermes` (o script mostra o destino usado).
