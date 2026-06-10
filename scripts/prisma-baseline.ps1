# Marca migraciones como aplicadas en una BD creada previamente con `prisma db push`.
# Uso: desde SIGEREM/apps/api con DATABASE_URL configurado.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Push-Location (Join-Path $PSScriptRoot '..\apps\api')
try {
  $migrations = @(
    '20260101_initial',
    '20260102_indexes',
    '20260103_audit_append_only'
  )
  foreach ($m in $migrations) {
    Write-Host "Resolving $m ..."
    pnpm exec prisma migrate resolve --applied $m
  }
  Write-Host 'Baseline complete. Run: pnpm exec prisma migrate deploy'
}
finally {
  Pop-Location
}
