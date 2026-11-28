# Verifie la presence des fichiers attendus et l'absence de dependances inutiles.
# Usage : .\status.ps1
$root = $PSScriptRoot
Write-Host "`n=== FICHIERS DU PROJET ===" -ForegroundColor Cyan
$requis = @('index.html', 'style.css', 'script.js', 'README.md', 'start.ps1', 'status.ps1', 'docs\GUIDE.md', 'docs\FICHES.md', 'docs\RECONSTRUCTION.md', 'docs\EXAMEN.md', 'docs\CORRIGE.md', 'docs\ORAL.md')
foreach ($fichier in $requis) {
  $chemin = Join-Path $root $fichier
  if (Test-Path -LiteralPath $chemin) { Write-Host ("OK   {0}" -f $fichier) -ForegroundColor Green }
  else { Write-Host ("MANQUANT {0}" -f $fichier) -ForegroundColor Yellow }
}
Write-Host "`n=== DEPENDANCES ===" -ForegroundColor Cyan
foreach ($elem in @('package.json', 'node_modules')) {
  if (Test-Path -LiteralPath (Join-Path $root $elem)) { Write-Host ("PRESENT : {0} (inutile ici)" -f $elem) -ForegroundColor Yellow }
  else { Write-Host ("ABSENT  : {0} (correct)" -f $elem) -ForegroundColor Green }
}
Write-Host "`n=== DOCUMENTATION ===" -ForegroundColor Cyan
$docs = Get-ChildItem -LiteralPath (Join-Path $root 'docs') -File -ErrorAction SilentlyContinue
Write-Host ("Fichiers dans docs/ : {0} (attendu : 6)" -f $docs.Count) -ForegroundColor Gray
