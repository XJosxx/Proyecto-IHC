# Actualiza el ├¡ndice del informe y exporta docs/informe_final.pdf con Microsoft Word.
# Ejecutar despu├⌐s de python docs/generar_docx.py
#
# Word puede bloquearse si se guarda y se exporta en la misma instancia, por eso
# cada fase se ejecuta en un proceso de PowerShell independiente: uno actualiza
# el ├¡ndice y otro exporta el PDF. As├¡ se libera el documento (y el bloqueo del
# archivo) antes de abrir la segunda instancia.

$ErrorActionPreference = "Stop"
$base = Split-Path -Parent $MyInvocation.MyCommand.Path
$docx = Join-Path $base "informe_final.docx"
$pdf  = Join-Path $base "informe_final.pdf"

if (-not (Test-Path $docx)) { throw "Falta $docx. Ejecute generar_docx.py" }
if (Test-Path $pdf) { Remove-Item $pdf -Force }

# Fase 1: actualizar el ├¡ndice y guardar el DOCX.
$fase1 = Join-Path $env:TEMP "eia_word_toc.ps1"
@"
`$ErrorActionPreference = "Stop"
`$word = New-Object -ComObject Word.Application
`$word.Visible = `$false
`$word.DisplayAlerts = 0
try {
    `$doc = `$word.Documents.Open("$docx", `$false, `$false)
    if (`$doc.TablesOfContents.Count -gt 0) { `$doc.TablesOfContents.Item(1).Update() }
    `$doc.Save()
    `$doc.Close(0)
    `$doc = `$null
}
finally {
    `$word.Quit()
    `$word = `$null
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
Write-Output "├ìndice actualizado."
"@ | Set-Content $fase1 -Encoding UTF8

# Fase 2: exportar el PDF desde una instancia nueva, en modo solo lectura.
$fase2 = Join-Path $env:TEMP "eia_word_pdf.ps1"
@"
`$ErrorActionPreference = "Stop"
`$word2 = New-Object -ComObject Word.Application
`$word2.Visible = `$false
`$word2.DisplayAlerts = 0
try {
    `$doc2 = `$word2.Documents.Open("$docx", `$false, `$true)
    `$doc2.ExportAsFixedFormat("$pdf", 17)
    `$paginas = `$doc2.ComputeStatistics(2)
    `$palabras = `$doc2.ComputeStatistics(0)
    `$doc2.Close(0)
    `$doc2 = `$null
    Write-Output "PDF:  $pdf"
    Write-Output "P├íginas: `$paginas ┬╖ Palabras: `$palabras"
}
finally {
    `$word2.Quit()
    `$word2 = `$null
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
"@ | Set-Content $fase2 -Encoding UTF8

& powershell -NoProfile -ExecutionPolicy Bypass -File $fase1
if ($LASTEXITCODE -ne 0) { throw "Fall├│ la actualizaci├│n del ├¡ndice." }
& powershell -NoProfile -ExecutionPolicy Bypass -File $fase2
if ($LASTEXITCODE -ne 0) { throw "Fall├│ la exportaci├│n del PDF." }
