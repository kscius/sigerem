$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Creado .env desde .env.example"
}

docker compose config | Out-Null
docker compose up --build -d
Write-Host "SIGEREM: http://localhost:8081  |  API: http://localhost:8001/api/docs"
