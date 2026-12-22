param(
  [string]$DatabaseUrl = $env:DATABASE_URL,
  [string]$OutputDirectory = (Join-Path $PSScriptRoot '..\backups')
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) {
  $envFile = Join-Path $PSScriptRoot '..\.env'
  if (Test-Path -LiteralPath $envFile) {
    $databaseLine = Get-Content -LiteralPath $envFile |
      Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } |
      Select-Object -First 1
    if ($databaseLine) {
      $DatabaseUrl = ($databaseLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
    }
  }
}

if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) {
  throw 'Set DATABASE_URL or configure it in backend\.env before creating a backup.'
}

if (-not (Get-Command pg_dump -ErrorAction SilentlyContinue)) {
  throw 'pg_dump was not found. Install PostgreSQL client tools and add them to PATH.'
}

$resolvedDirectory = [System.IO.Path]::GetFullPath($OutputDirectory)
New-Item -ItemType Directory -Path $resolvedDirectory -Force | Out-Null
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$outputFile = Join-Path $resolvedDirectory "deutschmate-$timestamp.dump"

$connection = [System.Uri]$DatabaseUrl
$credentials = $connection.UserInfo -split ':', 2
$username = [System.Uri]::UnescapeDataString($credentials[0])
$password = if ($credentials.Count -gt 1) {
  [System.Uri]::UnescapeDataString($credentials[1])
} else {
  ''
}
$databaseName = [System.Uri]::UnescapeDataString($connection.AbsolutePath.TrimStart('/'))
$port = if ($connection.IsDefaultPort) { 5432 } else { $connection.Port }
$sslMode = ($connection.Query.TrimStart('?') -split '&' |
  Where-Object { $_ -match '^sslmode=' } |
  Select-Object -First 1) -replace '^sslmode=', ''
$oldPassword = [Environment]::GetEnvironmentVariable('PGPASSWORD', 'Process')
$oldSslMode = [Environment]::GetEnvironmentVariable('PGSSLMODE', 'Process')

try {
  $env:PGPASSWORD = $password
  if ($sslMode) {
    $env:PGSSLMODE = [System.Uri]::UnescapeDataString($sslMode)
  }
  & pg_dump --host=$connection.Host --port=$port --username=$username --dbname=$databaseName --format=custom --no-owner --file=$outputFile
  $dumpExitCode = $LASTEXITCODE
} finally {
  [Environment]::SetEnvironmentVariable('PGPASSWORD', $oldPassword, 'Process')
  [Environment]::SetEnvironmentVariable('PGSSLMODE', $oldSslMode, 'Process')
}

if ($dumpExitCode -ne 0) {
  if (Test-Path -LiteralPath $outputFile) {
    Remove-Item -LiteralPath $outputFile
  }
  throw "pg_dump failed with exit code $dumpExitCode."
}

Write-Output "Database backup created: $outputFile"
