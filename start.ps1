# Ouvre le quiz dans le navigateur par defaut : aucun serveur, aucune installation.
# Usage : .\start.ps1
$fichier = Join-Path $PSScriptRoot 'index.html'
if (-not (Test-Path -LiteralPath $fichier)) {
  Write-Host "Fichier introuvable : $fichier" -ForegroundColor Red
  exit 1
}
Start-Process -FilePath $fichier
Write-Host "Quiz ouvert dans le navigateur." -ForegroundColor Green
Write-Host "Lance .\status.ps1 pour verifier les fichiers." -ForegroundColor Gray
