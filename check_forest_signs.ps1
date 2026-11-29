$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("$PSScriptRoot\js\forest.js", $utf8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'SIGNS') {
        Write-Host "forest.js:$($i+1): $($lines[$i])"
    }
}
