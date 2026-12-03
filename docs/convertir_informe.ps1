# Actualiza el índice del informe y exporta docs/informe_final.pdf con Microsoft Word.
# Ejecutar después de python docs/generar_docx.py
#
# Word puede bloquearse si se guarda y se exporta en la misma instancia, por eso
# se usan dos procesos separados: uno actualiza el índice y otro exporta el PDF.

$ErrorActionPreference = "Stop"
$base = Split-Path -Parent $MyInvocation.MyCommand.Path
$docx = Join-Path $base "informe_final.docx"
$pdf  = Join-Path $base "informe_final.pdf"

if (-not (Test-Path $docx)) { throw "Falta $docx. Ejecute generar_docx.py" }
if (Test-Path $pdf) { Remove-Item $pdf -Force }

# Fase 1: actualizar el índice y guardar el DOCX
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($docx, $false, $false)
    if ($doc.TablesOfContents.Count -gt 0) { $doc.TablesOfContents.Item(1).Update() }
    $doc.Save()
    $doc.Close(0)
}
finally {
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
Write-Output "Índice actualizado."

# Fase 2: exportar el PDF desde una instancia nueva, en modo solo lectura
$word2 = New-Object -ComObject Word.Application
$word2.Visible = $false
$word2.DisplayAlerts = 0
try {
    $doc2 = $word2.Documents.Open($docx, $false, $true)
    $doc2.ExportAsFixedFormat($pdf, 17)
    $paginas = $doc2.ComputeStatistics(2)
    $palabras = $doc2.ComputeStatistics(0)
    $doc2.Close(0)
    Write-Output "PDF:  $pdf"
    Write-Output "Páginas: $paginas · Palabras: $palabras"
}
finally {
    $word2.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word2) | Out-Null
}
