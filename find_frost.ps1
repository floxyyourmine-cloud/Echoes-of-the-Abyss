$files = Get-ChildItem -Path js\*.js
foreach ($f in $files) {
    $lines = Get-Content $f.FullName
    for ($i = 0; $i -lt $lines.Count; $i++) {
        if ($lines[$i] -match 'FROST|Frost|Crypt|crypt') {
            Write-Host "$($f.Name):$($i+1): $($lines[$i])"
        }
    }
}
