$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("$PSScriptRoot\js\dungeon.js", $utf8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'MEMASUKI' -or $lines[$i] -match 'DUNGEON' -and $lines[$i] -match 'txt') {
        Write-Host "dungeon.js:$($i+1): $($lines[$i])"
    }
}
