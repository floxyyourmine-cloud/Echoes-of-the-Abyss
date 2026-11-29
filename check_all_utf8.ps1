$files = Get-ChildItem -Path "js\*.js"
foreach ($f in $files) {
    $txt = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    $hasMoji = $txt.Contains("Ã¢") -or $txt.Contains("Ã‚") -or $txt.Contains("â€”") -or $txt.Contains("Ã")
    Write-Host "File $($f.Name): hasMoji=$hasMoji"
}
