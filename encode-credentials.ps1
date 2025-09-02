# Codifica archivos de credenciales a BASE64 para .env.local
# Uso: .\encode-credentials.ps1

# Lista de credenciales a codificar
$credentials = @(
    @{
        path = "C:\ruta\a\serviceAccountMain.json";
        envName = "FIREBASE_SA_MAIN";
    },
    @{
        path = "C:\ruta\a\serviceAccountAlmaMater.json";
        envName = "FIREBASE_SA_ALMAMATER";
    }
)

# Para cada credential, codificar y generar línea para .env.local
$output = @()
$output += "# Variables de entorno para proyectos Firebase"
$output += "# Generado: $(Get-Date)"
$output += ""

foreach ($cred in $credentials) {
    $path = $cred.path
    $envName = $cred.envName
    
    if (Test-Path $path) {
        Write-Host "Codificando $path..." -ForegroundColor Green
        $content = Get-Content -Raw $path
        $base64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($content))
        $output += "$envName=$base64"
    } else {
        Write-Host "¡Archivo no encontrado: $path!" -ForegroundColor Red
        $output += "# $envName= (archivo no encontrado: $path)"
    }
    $output += ""
}

# Guardar a archivo temporal
$outputPath = ".\firebase-credentials.env"
$output | Out-File -FilePath $outputPath -Encoding utf8

Write-Host ""
Write-Host "Credenciales codificadas generadas en: $outputPath" -ForegroundColor Cyan
Write-Host "Añade estas variables a tu archivo .env.local"
