# Instala o pacote de agentes do ECC na Ana local.
# Uso: powershell -ExecutionPolicy Bypass -File .\instalar-agentes.ps1
#      powershell -ExecutionPolicy Bypass -File .\instalar-agentes.ps1 -Hermes
param([switch]$Hermes)

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $raiz

$pastaSkills = Join-Path $raiz "skills-ecc"
$pastaAgentes = Join-Path $raiz ".opencode\prompts\agents"

if (-not (Test-Path $pastaSkills)) { Write-Host "ERRO: pasta skills nao encontrada. Rode o script dentro da pasta ana-local." -ForegroundColor Red; exit 1 }

$nSkills = (Get-ChildItem -Path $pastaSkills -Directory).Count
$nAgentes = (Get-ChildItem -Path $pastaAgentes -File -Filter *.txt).Count
Write-Host ""
Write-Host "Skills na pasta  : $nSkills" -ForegroundColor Green
Write-Host "Agentes no pacote: $nAgentes" -ForegroundColor Green
Write-Host "OpenCode         : configurado em opencode.json e .opencode\" -ForegroundColor Green

if ($Hermes) {
    $destino = Join-Path $HOME ".hermes"
    New-Item -ItemType Directory -Force -Path (Join-Path $destino "rules\ecc") | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $destino "commands") | Out-Null
    New-Item -ItemType Directory -Force -Path (Join-Path $destino "skills\ecc") | Out-Null
    Copy-Item -Recurse -Force (Join-Path $raiz "hermes\rules\ecc\*") (Join-Path $destino "rules\ecc")
    Copy-Item -Force (Join-Path $raiz "hermes\commands\*") (Join-Path $destino "commands")
    Copy-Item -Recurse -Force (Join-Path $raiz "skills-ecc\*") (Join-Path $destino "skills\ecc")
    if (-not (Test-Path (Join-Path $destino "AGENTS.md"))) {
        Copy-Item (Join-Path $raiz "hermes\AGENTS.md") (Join-Path $destino "AGENTS.md")
    }
    Write-Host "Hermes           : instalado em $destino" -ForegroundColor Green
} else {
    Write-Host "Hermes           : nao instalado (rode com -Hermes se for usar)" -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "Pronto. No OpenCode rode: opencode" -ForegroundColor Cyan
Write-Host "No motor da Ana rode  : node src/index.js  e depois /skills" -ForegroundColor Cyan
Write-Host ""
