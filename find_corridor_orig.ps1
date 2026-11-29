$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("$PSScriptRoot\dungeon_orig_utf8.js", $utf8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    if ($l -match 'LORONG' -or $l -match 'AREAS\.corridor') {
        Write-Host "Line $($i + 1): $l"
    }
}
