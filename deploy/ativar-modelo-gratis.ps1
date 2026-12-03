# Coloca a Ana para rodar com modelo GRATUITO (Windows)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

Write-Host "Escolha o provedor gratuito:" -ForegroundColor Cyan
Write-Host "  1) Gemini (Google AI Studio)"
Write-Host "  2) Groq"
Write-Host "  3) OpenRouter"
$opcao = Read-Host "Numero"

switch ($opcao) {
  "1" { $base = "https://generativelanguage.googleapis.com/v1beta/openai"; $modelo = "gemini-2.5-flash"; $onde = "aistudio.google.com/apikey" }
  "2" { $base = "https://api.groq.com/openai/v1"; $modelo = "llama-3.3-70b-versatile"; $onde = "console.groq.com/keys" }
  "3" { $base = "https://openrouter.ai/api/v1"; $modelo = "deepseek/deepseek-chat-v3.1:free"; $onde = "openrouter.ai/keys" }
  default { Write-Host "Opcao invalida." -ForegroundColor Yellow; exit 1 }
}

Write-Host ""
Write-Host "Pegue a chave em: $onde" -ForegroundColor Cyan
$chave = Read-Host "Cole a chave aqui"
if ([string]::IsNullOrWhiteSpace($chave)) { Write-Host "Chave vazia." -ForegroundColor Yellow; exit 1 }

if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env" }

$linhas = Get-Content ".env"
$novo = @()
foreach ($l in $linhas) {
  if ($l -match '^OPENAI_API_KEY=')      { $novo += "OPENAI_API_KEY=$chave" }
  elseif ($l -match '^OPENAI_BASE_URL=') { $novo += "OPENAI_BASE_URL=$base" }
  elseif ($l -match '^ANA_MODEL=')       { $novo += "ANA_MODEL=$modelo" }
  else { $novo += $l }
}
$novo | Set-Content ".env"

Write-Host "==> testando a chave de verdade" -ForegroundColor Cyan
$corpo = @{ model = $modelo; messages = @(@{ role = "user"; content = "responda so: ok" }); max_tokens = 5 } | ConvertTo-Json -Depth 5
try {
  $r = Invoke-RestMethod -Uri "$base/chat/completions" -Method Post -Headers @{ Authorization = "Bearer $chave" } -ContentType "application/json" -Body $corpo -TimeoutSec 40
  $texto = $r.choices[0].message.content
  Write-Host "FUNCIONOU. Resposta do modelo: $texto" -ForegroundColor Green
  Write-Host ""
  Write-Host "Agora rode: node src/index.js" -ForegroundColor Cyan
} catch {
  Write-Host "A chave nao respondeu. Erro:" -ForegroundColor Yellow
  Write-Host $_.Exception.Message
  Write-Host "Confira se a chave esta certa e se o provedor esta de pe."
  exit 1
}
