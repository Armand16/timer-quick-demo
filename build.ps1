# build.ps1 — Compila frontend + backend, genera deploy.zip y lo despliega en Azure.
# Uso:
#   .\build.ps1              # solo genera el zip (primera vez, antes de terraform apply)
#   .\build.ps1 -Deploy      # genera el zip Y lo despliega vía az webapp deploy

param(
    [switch]$Deploy
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

Write-Host "`n[1/4] Compilando frontend..." -ForegroundColor Cyan
Push-Location "$root\frontend"
pnpm run build
if ($LASTEXITCODE -ne 0) { throw "Build frontend fallido" }
Pop-Location

Write-Host "`n[2/4] Copiando dist → wwwroot..." -ForegroundColor Cyan
$wwwroot = "$root\backend\TimerQuick.Api\wwwroot"
Remove-Item "$wwwroot\*" -Recurse -Force -Exclude ".gitkeep" -ErrorAction SilentlyContinue
Copy-Item "$root\frontend\dist\*" $wwwroot -Recurse -Force

Write-Host "`n[3/4] Publicando backend .NET..." -ForegroundColor Cyan
$publishDir = "$root\publish"
Remove-Item $publishDir -Recurse -Force -ErrorAction SilentlyContinue
dotnet publish "$root\backend\TimerQuick.Api" -c Release -o $publishDir
if ($LASTEXITCODE -ne 0) { throw "Publish .NET fallido" }

Write-Host "`n[4/4] Creando deploy.zip (rutas con forward-slash para Linux)..." -ForegroundColor Cyan
$zipPath = "$root\deploy.zip"
Remove-Item $zipPath -Force -ErrorAction SilentlyContinue

Add-Type -Assembly System.IO.Compression.FileSystem
$zipStream = [System.IO.File]::Open($zipPath, [System.IO.FileMode]::Create)
$archive   = [System.IO.Compression.ZipArchive]::new($zipStream, [System.IO.Compression.ZipArchiveMode]::Create)

Get-ChildItem $publishDir -Recurse -File | ForEach-Object {
    # Normalizar separadores a '/' para que rsync en Linux los interprete correctamente.
    $entryName = $_.FullName.Substring($publishDir.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $entryName) | Out-Null
}

$archive.Dispose()
$zipStream.Dispose()

Write-Host "`nListo: $zipPath" -ForegroundColor Green

if ($Deploy) {
    Write-Host "`n[5/5] Desplegando en Azure App Service..." -ForegroundColor Cyan
    $infraDir = "$root\infra"

    $appName = terraform -chdir="$infraDir" output -raw webapp_name 2>$null
    $rg      = terraform -chdir="$infraDir" output -raw resource_group_name 2>$null

    if (-not $appName -or -not $rg) {
        throw "No se pudieron leer los outputs de Terraform. Ejecuta 'terraform apply' primero."
    }

    # Usar la misma suscripción que Terraform (ARM_SUBSCRIPTION_ID) si está definida.
    $subArgs = @()
    if ($env:ARM_SUBSCRIPTION_ID) {
        $subArgs = @("--subscription", $env:ARM_SUBSCRIPTION_ID)
    }

    az webapp deploy `
        --name $appName `
        --resource-group $rg `
        --src-path $zipPath `
        --type zip `
        --async false `
        @subArgs

    if ($LASTEXITCODE -ne 0) { throw "Deploy en Azure fallido" }
    Write-Host "`nApp desplegada: https://$appName.azurewebsites.net" -ForegroundColor Green
} else {
    Write-Host "Para desplegar el zip en Azure ejecuta: .\build.ps1 -Deploy" -ForegroundColor Yellow
}
